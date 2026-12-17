import { getAirQualityInfo } from '../utils/airQuality'
import { formatCondition } from '../utils/formatters'

const SCALE_BARS = [
  'bg-emerald-500',
  'bg-yellow-500',
  'bg-orange-500',
  'bg-red-500',
  'bg-purple-500',
]

function formatMicrograms(value) {
  if (!Number.isFinite(value)) return '--'
  return `${Math.round(value)} µg/m³`
}

export default function AirQualityCard({
  data,
  isPending,
  isError,
  error,
  onRetry,
}) {
  const reading = data?.list?.[0]
  const info = getAirQualityInfo(reading?.main?.aqi)
  const aqi = reading?.main?.aqi
  const components = reading?.components

  return (
    <section
      aria-label="Air quality"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Air quality
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          OpenWeatherMap index
        </span>
      </div>

      {isPending && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 animate-pulse space-y-3"
        >
          <span className="sr-only">Loading air quality…</span>
          <div className="h-7 w-40 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-4 w-4/5 rounded-full bg-slate-100 dark:bg-slate-800/70" />
          <div className="mt-5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      )}

      {!isPending && isError && (
        <div role="alert" className="mt-4">
          <p className="text-sm text-red-700 dark:text-red-300">
            {error?.message || 'Could not load air quality.'}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/40"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {!isPending && !isError && !reading && (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Air quality data is not available for this location.
        </p>
      )}

      {!isPending && !isError && reading && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${info.badgeClass}`}
            >
              {formatCondition(info.label)}
            </span>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Index {aqi} of 5
            </span>
          </div>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {info.description}
          </p>

          <div
            aria-hidden="true"
            className="mt-4 flex gap-1"
            title="Air quality scale from good to very poor"
          >
            {SCALE_BARS.map((barClass, index) => (
              <span
                key={barClass}
                className={`h-2 flex-1 rounded-full ${barClass} ${
                  index + 1 === Number(aqi)
                    ? 'ring-2 ring-slate-700 ring-offset-2 dark:ring-slate-200 dark:ring-offset-slate-900'
                    : 'opacity-40'
                }`}
              />
            ))}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
              <dt className="text-[0.65rem] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                PM2.5
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatMicrograms(components?.pm2_5)}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
              <dt className="text-[0.65rem] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                PM10
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatMicrograms(components?.pm10)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  )
}
