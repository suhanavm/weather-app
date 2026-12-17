import { useQuery } from '@tanstack/react-query'
import { geocodeCity } from '../services/weatherService'

export function useCitySearch(query) {
  const trimmed = typeof query === 'string' ? query.trim() : ''

  return useQuery({
    queryKey: ['geocode', trimmed.toLowerCase()],
    queryFn: () => geocodeCity(trimmed),
    enabled: trimmed.length >= 2,
    staleTime: 10 * 60 * 1000,
    retry: false,
  })
}
