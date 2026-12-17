import { formatCondition, formatTemperature } from '../utils/formatters'
import { getWeatherEmoji } from '../utils/weather'

export default function HourlyForecast({ items, units }) {
  if (!items || items.length === 0) return null

  return (
    <section
      aria-label="Next 24 hours forecast"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Next 24 hours
      </h2>
      <ul className="-mx-1 mt-4 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
        {items.map((item) => (
          <li
            key={item.dt}
            className="flex min-w-[4.5rem] snap-start flex-col items-center gap-1 rounded-2xl bg-slate-50 px-3 py-3 dark:bg-slate-800/60"
          >
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.timeLabel}
            </span>
            <span aria-hidden="true" className="text-2xl">
              {getWeatherEmoji(item.icon)}
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {formatTemperature(item.temp, units.temperature)}
            </span>
            <span className="text-[0.65rem] text-slate-500 dark:text-slate-400">
              {item.pop > 0 ? `${item.pop}% rain` : '\u00a0'}
            </span>
            <span className="sr-only">
              {formatCondition(item.description)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
