import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import AirQualityCard from './components/AirQualityCard'
import CurrentWeatherCard from './components/CurrentWeatherCard'
import DailyForecast from './components/DailyForecast'
import EmptyState from './components/EmptyState'
import ErrorState from './components/ErrorState'
import ForecastSkeleton from './components/ForecastSkeleton'
import HourlyForecast from './components/HourlyForecast'
import InstallPrompt from './components/InstallPrompt'
import LoadingState from './components/LoadingState'
import LocationButton from './components/LocationButton'
import OfflineBanner from './components/OfflineBanner'
import RecentSearches from './components/RecentSearches'
import SavedLocations from './components/SavedLocations'
import SearchBar from './components/SearchBar'
import StaleNotice from './components/StaleNotice'
import SunArc from './components/SunArc'
import ThemeToggle from './components/ThemeToggle'
import Tips from './components/Tips'
import UnitToggles from './components/UnitToggles'
import { useAirQuality } from './hooks/useAirQuality'
import { useCurrentWeather } from './hooks/useCurrentWeather'
import { useForecast } from './hooks/useForecast'
import { useGeolocation } from './hooks/useGeolocation'
import { useOnlineStatus } from './hooks/useOnlineStatus'
import { useRecentSearches } from './hooks/useRecentSearches'
import { useSavedLocations } from './hooks/useSavedLocations'
import { useTheme } from './hooks/useTheme'
import { useUnits } from './hooks/useUnits'
import { buildDailyForecast, buildHourlyForecast } from './utils/forecast'
import { formatLocationName } from './utils/formatters'
import { getWeatherLocationLabel } from './utils/locations'
import {
  loadLastLocation,
  saveLastLocation,
  sanitizeLocation,
} from './utils/storage'
import { getWeatherBackground } from './utils/weather'

const ForecastCharts = lazy(() => import('./components/ForecastCharts'))

