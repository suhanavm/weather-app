import assert from 'node:assert/strict'
import test from 'node:test'
import {
  CACHE_TTL_MS,
  DEFAULT_RATE_LIMIT_MAX,
  buildCacheDescriptor,
  createRateLimiter,
  getCacheState,
  getVisitorId,
  isOriginAllowed,
  parseAllowedOrigins,
  roundCoordinate,
  validateRequest,
} from '../supabase/functions/weather/logic.mjs'

function params(query) {
  return new URLSearchParams(query)
}

test('validateRequest accepts each supported request type', () => {
  assert.deepEqual(validateRequest(params('type=current&lat=51.5&lon=-0.12')), {
    ok: true,
    value: { type: 'current', lat: 51.5, lon: -0.12 },
  })
  assert.deepEqual(validateRequest(params('type=forecast&lat=-33.86&lon=151.2')), {
    ok: true,
    value: { type: 'forecast', lat: -33.86, lon: 151.2 },
  })
  assert.deepEqual(validateRequest(params('type=air&lat=0&lon=0')), {
    ok: true,
    value: { type: 'air', lat: 0, lon: 0 },
  })
  assert.deepEqual(validateRequest(params('type=geocode&q=New+York')), {
    ok: true,
    value: { type: 'geocode', query: 'New York', limit: 5 },
  })
  assert.deepEqual(validateRequest(params('type=health')), {
    ok: true,
    value: { type: 'health' },
  })
})

test('validateRequest requires and validates the type parameter', () => {
  assert.equal(validateRequest(params('')).code, 'MISSING_PARAMETER')
  assert.equal(validateRequest(params('type=')).code, 'MISSING_PARAMETER')
  assert.equal(validateRequest(params('type=history')).code, 'INVALID_TYPE')
  assert.equal(validateRequest(params('type=current&type=air')).code, 'DUPLICATE_PARAMETER')
})

test('validateRequest rejects unexpected and duplicate parameters', () => {
  assert.equal(
    validateRequest(params('type=current&lat=1&lon=2&appid=abc')).code,
    'UNEXPECTED_PARAMETER',
  )
  assert.equal(
    validateRequest(params('type=health&lat=1')).code,
    'UNEXPECTED_PARAMETER',
  )
  assert.equal(
    validateRequest(params('type=geocode&q=Paris&q=London')).code,
    'DUPLICATE_PARAMETER',
  )
  assert.equal(
    validateRequest(params('type=current&lat=1&lat=2&lon=3')).code,
    'DUPLICATE_PARAMETER',
  )
})

test('validateRequest enforces coordinate presence, format, and range', () => {
  assert.equal(validateRequest(params('type=current&lat=10')).code, 'MISSING_PARAMETER')
  assert.equal(validateRequest(params('type=current&lat=abc&lon=10')).code, 'INVALID_COORDINATES')
  assert.equal(validateRequest(params('type=current&lat=1e2&lon=10')).code, 'INVALID_COORDINATES')
  assert.equal(validateRequest(params('type=current&lat=90.1&lon=10')).code, 'INVALID_COORDINATES')
  assert.equal(validateRequest(params('type=current&lat=-90.1&lon=10')).code, 'INVALID_COORDINATES')
  assert.equal(validateRequest(params('type=current&lat=10&lon=180.1')).code, 'INVALID_COORDINATES')
  assert.equal(validateRequest(params('type=current&lat=10&lon=-180.1')).code, 'INVALID_COORDINATES')

  for (const edge of ['type=current&lat=90&lon=180', 'type=current&lat=-90&lon=-180']) {
    assert.equal(validateRequest(params(edge)).ok, true, edge)
  }
})

test('validateRequest trims and bounds geocode queries and limits', () => {
  assert.deepEqual(validateRequest(params('type=geocode&q=%20%20San%20%20%20Francisco%20&limit=3')), {
    ok: true,
    value: { type: 'geocode', query: 'San Francisco', limit: 3 },
  })
  assert.equal(validateRequest(params('type=geocode&q=a')).code, 'INVALID_QUERY')
  assert.equal(validateRequest(params(`type=geocode&q=${'a'.repeat(101)}`)).code, 'INVALID_QUERY')
  assert.equal(validateRequest(params('type=geocode&q=Paris%00')).code, 'INVALID_QUERY')
  assert.equal(validateRequest(params('type=geocode&q=Paris&limit=0')).code, 'INVALID_LIMIT')
  assert.equal(validateRequest(params('type=geocode&q=Paris&limit=6')).code, 'INVALID_LIMIT')
  assert.equal(validateRequest(params('type=geocode&q=Paris&limit=1.5')).code, 'INVALID_LIMIT')
  assert.equal(validateRequest(params('type=geocode&q=Paris&limit=abc')).code, 'INVALID_LIMIT')
  assert.equal(validateRequest(params('type=geocode&q=Paris&limit=5')).value.limit, 5)
  assert.equal(validateRequest(params('type=geocode&q=Paris&limit=1')).value.limit, 1)
})

