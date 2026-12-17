import {
  formatCondition,
  formatFeelsLike,
  formatHumidity,
  formatPressure,
  formatTemperature,
  formatWindSpeed,
} from '../utils/formatters'
import { formatLastUpdated } from '../utils/time'
import { getWeatherEmoji } from '../utils/weather'

function WeatherStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-3 py-4 text-center dark:bg-slate-800/60">
      <dt className="text-[0.65rem] font-medium uppercase tracking-wide text-slate-500 sm:text-xs dark:text-slate-400">
        {label}
      </dt>
      <dd className="mt-1 text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
        {value}
      </dd>
    </div>
  )
}

export default function CurrentWeatherCard({
  weather,
  locationLabel,
  units,
  isSaved,
  onToggleSave,
  lastUpdated,
}) {
  const condition = weather?.weather?.[0]
  const lastUpdatedLabel = formatLastUpdated(lastUpdated)
  const displayLocation =
    locationLabel ||
    [weather?.name, weather?.sys?.country].filter(Boolean).join(', ') ||
    'Current location'

  return (
    <section
      aria-label={`Current weather in ${displayLocation}`}
      className="relative rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/90"
    >
      {onToggleSave && (
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={Boolean(isSaved)}
          aria-label={
            isSaved
              ? `Remove ${displayLocation} from saved locations`
              : `Save ${displayLocation}`
          }
          className={`absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            isSaved
              ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
              : 'border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-amber-700 dark:hover:text-amber-300'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill={isSaved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z" />
          </svg>
          {isSaved ? 'Saved' : 'Save'}
        </button>
      )}

      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-sky-600 dark:text-sky-400">
          Current weather
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {displayLocation}
        </h2>

        <div className="mt-4 flex items-center gap-3">
          <span aria-hidden="true" className="text-5xl">
            {getWeatherEmoji(condition?.icon)}
          </span>
          <span className="text-base text-slate-600 dark:text-slate-300">
            {formatCondition(condition?.description)}
          </span>
        </div>

        <p className="mt-2 text-7xl font-semibold tracking-tight text-slate-900 sm:text-8xl dark:text-slate-50">
          {formatTemperature(weather?.main?.temp, units.temperature)}
        </p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Feels like{' '}
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {formatFeelsLike(weather?.main?.feels_like, units.temperature)}
          </span>
        </p>
        {lastUpdatedLabel && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Updated {lastUpdatedLabel}
          </p>
        )}
      </div>

      <dl className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
        <WeatherStat
          label="Humidity"
          value={formatHumidity(weather?.main?.humidity)}
        />
        <WeatherStat
          label="Wind"
          value={formatWindSpeed(weather?.wind?.speed, units.wind)}
        />
        <WeatherStat
          label="Pressure"
          value={formatPressure(weather?.main?.pressure)}
        />
      </dl>
    </section>
  )
}