export default function App() {
  const [location, setLocation] = useState(loadLastLocation)
  const [locationNotice, setLocationNotice] = useState('')
  const searchInputRef = useRef(null)

  const { units, setTemperatureUnit, setWindUnit } = useUnits()
  const { theme, setTheme } = useTheme()
  const isOnline = useOnlineStatus()
  const { savedLocations, addSavedLocation, removeSavedLocation, isSaved } =
    useSavedLocations()
  const { recentSearches, addRecentSearch, clearRecentSearches } =
    useRecentSearches()

  useEffect(() => {
    if (location) saveLastLocation(location)
  }, [location])

  const handleSelectCity = useCallback(
    (city) => {
      const next = sanitizeLocation({
        lat: city.lat,
        lon: city.lon,
        label: formatLocationName(city),
        source: 'search',
      })
      if (!next) return
      setLocationNotice('')
      setLocation(next)
      addRecentSearch(next)
    },
    [addRecentSearch],
  )

  const handleSelectRecent = useCallback(
    (recent) => {
      const safe = sanitizeLocation(recent)
      if (!safe) return
      setLocationNotice('')
      setLocation(safe)
      addRecentSearch(safe)
    },
    [addRecentSearch],
  )

  const handleSelectSaved = useCallback((saved) => {
    const safe = sanitizeLocation(saved)
    if (!safe) return
    setLocationNotice('')
    setLocation(safe)
  }, [])

  const handleGeoSuccess = useCallback((coords) => {
    setLocationNotice('')
    setLocation(coords)
  }, [])

  const handleGeoError = useCallback((message) => {
    setLocationNotice(message)
    searchInputRef.current?.focus()
  }, [])

  const { requestLocation, isLocating } = useGeolocation({
    onSuccess: handleGeoSuccess,
    onError: handleGeoError,
  })

  const {
    data: currentResult,
    isPending,
    isError,
    error,
    refetch,
  } = useCurrentWeather(location)

  const {
    data: forecastResult,
    isPending: isForecastPending,
    isError: isForecastError,
    error: forecastError,
    refetch: refetchForecast,
  } = useForecast(location)

  const {
    data: airResult,
    isPending: isAirPending,
    isError: isAirError,
    error: airError,
    refetch: refetchAir,
  } = useAirQuality(location)

  const weather = currentResult?.data
  const forecast = forecastResult?.data
  const isStale =
    Boolean(location) &&
    Boolean(currentResult?.stale || forecastResult?.stale || airResult?.stale)
  const backgroundClass = getWeatherBackground(weather)

  const hourlyForecast = useMemo(
    () =>
      buildHourlyForecast(
        forecast?.list,
        forecast?.city?.timezone ?? 0,
        Date.now(),
      ),
    [forecast],
  )

  const dailyForecast = useMemo(
    () =>
      buildDailyForecast(
        forecast?.list,
        forecast?.city?.timezone ?? 0,
        Date.now(),
      ),
    [forecast],
  )

  const currentIsSaved = location ? isSaved(location) : false

  function handleToggleSave() {
    if (!location) return
    if (currentIsSaved) {
      removeSavedLocation(location)
      return
    }

    const label =
      location.source === 'geolocation' && weather
        ? getWeatherLocationLabel(weather) || location.label
        : location.label

    addSavedLocation({ ...location, label })
  }

  function handleRetryWeather() {
    refetch()
    refetchForecast()
    refetchAir()
  }

  let weatherContent
  if (!location) {
    weatherContent = <EmptyState />
  } else if (isPending) {
    weatherContent = <LoadingState />
  } else if (isError) {
    weatherContent = (
      <ErrorState message={error?.message} onRetry={handleRetryWeather} />
    )
  } else if (weather) {
    weatherContent = (
      <CurrentWeatherCard
        weather={weather}
        locationLabel={
          location.source === 'geolocation' && location.label === 'Your location'
            ? undefined
            : location.label
        }
        units={units}
        isSaved={currentIsSaved}
        onToggleSave={handleToggleSave}
        lastUpdated={currentResult?.fetchedAt}
      />
    )
  } else {
    weatherContent = <EmptyState />
  }

  let forecastContent = null
  if (location && !isError) {
    if (isForecastPending) {
      forecastContent = <ForecastSkeleton />
    } else if (isForecastError) {
      forecastContent = (
        <ErrorState
          title="Could not load forecast"
          message={forecastError?.message}
          onRetry={() => refetchForecast()}
        />
      )
    } else if (hourlyForecast.length === 0 && dailyForecast.length === 0) {
      forecastContent = (
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
          Forecast data is not available for this location.
        </section>
      )
    } else {
      forecastContent = (
        <div className="flex flex-col gap-5">
          <HourlyForecast items={hourlyForecast} units={units} />
          <DailyForecast items={dailyForecast} units={units} />
        </div>
      )
    }
  }

  const showCharts =
    Boolean(location) &&
    !isError &&
    !isForecastPending &&
    !isForecastError &&
    hourlyForecast.length > 0

  return (
    <div
      className={`min-h-screen bg-linear-to-b ${backgroundClass} text-slate-900 transition-colors duration-500 motion-reduce:transition-none dark:text-slate-100`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-sky-700 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-500 dark:focus:bg-slate-900 dark:focus:text-sky-300"
      >
        Skip to main content
      </a>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-8 outline-none sm:px-6 sm:py-12"
      >
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Weather
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Current conditions and forecast for any city.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <UnitToggles
              units={units}
              onTemperatureChange={setTemperatureUnit}
              onWindChange={setWindUnit}
            />
            <ThemeToggle theme={theme} onThemeChange={setTheme} />
          </div>
        </header>

        <OfflineBanner isOnline={isOnline} />
        <InstallPrompt />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex-1">
            <SearchBar
              onSelectCity={handleSelectCity}
              inputRef={searchInputRef}
            />
          </div>
          <LocationButton onClick={requestLocation} isLocating={isLocating} />
        </div>

        <SavedLocations
          locations={savedLocations}
          activeLocation={location}
          onSelect={handleSelectSaved}
          onRemove={removeSavedLocation}
        />

        <RecentSearches
          searches={recentSearches}
          onSelect={handleSelectRecent}
          onClear={clearRecentSearches}
        />

        {locationNotice && (
          <p
            role="status"
            className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
          >
            {locationNotice}
          </p>
        )}

        {isStale && <StaleNotice />}

        <div aria-live="polite">{weatherContent}</div>

        {location && !isError && (
          <div
            className={`grid gap-4 ${weather ? 'sm:grid-cols-2' : ''}`}
          >
            <AirQualityCard
              data={airResult?.data}
              isPending={isAirPending}
              isError={isAirError}
              error={airError}
              onRetry={() => refetchAir()}
            />
            {weather && <SunArc weather={weather} />}
          </div>
        )}

        {weather && (
          <Tips weather={weather} hourlyForecast={hourlyForecast} />
        )}

        {forecastContent}

        {showCharts && (
          <Suspense
            fallback={
              <div
                role="status"
                className="rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
              >
                Loading charts…
              </div>
            }
          >
            <ForecastCharts items={hourlyForecast} units={units} />
          </Suspense>
        )}

        <footer className="flex flex-col gap-1 pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
          <p>
            Weather data by{' '}
            <a
              href="https://openweathermap.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 transition hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-slate-300 dark:decoration-slate-600 dark:hover:text-sky-300"
            >
              OpenWeather
            </a>
            . Contains modified OpenWeather data, available under ODbL.
          </p>
          {import.meta.env.DEV && (
            <p>
              Development build — weather data is fetched through the weather
              backend. Restrict ALLOWED_ORIGINS before deploying.
            </p>
          )}
        </footer>
      </main>
    </div>
  )
}
