export default function OfflineBanner({ isOnline }) {
  if (isOnline) return null

  return (
    <p
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
    >
      You are offline. Showing the last saved weather data if available.
    </p>
  )
}
