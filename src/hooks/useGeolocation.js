import { useCallback, useState } from 'react'

export function useGeolocation({ onSuccess, onError } = {}) {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState(null)

  const requestLocation = useCallback(() => {
    setError(null)

    if (!('geolocation' in navigator)) {
      const message =
        'Geolocation is not supported by this browser. Please search for a city instead.'
      setError(message)
      onError?.(message)
      return
    }

    setIsLocating(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false)
        onSuccess?.({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          label: 'Your location',
          source: 'geolocation',
        })
      },
      (geoError) => {
        let message = 'Could not determine your location. Please search for a city instead.'
        if (geoError.code === geoError.PERMISSION_DENIED) {
          message = 'Location permission denied. Please search for a city instead.'
        } else if (geoError.code === geoError.TIMEOUT) {
          message = 'Location request timed out. Please try again or search for a city.'
        }
        setIsLocating(false)
        setError(message)
        onError?.(message)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  }, [onSuccess, onError])

  return { requestLocation, isLocating, error }
}
