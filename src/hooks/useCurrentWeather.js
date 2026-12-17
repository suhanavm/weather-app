import { useQuery } from '@tanstack/react-query'
import { getCurrentWeather } from '../services/weatherService'

export function useCurrentWeather(location) {
  const hasCoords =
    Boolean(location) &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lon)

  return useQuery({
    queryKey: ['weather', location?.lat, location?.lon],
    queryFn: () => getCurrentWeather({ lat: location.lat, lon: location.lon }),
    enabled: hasCoords,
  })
}
