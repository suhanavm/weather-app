import { useQuery } from '@tanstack/react-query'
import { getAirQuality } from '../services/weatherService'

export function useAirQuality(location) {
  const hasCoords =
    Boolean(location) &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lon)

  return useQuery({
    queryKey: ['air-quality', location?.lat, location?.lon],
    queryFn: () => getAirQuality({ lat: location.lat, lon: location.lon }),
    enabled: hasCoords,
  })
}
