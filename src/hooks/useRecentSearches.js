import { useCallback, useEffect, useState } from 'react'
import { getLocationId } from '../utils/locations'
import {
  loadRecentSearches,
  MAX_RECENT_SEARCHES,
  sanitizeLocation,
  saveRecentSearches,
} from '../utils/storage'

export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches)

  useEffect(() => {
    saveRecentSearches(recentSearches)
  }, [recentSearches])

  const addRecentSearch = useCallback((location) => {
    const safe = sanitizeLocation(location)
    if (!safe) return
    setRecentSearches((current) => {
      const id = getLocationId(safe)
      const withoutDuplicate = current.filter(
        (item) => getLocationId(item) !== id,
      )
      return [safe, ...withoutDuplicate].slice(0, MAX_RECENT_SEARCHES)
    })
  }, [])

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([])
  }, [])

  return { recentSearches, addRecentSearch, clearRecentSearches }
}
