import { createClient } from 'jsr:@supabase/supabase-js@2'
import {
  buildCacheDescriptor,
  createRateLimiter,
  getCacheState,
  getVisitorId,
  isOriginAllowed,
  parseAllowedOrigins,
  validateRequest,
} from './logic.mjs'

/**
 * Weather proxy Edge Function.
 *
 * Handles only GET requests with a `type` of current, forecast, air, geocode,
 * or health.
 * - Validates all parameters and rejects unexpected ones.
 * - Rate limits per visitor (by IP) in this function instance.
 * - Caches OpenWeatherMap responses in public.weather_cache for 10 minutes.
 * - Serves stale cached data with `X-Weather-Cache: STALE` when the
 *   upstream weather API fails.
 * - `type=health` is a lightweight keep-alive endpoint that does not call
 *   OpenWeatherMap or the database.
 * - Holds the OpenWeatherMap key server-side in the OPENWEATHER_API_KEY secret.
 * - Logs structured metadata only; never keys, tokens, IPs, or search text.
 */

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? ''
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const OPENWEATHER_API_KEY = Deno.env.get('OPENWEATHER_API_KEY') ?? ''
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org'

const ALLOWED_ORIGINS = parseAllowedOrigins(
  Deno.env.get('ALLOWED_ORIGINS') ??
    'http://localhost:5173,http://127.0.0.1:5173',
)

const UPSTREAM_TIMEOUT_MS = 10_000
const RATE_LIMIT_MAX = Number(Deno.env.get('RATE_LIMIT_MAX') ?? '30') || 30
const checkRateLimit = createRateLimiter({ max: RATE_LIMIT_MAX })
const SERVICE_VERSION = Deno.env.get('SERVICE_VERSION') ?? '1.0.0'

const supabase =
  SUPABASE_URL && SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null

type RequestType = 'current' | 'forecast' | 'air' | 'geocode' | 'health'

interface ValidatedRequest {
  type: RequestType
  lat?: number
  lon?: number
  query?: string
  limit?: number
}

interface CacheDescriptor {
  cacheKey: string
  lat: number | null
  lon: number | null
  query: string | null
  limit: number | null
}

class UpstreamError extends Error {
  status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = 'UpstreamError'
    this.status = status
  }
}

function jsonResponse(
  body: unknown,
  status: number,
  headers: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  })
}

function errorResponse(
  code: string,
  message: string,
  status: number,
  headers: Record<string, string>,
): Response {
  return jsonResponse({ error: { code, message } }, status, headers)
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Access-Control-Expose-Headers':
      'x-weather-cache, x-weather-fetched-at, retry-after',
    Vary: 'Origin',
  }
  if (origin && isOriginAllowed(origin, ALLOWED_ORIGINS)) {
    headers['Access-Control-Allow-Origin'] = origin.replace(/\/+$/, '')
  }
  return headers
}

// --- Structured logging (metadata only, never secrets or IPs) ---

type LogLevel = 'info' | 'warn' | 'error'

function logEvent(
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {},
): void {
  const entry = JSON.stringify({
    level,
    event,
    service: 'weather',
    version: SERVICE_VERSION,
    timestamp: new Date().toISOString(),
    ...fields,
  })
  if (level === 'error') console.error(entry)
  else if (level === 'warn') console.warn(entry)
  else console.log(entry)
}

// --- Upstream OpenWeatherMap request ---

function buildUpstreamUrl(
  request: ValidatedRequest,
  descriptor: CacheDescriptor,
): string {
  const params = new URLSearchParams({ appid: OPENWEATHER_API_KEY })
  let path = ''

  if (request.type === 'geocode') {
    path = '/geo/1.0/direct'
    params.set('q', request.query ?? '')
    params.set('limit', String(descriptor.limit ?? 5))
  } else {
    path =
      request.type === 'current'
        ? '/data/2.5/weather'
        : request.type === 'forecast'
          ? '/data/2.5/forecast'
          : '/data/2.5/air_pollution'
    params.set('lat', String(descriptor.lat))
    params.set('lon', String(descriptor.lon))
    if (request.type !== 'air') params.set('units', 'metric')
  }

  return `${OPENWEATHER_BASE_URL}${path}?${params.toString()}`
}

async function fetchUpstream(
  request: ValidatedRequest,
  descriptor: CacheDescriptor,
): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

  try {
    const url = buildUpstreamUrl(request, descriptor)
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      // Do not log the URL: it contains the server-side API key.
      throw new UpstreamError(
        'Weather API request failed',
        response.status,
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof UpstreamError) throw error
    throw new UpstreamError('Weather API request failed', null)
  } finally {
    clearTimeout(timer)
  }
}

// --- Request handler ---

