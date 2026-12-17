import { getClothingTip, getUmbrellaTip } from '../utils/tips'

export default function Tips({ weather, hourlyForecast }) {
  const clothing = getClothingTip(weather)
  const umbrella = getUmbrellaTip(weather, hourlyForecast)

  if (!clothing && !umbrella) return null

  return (
    <section
      aria-label="What to wear and umbrella tips"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Tips for today
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {clothing && (
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p aria-hidden="true" className="text-2xl">
              👕
            </p>
            <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              What to wear
            </h3>
            <p className="mt-1 text-sm font-medium text-sky-700 dark:text-sky-300">
              {clothing.title}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {clothing.detail}
            </p>
          </div>
        )}
        {umbrella && (
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p aria-hidden="true" className="text-2xl">
              {umbrella.title === 'Umbrella needed' ? '☔' : '🌂'}
            </p>
            <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Umbrella
            </h3>
            <p className="mt-1 text-sm font-medium text-sky-700 dark:text-sky-300">
              {umbrella.title}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {umbrella.detail}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