test('coordinate rounding shares cache keys for nearby points', () => {
  assert.equal(roundCoordinate(40.71284), 40.71)
  assert.equal(roundCoordinate(-74.00597), -74.01)
  assert.equal(roundCoordinate(-0.001), 0)
  assert.ok(Object.is(roundCoordinate(-0.001), 0))

  const first = buildCacheDescriptor({
    type: 'current',
    lat: 40.7128,
    lon: -74.006,
  })
  const nearby = buildCacheDescriptor({
    type: 'current',
    lat: 40.7149,
    lon: -74.0061,
  })
  assert.equal(first.cacheKey, 'current:40.71:-74.01')
  assert.equal(nearby.cacheKey, first.cacheKey)
  assert.deepEqual(first, {
    cacheKey: 'current:40.71:-74.01',
    lat: 40.71,
    lon: -74.01,
    query: null,
    limit: null,
  })
})

test('cache descriptors separate request types and normalize geocode queries', () => {
  const forecast = buildCacheDescriptor({ type: 'forecast', lat: 1, lon: 2 })
  const current = buildCacheDescriptor({ type: 'current', lat: 1, lon: 2 })
  assert.notEqual(forecast.cacheKey, current.cacheKey)

  const geocode = buildCacheDescriptor({
    type: 'geocode',
    query: 'New York',
    limit: 3,
  })
  assert.deepEqual(geocode, {
    cacheKey: 'geocode:new york:3',
    lat: null,
    lon: null,
    query: 'New York',
    limit: 3,
  })
  assert.throws(() => buildCacheDescriptor({ type: 'health' }), /not cached/i)
})

test('cache state is fresh only inside the 10-minute TTL', () => {
  const now = Date.parse('2026-12-18T12:00:00.000Z')
  const at = (ms) => ({ fetched_at: new Date(now - ms).toISOString() })

  assert.equal(CACHE_TTL_MS, 10 * 60 * 1000)
  assert.equal(getCacheState(null, now), 'MISS')
  assert.equal(getCacheState(at(0), now), 'FRESH')
  assert.equal(getCacheState(at(CACHE_TTL_MS - 1), now), 'FRESH')
  assert.equal(getCacheState(at(CACHE_TTL_MS), now), 'STALE')
  assert.equal(getCacheState(at(24 * 60 * 60 * 1000), now), 'STALE')
  assert.equal(getCacheState({ fetched_at: 'not-a-date' }, now), 'STALE')
  assert.equal(
    getCacheState({ fetched_at: new Date(now + 1).toISOString() }, now),
    'STALE',
  )
  assert.equal(getCacheState(at(CACHE_TTL_MS), now, 60_000), 'STALE')
})

test('rate limiter allows the configured count then rejects until reset', () => {
  let now = 1_000_000
  const check = createRateLimiter({
    max: 2,
    windowMs: 60_000,
    now: () => now,
  })

  assert.deepEqual(check('visitor-a'), {
    allowed: true,
    remaining: 1,
    retryAfterSec: 0,
  })
  assert.deepEqual(check('visitor-a'), {
    allowed: true,
    remaining: 0,
    retryAfterSec: 0,
  })
  assert.deepEqual(check('visitor-a'), {
    allowed: false,
    remaining: 0,
    retryAfterSec: 60,
  })

  now += 15_000
  assert.deepEqual(check('visitor-a'), {
    allowed: false,
    remaining: 0,
    retryAfterSec: 45,
  })
  assert.equal(check('visitor-b').allowed, true)

  now += 45_000
  assert.deepEqual(check('visitor-a'), {
    allowed: true,
    remaining: 1,
    retryAfterSec: 0,
  })
})

test('rate limiter default is 30 requests per minute', () => {
  let now = 5000
  const check = createRateLimiter({ now: () => now })
  let last
  for (let index = 0; index < DEFAULT_RATE_LIMIT_MAX; index += 1) {
    last = check('visitor')
    assert.equal(last.allowed, true)
  }
  assert.equal(last.remaining, 0)
  assert.equal(check('visitor').allowed, false)
  now += 60_000
  assert.equal(check('visitor').allowed, true)
})

test('visitor id prefers forwarded, then platform headers, then unknown', () => {
  const makeRequest = (headers) => new Request('https://example.test', { headers })
  assert.equal(
    getVisitorId(makeRequest({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' })),
    '203.0.113.5',
  )
  assert.equal(
    getVisitorId(makeRequest({ 'cf-connecting-ip': '203.0.113.6' })),
    '203.0.113.6',
  )
  assert.equal(getVisitorId(makeRequest({})), 'unknown')
})

test('allowed origins are exact, normalized, and empty-safe', () => {
  const allowed = parseAllowedOrigins(
    ' https://weather.example.com/ , http://localhost:5173 ,, ',
  )
  assert.deepEqual(allowed, ['https://weather.example.com', 'http://localhost:5173'])
  assert.deepEqual(parseAllowedOrigins(undefined), [])

  assert.equal(isOriginAllowed(null, allowed), true)
  assert.equal(isOriginAllowed('https://weather.example.com', allowed), true)
  assert.equal(isOriginAllowed('https://weather.example.com/', allowed), true)
  assert.equal(isOriginAllowed('https://evil.example.com', allowed), false)
  assert.equal(isOriginAllowed('http://weather.example.com', allowed), false)
  assert.equal(isOriginAllowed('https://weather.example.com.evil.test', allowed), false)
  assert.equal(isOriginAllowed('https://weather.example.com', []), false)
})
