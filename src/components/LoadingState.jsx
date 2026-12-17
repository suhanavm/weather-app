export default function LoadingState() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      <span className="sr-only">Loading weather…</span>
      <div aria-hidden="true" className="flex animate-pulse flex-col items-center">
        <div className="h-3 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 h-7 w-44 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="mt-5 flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="mt-4 h-20 w-36 rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-4 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="mt-8 grid w-full grid-cols-3 gap-2 sm:gap-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      </div>
    </section>
  )
}
