import { convertTemperature, convertWindSpeed } from './units.js'

export function formatLocationName(place) {
  if (!place) return ''
  return [place.name, place.state, place.country].filter(Boolean).join(', ')
}

export function formatTemperature(celsius, unit = 'C') {
  const value = convertTemperature(celsius, unit)
  if (value === null) return '--'
  return `${Math.round(value)}°`
}

export function formatFeelsLike(celsius, unit = 'C') {
  const value = convertTemperature(celsius, unit)
  if (value === null) return '--'
  return `${Math.round(value)}°${unit}`
}

export function formatHumidity(percent) {
  if (!Number.isFinite(percent)) return '--'
  return `${Math.round(percent)}%`
}

export function formatWindSpeed(metersPerSecond, unit = 'kmh') {
  const value = convertWindSpeed(metersPerSecond, unit)
  if (value === null) return '--'
  return `${Math.round(value)} ${unit === 'mph' ? 'mph' : 'km/h'}`
}

export function formatPressure(hPa) {
  if (!Number.isFinite(hPa)) return '--'
  return `${Math.round(hPa)} hPa`
}

export function formatCondition(description) {
  if (!description) return 'Current conditions'
  return description.charAt(0).toUpperCase() + description.slice(1)
}
