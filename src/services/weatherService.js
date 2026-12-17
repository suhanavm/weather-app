import axios from 'axios'
import { captureError } from './monitoring'

/**
 * The only file that talks to the weather backend.
 *
 * All requests go to the Supabase `weather` Edge Function using the public
 * anon key. No OpenWeatherMap URL or API key exists anywhere in the frontend.
 *
 * Every exported function returns:
 *   { data, stale, cacheStatus, fetchedAt }
 * where `stale` is true when the backend served older cached data because
 * the upstream weather API failed.
 */

const FUNCTION_URL = import.meta.env.VITE_SUPABASE_FUNCTION_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

const client = axios.create({
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

export class WeatherServiceError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'WeatherServiceError'
    this.code = code
  }
}

function ensureConfigured() {
  if (!FUNCTION_URL || !SUPABASE_ANON_KEY) {
    throw new WeatherServiceError(
      'Weather service is not configured. Set VITE_SUPABASE_FUNCTION_URL and VITE_SUPABASE_ANON_KEY in your local .env file and restart the dev server.',
      'MISSING_CONFIG',
    )
  }
}

function toWeatherServiceError(error) {
  if (error instanceof WeatherServiceError) return error

  const status = error?.response?.status
  const serverMessage = error?.response?.data?.error?.message

  if (status === 401) {
    return new WeatherServiceError(
      'The weather service rejected the request. Check VITE_SUPABASE_ANON_KEY in your local .env file.',
      'UNAUTHORIZED',
    )
  }
  if (status === 403) {
    return new WeatherServiceError(
      serverMessage ||
        'This app is not allowed to use the weather service from this address.',
      'ORIGIN_NOT_ALLOWED',
    )
  }
  if (status === 429) {
    return new WeatherServiceError(
      serverMessage ||
        'Too many weather requests right now. Please wait a moment and try again.',
      'RATE_LIMITED',
    )
  }
  if (status === 400) {
    return new WeatherServiceError(
      serverMessage || 'The weather request was invalid.',
      'INVALID_REQUEST',
    )
  }
  if (status >= 500) {
    return new WeatherServiceError(
      serverMessage ||
        'The weather service is having trouble right now. Please try again shortly.',
      'SERVICE_UNAVAILABLE',
    )
  }
  if (error?.code === 'ECONNABORTED') {
    return new WeatherServiceError(
      'The weather request timed out. Check your connection and try again.',
      'TIMEOUT',
    )
  }
  if (!error?.response) {
    return new WeatherServiceError(
      'Could not reach the weather service. Check your internet connection and try again.',
      'NETWORK',
    )
  }
  return new WeatherServiceError(
    serverMessage ||
      'Something went wrong while loading weather data. Please try again.',
    'UNKNOWN',
  )
}

async function requestWeather(params) {
  ensureConfigured()

  try {
    const response = await client.get(FUNCTION_URL, {
      params,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    })

    const cacheStatusRaw = response.headers?.['x-weather-cache']
    const cacheStatus =
      typeof cacheStatusRaw === 'string'
        ? cacheStatusRaw.toUpperCase()
        : 'MISS'
    const fetchedAt = response.headers?.['x-weather-fetched-at'] || null

    return {
      data: response.data,
      stale: cacheStatus === 'STALE',
      cacheStatus,
      fetchedAt,
    }
  } catch (error) {
    const normalized = toWeatherServiceError(error)
    // Expected client/rate-limit responses are not actionable service errors.
    if (!['RATE_LIMITED', 'ORIGIN_NOT_ALLOWED'].includes(normalized.code)) {
      captureError(normalized, {
        source: 'weather-service',
        code: normalized.code,
        type: params.type,
      })
    }
    throw normalized
  }
}

export async function geocodeCity(query, limit = 5) {
  const trimmed = typeof query === 'string' ? query.trim() : ''
  if (!trimmed) {
    return { data: [], stale: false, cacheStatus: 'MISS', fetchedAt: null }
  }
  return requestWeather({ type: 'geocode', q: trimmed, limit })
}

export async function getCurrentWeather({ lat, lon }) {
  return requestWeather({ type: 'current', lat, lon })
}

export async function getForecast({ lat, lon }) {
  return requestWeather({ type: 'forecast', lat, lon })
}

export async function getAirQuality({ lat, lon }) {
  return requestWeather({ type: 'air', lat, lon })
}
