/**
 * Pure request logic for the weather Edge Function.
 *
 * Kept in a plain ES module so it can be unit-tested with `node --test`
 * without Deno or network access.
 */

export const CACHE_TTL_MS = 10 * 60 * 1000
export const RATE_LIMIT_WINDOW_MS = 60_000
export const DEFAULT_RATE_LIMIT_MAX = 30

const ALL_TYPES = new Set([
  'current',
  'forecast',
  'air',
  'geocode',
  'health',
])
const COORD_TYPES = new Set(['current', 'forecast', 'air'])
const DECIMAL_RE = /^-?\d+(\.\d+)?$/
const MAX_BUCKETS = 2000

function invalid(code, message) {
  return { ok: false, code, message }
}

export function parseAllowedOrigins(value) {
  return String(value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean)
}

export function isOriginAllowed(origin, allowedOrigins) {
  // Browser requests always send Origin. Requests without one (for example
  // scheduled health checks) are allowed and receive no CORS allow-origin.
  if (!origin) return true
  return allowedOrigins.includes(origin.replace(/\/+$/, ''))
}

/**
 * @param {URLSearchParams} searchParams
 * @returns {{ok: true, value: object} | {ok: false, code: string, message: string}}
 */
export function validateRequest(searchParams) {
  const typeRaw = searchParams.get('type')
  if (typeRaw === null || typeRaw === '') {
    return invalid(
      'MISSING_PARAMETER',
      'Missing "type" parameter. Expected current, forecast, air, geocode, or health.',
    )
  }
  if (!ALL_TYPES.has(typeRaw)) {
    return invalid(
      'INVALID_TYPE',
      'Unsupported request type. Expected current, forecast, air, geocode, or health.',
    )
  }

  const type = typeRaw
  const allowedKeys =
    type === 'geocode'
      ? new Set(['type', 'q', 'limit'])
      : type === 'health'
        ? new Set(['type'])
        : new Set(['type', 'lat', 'lon'])

  for (const key of searchParams.keys()) {
    if (!allowedKeys.has(key)) {
      return invalid(
        'UNEXPECTED_PARAMETER',
        `Unexpected parameter "${key.slice(0, 40)}" for type "${type}".`,
      )
    }
    if (searchParams.getAll(key).length > 1) {
      return invalid(
        'DUPLICATE_PARAMETER',
        `Parameter "${key.slice(0, 40)}" was provided more than once.`,
      )
    }
  }

  if (type === 'health') {
    return { ok: true, value: { type } }
  }

  if (COORD_TYPES.has(type)) {
    const latRaw = searchParams.get('lat')
    const lonRaw = searchParams.get('lon')
    if (latRaw === null || lonRaw === null) {
      return invalid(
        'MISSING_PARAMETER',
        'Both "lat" and "lon" are required for this request type.',
      )
    }
    if (!DECIMAL_RE.test(latRaw) || !DECIMAL_RE.test(lonRaw)) {
      return invalid(
        'INVALID_COORDINATES',
        '"lat" and "lon" must be plain decimal numbers.',
      )
    }

    const lat = Number(latRaw)
    const lon = Number(lonRaw)
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return invalid('INVALID_COORDINATES', '"lat" must be between -90 and 90.')
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      return invalid(
        'INVALID_COORDINATES',
        '"lon" must be between -180 and 180.',
      )
    }

    return { ok: true, value: { type, lat, lon } }
  }

  const qRaw = searchParams.get('q')
  if (qRaw === null) {
    return invalid(
      'MISSING_PARAMETER',
      'The "q" parameter is required for geocode requests.',
    )
  }

  const query = qRaw.trim().replace(/\s+/g, ' ')
  if (query.length < 2 || query.length > 100) {
    return invalid(
      'INVALID_QUERY',
      '"q" must be between 2 and 100 characters.',
    )
  }
  if (/[\u0000-\u001f\u007f]/.test(query)) {
    return invalid('INVALID_QUERY', '"q" contains invalid characters.')
  }

  let limit = 5
  const limitRaw = searchParams.get('limit')
  if (limitRaw !== null) {
    if (!/^\d+$/.test(limitRaw)) {
      return invalid(
        'INVALID_LIMIT',
        '"limit" must be an integer between 1 and 5.',
      )
    }
    limit = Number(limitRaw)
    if (limit < 1 || limit > 5) {
      return invalid(
        'INVALID_LIMIT',
        '"limit" must be an integer between 1 and 5.',
      )
    }
  }

  return { ok: true, value: { type, query, limit } }
}

export function roundCoordinate(value) {
  const rounded = Math.round(value * 100) / 100
  return Object.is(rounded, -0) ? 0 : rounded
}

/**
 * @param {object} request
 * @returns {{cacheKey: string, lat: number|null, lon: number|null, query: string|null, limit: number|null}}
 */
export function buildCacheDescriptor(request) {
  if (request.type === 'geocode') {
    const query = request.query ?? ''
    const limit = request.limit ?? 5
    return {
      cacheKey: `geocode:${query.toLowerCase()}:${limit}`,
      lat: null,
      lon: null,
      query,
      limit,
    }
  }

  if (request.type === 'health') {
    throw new Error('Health requests are not cached')
  }

  const lat = roundCoordinate(request.lat ?? 0)
  const lon = roundCoordinate(request.lon ?? 0)
  return {
    cacheKey: `${request.type}:${lat.toFixed(2)}:${lon.toFixed(2)}`,
    lat,
    lon,
    query: null,
    limit: null,
  }
}

/**
 * Returns MISS when no row exists, FRESH when the row is inside the TTL,
 * and STALE otherwise. Invalid or future timestamps are treated as stale.
 *
 * @param {{fetched_at: string}|null|undefined} cached
 * @param {number} [now]
 * @param {number} [ttlMs]
 * @returns {'MISS'|'FRESH'|'STALE'}
 */
export function getCacheState(cached, now = Date.now(), ttlMs = CACHE_TTL_MS) {
  if (!cached) return 'MISS'
  const fetchedAtMs = Date.parse(cached.fetched_at)
  if (!Number.isFinite(fetchedAtMs)) return 'STALE'
  const ageMs = now - fetchedAtMs
  return ageMs >= 0 && ageMs < ttlMs ? 'FRESH' : 'STALE'
}

/**
 * @param {{max?: number, windowMs?: number, now?: () => number}} [options]
 */
export function createRateLimiter(options = {}) {
  const max = options.max ?? DEFAULT_RATE_LIMIT_MAX
  const windowMs = options.windowMs ?? RATE_LIMIT_WINDOW_MS
  const now = options.now ?? Date.now
  const buckets = new Map()

  return function checkRateLimit(visitorId) {
    const currentTime = now()

    if (buckets.size > MAX_BUCKETS) {
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= currentTime) buckets.delete(key)
      }
    }

    let bucket = buckets.get(visitorId)
    if (!bucket || bucket.resetAt <= currentTime) {
      bucket = { count: 0, resetAt: currentTime + windowMs }
      buckets.set(visitorId, bucket)
    }

    if (bucket.count >= max) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(
          1,
          Math.ceil((bucket.resetAt - currentTime) / 1000),
        ),
      }
    }

    bucket.count += 1
    return {
      allowed: true,
      remaining: Math.max(0, max - bucket.count),
      retryAfterSec: 0,
    }
  }
}

export function getVisitorId(req) {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return (
    req.headers.get('cf-connecting-ip')?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown'
  )
}
