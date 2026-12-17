const MONITORING_ENDPOINT = import.meta.env.VITE_MONITORING_ENDPOINT || ''
const APP_RELEASE = import.meta.env.VITE_APP_VERSION || '0.1.0'

const MAX_EVENTS_PER_MINUTE = 12
const EVENT_WINDOW_MS = 60_000
const MAX_MESSAGE_LENGTH = 500
const MAX_STACK_LENGTH = 2000
const recentEventTimes = []

let globalHandlersInstalled = false

function scrubText(value, maxLength) {
  if (typeof value !== 'string') return ''
  return value
    .replace(
      /([?&](?:appid|apikey|api_key|key|token|access_token|auth)=)[^&\s#]+/gi,
      '$1[redacted]',
    )
    .replace(
      /\b(authorization|apikey|api_key|appid|secret|token|password)\b\s*[:=]\s*[^\s,;]+/gi,
      '$1=[redacted]',
    )
    .replace(
      /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
      '[redacted-token]',
    )
    .replace(/\b[a-f0-9]{32}\b/gi, '[redacted-key]')
    .slice(0, maxLength)
}

function normalizeError(error) {
  if (error instanceof Error) {
    return {
      name: scrubText(error.name, 80) || 'Error',
      message: scrubText(error.message, MAX_MESSAGE_LENGTH) || 'Unknown error',
      stack: scrubText(error.stack, MAX_STACK_LENGTH) || null,
    }
  }

  if (typeof error === 'string') {
    return {
      name: 'Error',
      message: scrubText(error, MAX_MESSAGE_LENGTH) || 'Unknown error',
      stack: null,
    }
  }

  return {
    name: 'Error',
    message: 'Non-error value was reported',
    stack: null,
  }
}

function safeContext(context) {
  const safe = {}
  const allowedKeys = [
    'source',
    'type',
    'code',
    'status',
    'component',
    'operation',
  ]

  for (const key of allowedKeys) {
    const value = context?.[key]
    if (typeof value === 'string') {
      safe[key] = scrubText(value, 80)
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      safe[key] = value
    }
  }

  return safe
}

function isWithinRateLimit(now) {
  while (
    recentEventTimes.length > 0 &&
    now - recentEventTimes[0] > EVENT_WINDOW_MS
  ) {
    recentEventTimes.shift()
  }
  if (recentEventTimes.length >= MAX_EVENTS_PER_MINUTE) return false
  recentEventTimes.push(now)
  return true
}

function sendPayload(payload) {
  if (!MONITORING_ENDPOINT || typeof fetch !== 'function') return

  fetch(MONITORING_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'omit',
    keepalive: true,
  }).catch(() => {
    // Monitoring must never break the app or recurse into another report.
  })
}

/**
 * Reports an error to the console in development and to an optional
 * `VITE_MONITORING_ENDPOINT` collector in production.
 *
 * The payload contains an error message, a scrubbed stack trace, a release
 * label, and a small allow-listed context. It never sends secrets, weather
 * data, search text, or coordinates.
 */
export function captureError(error, context = {}) {
  const now = Date.now()
  const normalized = normalizeError(error)
  const payload = {
    type: 'error',
    timestamp: new Date(now).toISOString(),
    release: APP_RELEASE,
    page: typeof window !== 'undefined' ? window.location.pathname : null,
    context: safeContext(context),
    error: normalized,
  }

  if (import.meta.env.DEV) {
    console.error('[monitoring]', normalized.message, payload.context)
  }

  if (!isWithinRateLimit(now)) return payload
  sendPayload(payload)
  return payload
}

function handleWindowError(event) {
  captureError(event?.error || event?.message || 'Unknown window error', {
    source: 'window-error',
  })
}

function handleUnhandledRejection(event) {
  captureError(event?.reason || 'Unhandled promise rejection', {
    source: 'unhandled-rejection',
  })
}

/** Installs browser-level handlers once. Safe to call during app startup. */
export function installGlobalErrorMonitoring() {
  if (globalHandlersInstalled || typeof window === 'undefined') return
  window.addEventListener('error', handleWindowError)
  window.addEventListener('unhandledrejection', handleUnhandledRejection)
  globalHandlersInstalled = true
}
