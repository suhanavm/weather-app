import { formatTimeLabel } from '../utils/time'

function formatDaylight(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

export default function SunArc({ weather }) {
  const sunrise = weather?.sys?.sunrise
  const sunset = weather?.sys?.sunset
  const timezoneOffset = weather?.timezone ?? 0

  if (!Number.isFinite(sunrise) || !Number.isFinite(sunset)) {
    return (
      <section
        aria-label="Sunrise and sunset"
        className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Sunrise &amp; sunset
        </h2>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Sunrise and sunset data is not available for this location.
        </p>
      </section>
    )
  }

  const dayLength = sunset - sunrise
  const now = Date.now() / 1000
  const rawProgress =
    dayLength > 0 ? (now - sunrise) / dayLength : 0
  const progress = Math.min(1, Math.max(0, rawProgress))
  const isDaytime = now >= sunrise && now <= sunset

  const angle = Math.PI * progress
  const sunX = 100 - 80 * Math.cos(angle)
  const sunY = 100 - 80 * Math.sin(angle)

  const sunriseLabel = formatTimeLabel(sunrise, timezoneOffset)
  const sunsetLabel = formatTimeLabel(sunset, timezoneOffset)
  const daylight = formatDaylight(dayLength)

  return (
    <section
      aria-label={`Sunrise at ${sunriseLabel}, sunset at ${sunsetLabel}`}
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Sunrise &amp; sunset
        </h2>
        {daylight && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {daylight} daylight
          </span>
        )}
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 200 112"
        className="mt-4 w-full"
      >
        <line
          x1="8"
          y1="100"
          x2="192"
          y2="100"
          className="stroke-slate-200 dark:stroke-slate-700"
          strokeWidth="2"
        />
        <path
          d="M20 100 A80 80 0 0 1 180 100"
          fill="none"
          className="stroke-amber-300 dark:stroke-amber-700"
          strokeWidth="3"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />
        <circle
          cx={sunX}
          cy={sunY}
          r="7"
          className={
            isDaytime
              ? 'fill-amber-400'
              : 'fill-slate-300 dark:fill-slate-600'
          }
        />
      </svg>

      <div className="flex items-start justify-between gap-3 text-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Sunrise
          </p>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
            {sunriseLabel}
          </p>
        </div>
        <p className="max-w-[9rem] text-right text-xs text-slate-500 dark:text-slate-400">
          {isDaytime
            ? 'The sun is above the horizon.'
            : now < sunrise
              ? 'The sun has not risen yet.'
              : 'The sun has set for today.'}
        </p>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Sunset
          </p>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
            {sunsetLabel}
          </p>
        </div>
      </div>
    </section>
  )
}
