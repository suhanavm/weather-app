export default function EmptyState() {
  return (
    <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/60">
      <p aria-hidden="true" className="text-4xl">
        🌤️
      </p>
      <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
        Check the weather anywhere
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Search for a city above or use your location to see current conditions
        and a forecast.
      </p>
    </section>
  )
}
