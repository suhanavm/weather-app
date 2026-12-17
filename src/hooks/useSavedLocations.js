import { useCallback, useEffect, useState } from 'react'
import { getLocationId } from '../utils/locations'
import {
  loadSavedLocations,
  MAX_SAVED_LOCATIONS,
  sanitizeLocation,
  saveSavedLocations,
} from '../utils/storage'

export function useSavedLocations() {
  const [savedLocations, setSavedLocations] = useState(loadSavedLocations)

  useEffect(() => {
    saveSavedLocations(savedLocations)
  }, [savedLocations])

  const addSavedLocation = useCallback((location) => {
    const safe = sanitizeLocation(location)
    if (!safe) return
    setSavedLocations((current) => {
      const id = getLocationId(safe)
      if (current.some((item) => getLocationId(item) === id)) return current
      return [...current, safe].slice(0, MAX_SAVED_LOCATIONS)
    })
  }, [])

  const removeSavedLocation = useCallback((location) => {
    const id = getLocationId(location)
    if (!id) return
    setSavedLocations((current) =>
      current.filter((item) => getLocationId(item) !== id),
    )
  }, [])

  const isSaved = useCallback(
    (location) => {
      const id = getLocationId(location)
      if (!id) return false
      return savedLocations.some((item) => getLocationId(item) === id)
    },
    [savedLocations],
  )

  return { savedLocations, addSavedLocation, removeSavedLocation, isSaved }
}
