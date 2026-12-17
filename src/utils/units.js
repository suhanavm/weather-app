export const DEFAULT_UNITS = {
  temperature: 'C',
  wind: 'kmh',
}

export const TEMPERATURE_UNITS = ['C', 'F']
export const WIND_UNITS = ['kmh', 'mph']

export function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32
}

export function convertTemperature(celsius, unit = 'C') {
  if (!Number.isFinite(celsius)) return null
  return unit === 'F' ? celsiusToFahrenheit(celsius) : celsius
}

export function metersPerSecondToKmh(metersPerSecond) {
  return metersPerSecond * 3.6
}

export function metersPerSecondToMph(metersPerSecond) {
  return metersPerSecond * 2.2369362920544
}

export function convertWindSpeed(metersPerSecond, unit = 'kmh') {
  if (!Number.isFinite(metersPerSecond)) return null
  return unit === 'mph'
    ? metersPerSecondToMph(metersPerSecond)
    : metersPerSecondToKmh(metersPerSecond)
}
