import { formatCondition, formatTemperature } from '../utils/formatters'
import { getWeatherEmoji } from '../utils/weather'

export default function DailyForecast({ items, units }) {
  if (!items || items.length === 0) return null

  return (
    <section
      aria-label="5-day forecast"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        5-day forecast
      </h2>
      <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
        {items.map((day) => (
          <li key={day.dateKey} className="flex items-center gap-3 py-3">
            <span className="w-12 shrink-0 text-sm font-medium text-slate-700 dark:text-slate-200">
              {day.label}
            </span>
            <span aria-hidden="true" className="text-xl">
              {getWeatherEmoji(day.icon)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-slate-600 dark:text-slate-300">
                {formatCondition(day.description)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {day.pop}% chance of rain
              </p>
            </div>
            <div className="flex shrink-0 items-baseline gap-2 text-sm">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatTemperature(day.max, units.temperature)}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {formatTemperature(day.min, units.temperature)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
