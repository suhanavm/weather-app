import { useQuery } from '@tanstack/react-query'
import { getForecast } from '../services/weatherService'

export function useForecast(location) {
  const hasCoords =
    Boolean(location) &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lon)

  return useQuery({
    queryKey: ['forecast', location?.lat, location?.lon],
    queryFn: () => getForecast({ lat: location.lat, lon: location.lon }),
    enabled: hasCoords,
  })
}
