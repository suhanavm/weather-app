export default function StaleNotice() {
  return (
    <p
      role="status"
      className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
    >
      Showing cached weather data that may be outdated. The weather service
      could not be reached just now.
    </p>
  )
}
