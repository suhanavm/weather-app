import { useEffect, useId, useRef, useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import { useCitySearch } from '../hooks/useCitySearch'
import { formatLocationName } from '../utils/formatters'

export default function SearchBar({ onSelectCity, inputRef }) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [suppressOpen, setSuppressOpen] = useState(false)

  const debouncedQuery = useDebounce(query, 400)
  const { data: searchResult, isFetching, isError, error } =
    useCitySearch(debouncedQuery)
  const results = searchResult?.data ?? []
  const resultsStale = Boolean(searchResult?.stale)

  const listboxId = useId()
  const containerRef = useRef(null)
  const localInputRef = useRef(null)
  const resolvedInputRef = inputRef ?? localInputRef

  const trimmedQuery = query.trim()
  const trimmedDebounced = debouncedQuery.trim()
  const isWaiting =
    trimmedQuery.length >= 2 &&
    trimmedQuery.toLowerCase() !== trimmedDebounced.toLowerCase()
  const isLoadingResults =
    trimmedQuery.length >= 2 &&
    (isWaiting || (isFetching && trimmedDebounced.length >= 2))
  const showDropdown = isOpen && !suppressOpen && trimmedQuery.length >= 2

  useEffect(() => {
    setActiveIndex(-1)
  }, [debouncedQuery])

  useEffect(() => {
    function handlePointerDown(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  function handleChange(event) {
    const value = event.target.value
    setQuery(value)
    setSuppressOpen(false)
    setIsOpen(value.trim().length >= 2)
    setActiveIndex(-1)
  }

  function handleFocus() {
    if (!suppressOpen && trimmedQuery.length >= 2) {
      setIsOpen(true)
    }
  }

  function handleSelect(city) {
    setQuery(formatLocationName(city))
    setIsOpen(false)
    setSuppressOpen(true)
    setActiveIndex(-1)
    onSelectCity(city)
  }

  function handleKeyDown(event) {
    if (!showDropdown) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (results.length > 0) {
        setActiveIndex((index) => (index + 1) % results.length)
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (results.length > 0) {
        setActiveIndex((index) => (index <= 0 ? results.length - 1 : index - 1))
      }
    } else if (event.key === 'Enter') {
      if (!isLoadingResults && results.length > 0) {
        event.preventDefault()
        const target =
          activeIndex >= 0 && activeIndex < results.length
            ? results[activeIndex]
            : results[0]
        handleSelect(target)
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  const getOptionId = (index) => `${listboxId}-option-${index}`

  return (
    <div ref={containerRef} className="relative w-full">
      <label htmlFor="city-search" className="sr-only">
        Search for a city
      </label>
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={resolvedInputRef}
          id="city-search"
          type="text"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showDropdown && activeIndex >= 0 ? getOptionId(activeIndex) : undefined
          }
          autoComplete="off"
          spellCheck="false"
          placeholder="Search for a city"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-500 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-sky-500 dark:focus:ring-sky-900/50"
        />
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {isLoadingResults && (
            <p
              className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400"
              role="status"
            >
              Searching cities…
            </p>
          )}

          {!isLoadingResults && isError && (
            <p className="px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">
              {error?.message ?? 'Could not search for cities. Please try again.'}
            </p>
          )}

          {!isLoadingResults && !isError && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
              No cities found. Try a different spelling.
            </p>
          )}

          {!isLoadingResults && !isError && results.length > 0 && resultsStale && (
            <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
              Showing cached results that may be outdated.
            </p>
          )}

          {!isLoadingResults && !isError && results.length > 0 && (
            <ul id={listboxId} role="listbox" className="max-h-72 overflow-y-auto">
              {results.map((city, index) => (
                <li
                  key={`${city.lat}-${city.lon}-${city.name}-${index}`}
                  id={getOptionId(index)}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => handleSelect(city)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm transition ${
                    index === activeIndex
                      ? 'bg-sky-50 dark:bg-slate-800'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {formatLocationName(city)}
                  </span>
                  {Number.isFinite(city.lat) && Number.isFinite(city.lon) && (
                    <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                      {city.lat.toFixed(2)}, {city.lon.toFixed(2)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
