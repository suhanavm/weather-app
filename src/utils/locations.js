export function getLocationId(location) {
  if (
    !location ||
    !Number.isFinite(location.lat) ||
    !Number.isFinite(location.lon)
  ) {
    return ''
  }
  return `${location.lat.toFixed(4)},${location.lon.toFixed(4)}`
}

export function getWeatherLocationLabel(weather) {
  return [weather?.name, weather?.sys?.country].filter(Boolean).join(', ')
}
