import { getLocationId } from './locations.js'
import { DEFAULT_UNITS, TEMPERATURE_UNITS, WIND_UNITS } from './units.js'

/**
 * Every localStorage read/write goes through this file and is wrapped so
 * corrupt data, disabled storage, or quota errors never crash the app.
 */

const MAX_SAVED_LOCATIONS = 12
const MAX_RECENT_SEARCHES = 5

const KEYS = {
  lastLocation: 'weather-app:last-location',
  units: 'weather-app:units',
  theme: 'weather-app:theme',
  savedLocations: 'weather-app:saved-locations',
  recentSearches: 'weather-app:recent-searches',
  installPromptDismissed: 'weather-app:install-prompt-dismissed',
}

const THEMES = ['system', 'light', 'dark']

function readJson(key) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage unavailable or full: keep the app running without persistence.
  }
}

function removeKey(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore storage access errors.
  }
}

export function sanitizeLocation(value) {
  if (!value || typeof value !== 'object') return null

  const { lat, lon, label, source } = value
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null

  const safeLabel =
    typeof label === 'string' && label.trim()
      ? label.trim().slice(0, 120)
      : 'Saved location'
  const safeSource = source === 'geolocation' ? 'geolocation' : 'search'

  return { lat, lon, label: safeLabel, source: safeSource }
}

function sanitizeLocationList(value, maxItems) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const result = []

  for (const entry of value) {
    const safe = sanitizeLocation(entry)
    if (!safe) continue
    const id = getLocationId(safe)
    if (!id || seen.has(id)) continue
    seen.add(id)
    result.push(safe)
    if (result.length >= maxItems) break
  }

  return result
}

export function loadLastLocation() {
  return sanitizeLocation(readJson(KEYS.lastLocation))
}

export function saveLastLocation(location) {
  const safe = sanitizeLocation(location)
  if (safe) {
    writeJson(KEYS.lastLocation, safe)
  } else {
    removeKey(KEYS.lastLocation)
  }
}

export function loadUnits() {
  const raw = readJson(KEYS.units)
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_UNITS }

  return {
    temperature: TEMPERATURE_UNITS.includes(raw.temperature)
      ? raw.temperature
      : DEFAULT_UNITS.temperature,
    wind: WIND_UNITS.includes(raw.wind) ? raw.wind : DEFAULT_UNITS.wind,
  }
}

export function saveUnits(units) {
  if (!units || typeof units !== 'object') return
  writeJson(KEYS.units, {
    temperature: TEMPERATURE_UNITS.includes(units.temperature)
      ? units.temperature
      : DEFAULT_UNITS.temperature,
    wind: WIND_UNITS.includes(units.wind) ? units.wind : DEFAULT_UNITS.wind,
  })
}

export function loadTheme() {
  const raw = readJson(KEYS.theme)
  return THEMES.includes(raw) ? raw : 'system'
}

export function saveTheme(theme) {
  if (!THEMES.includes(theme)) return
  writeJson(KEYS.theme, theme)
}

export function loadSavedLocations() {
  return sanitizeLocationList(
    readJson(KEYS.savedLocations),
    MAX_SAVED_LOCATIONS,
  )
}

export function saveSavedLocations(locations) {
  writeJson(
    KEYS.savedLocations,
    sanitizeLocationList(locations, MAX_SAVED_LOCATIONS),
  )
}

export function loadRecentSearches() {
  return sanitizeLocationList(readJson(KEYS.recentSearches), MAX_RECENT_SEARCHES)
}

export function saveRecentSearches(locations) {
  writeJson(
    KEYS.recentSearches,
    sanitizeLocationList(locations, MAX_RECENT_SEARCHES),
  )
}

export function loadInstallPromptDismissed() {
  return readJson(KEYS.installPromptDismissed) === true
}

export function saveInstallPromptDismissed(dismissed) {
  writeJson(KEYS.installPromptDismissed, Boolean(dismissed))
}

export { MAX_RECENT_SEARCHES, MAX_SAVED_LOCATIONS }