Deno.serve(async (req: Request): Promise<Response> => {
  const startedAt = performance.now()
  const elapsedMs = () => Math.round(performance.now() - startedAt)
  const origin = req.headers.get('origin')
  const originAllowed = isOriginAllowed(origin, ALLOWED_ORIGINS)
  const cors = buildCorsHeaders(origin)

  if (req.method === 'OPTIONS') {
    if (!originAllowed) {
      return errorResponse(
        'ORIGIN_NOT_ALLOWED',
        'This origin is not allowed to use the weather service.',
        403,
        { Vary: 'Origin' },
      )
    }
    return new Response(null, { status: 204, headers: cors })
  }

  if (!originAllowed) {
    return errorResponse(
      'ORIGIN_NOT_ALLOWED',
      'This origin is not allowed to use the weather service.',
      403,
      { Vary: 'Origin' },
    )
  }

  if (req.method !== 'GET') {
    return errorResponse(
      'METHOD_NOT_ALLOWED',
      'Only GET requests are supported.',
      405,
      { ...cors, Allow: 'GET, OPTIONS' },
    )
  }

  const visitorId = getVisitorId(req)
  const rate = checkRateLimit(visitorId)
  const rateHeaders: Record<string, string> = {
    'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
    'X-RateLimit-Remaining': String(rate.remaining),
  }

  if (!rate.allowed) {
    logEvent('warn', 'rate_limited', {
      status: 429,
      retryAfterSec: rate.retryAfterSec,
      durationMs: elapsedMs(),
    })
    return errorResponse(
      'RATE_LIMITED',
      'Too many requests. Please wait a moment and try again.',
      429,
      {
        ...cors,
        ...rateHeaders,
        'Retry-After': String(rate.retryAfterSec),
      },
    )
  }

  const validation = validateRequest(new URL(req.url).searchParams)
  if (!validation.ok) {
    logEvent('info', 'request_rejected', {
      code: validation.code,
      status: 400,
      durationMs: elapsedMs(),
    })
    return errorResponse(validation.code, validation.message, 400, {
      ...cors,
      ...rateHeaders,
    })
  }

  const request = validation.value as ValidatedRequest

  // Lightweight keep-alive path: no OpenWeatherMap or database request.
  if (request.type === 'health') {
    logEvent('info', 'health', { status: 200, durationMs: elapsedMs() })
    return jsonResponse(
      {
        status: 'ok',
        service: 'weather',
        version: SERVICE_VERSION,
        timestamp: new Date().toISOString(),
      },
      200,
      {
        ...cors,
        ...rateHeaders,
        'Cache-Control': 'no-store',
      },
    )
  }

  if (!OPENWEATHER_API_KEY || !supabase) {
    logEvent('error', 'configuration_missing', {
      openWeatherKeyConfigured: Boolean(OPENWEATHER_API_KEY),
      databaseConfigured: Boolean(supabase),
      status: 500,
      durationMs: elapsedMs(),
    })
    return errorResponse(
      'SERVER_MISCONFIGURED',
      'The weather service is not configured yet. Please try again later.',
      500,
      { ...cors, ...rateHeaders },
    )
  }

  const descriptor = buildCacheDescriptor(request)

  const { data: cachedRow, error: cacheReadError } = await supabase
    .from('weather_cache')
    .select('response_data, fetched_at')
    .eq('cache_key', descriptor.cacheKey)
    .maybeSingle()

  if (cacheReadError) {
    logEvent('error', 'cache_read_failed', {
      code: cacheReadError.code ?? 'unknown',
      status: 500,
      durationMs: elapsedMs(),
    })
    return errorResponse(
      'CACHE_UNAVAILABLE',
      'The weather cache is unavailable right now. Please try again shortly.',
      500,
      { ...cors, ...rateHeaders },
    )
  }

  const cached = cachedRow as
    | { response_data: unknown; fetched_at: string }
    | null
  const cachedState = getCacheState(cached)

  if (cached && cachedState === 'FRESH') {
    logEvent('info', 'cache_hit', {
      type: request.type,
      status: 200,
      durationMs: elapsedMs(),
    })
    return jsonResponse(cached.response_data, 200, {
      ...cors,
      ...rateHeaders,
      'X-Weather-Cache': 'HIT',
      'X-Weather-Fetched-At': cached.fetched_at,
    })
  }

  try {
    const data = await fetchUpstream(request, descriptor)
    const fetchedAt = new Date().toISOString()

    const { error: upsertError } = await supabase
      .from('weather_cache')
      .upsert(
        {
          cache_key: descriptor.cacheKey,
          response_type: request.type,
          lat: descriptor.lat,
          lon: descriptor.lon,
          query: descriptor.query,
          response_data: data,
          fetched_at: fetchedAt,
        },
        { onConflict: 'cache_key' },
      )

    if (upsertError) {
      logEvent('warn', 'cache_write_failed', {
        code: upsertError.code ?? 'unknown',
      })
    }

    logEvent('info', 'weather_fetched', {
      type: request.type,
      status: 200,
      durationMs: elapsedMs(),
    })
    return jsonResponse(data, 200, {
      ...cors,
      ...rateHeaders,
      'X-Weather-Cache': 'MISS',
      'X-Weather-Fetched-At': fetchedAt,
    })
  } catch (error) {
    const status = error instanceof UpstreamError ? error.status : null
    logEvent('error', 'upstream_failed', {
      type: request.type,
      upstreamStatus: status,
      status: status === 429 ? 503 : 502,
      hasStaleCache: Boolean(cached),
      durationMs: elapsedMs(),
    })

    if (cached) {
      logEvent('warn', 'stale_cache_served', {
        type: request.type,
        durationMs: elapsedMs(),
      })
      return jsonResponse(cached.response_data, 200, {
        ...cors,
        ...rateHeaders,
        'X-Weather-Cache': 'STALE',
        'X-Weather-Fetched-At': cached.fetched_at,
      })
    }

    if (status === 429) {
      return errorResponse(
        'UPSTREAM_RATE_LIMITED',
        'The weather service is busy right now. Please try again shortly.',
        503,
        { ...cors, ...rateHeaders },
      )
    }

    return errorResponse(
      'UPSTREAM_UNAVAILABLE',
      'The weather service is temporarily unavailable. Please try again shortly.',
      502,
      { ...cors, ...rateHeaders },
    )
  }
})
