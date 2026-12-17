export default function ErrorState({
  title = 'Could not load weather',
  message,
  onRetry,
}) {
  return (
    <section
      role="alert"
      className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center shadow-sm sm:p-8 dark:border-red-900/60 dark:bg-red-950/30"
    >
      <p className="text-base font-semibold text-red-800 dark:text-red-300">
        {title}
      </p>
      <p className="mt-2 text-sm text-red-700 dark:text-red-300/90">
        {message || 'Something went wrong. Please try again.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200 dark:bg-red-600 dark:hover:bg-red-500 dark:focus-visible:ring-red-900"
        >
          Try again
        </button>
      )}
    </section>
  )
}
