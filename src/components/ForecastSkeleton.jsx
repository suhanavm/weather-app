export default function ForecastSkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-5">
      <span className="sr-only">Loading forecast…</span>
      <div
        aria-hidden="true"
        className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="h-5 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 flex gap-2 overflow-hidden">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="h-28 min-w-[4.5rem] rounded-2xl bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="h-5 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-4 w-10 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-6 w-6 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 flex-1 rounded-full bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-4 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
