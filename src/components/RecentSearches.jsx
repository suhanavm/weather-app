import { getLocationId } from '../utils/locations'

export default function RecentSearches({ searches, onSelect, onClear }) {
  if (!searches || searches.length === 0) return null

  return (
    <section aria-label="Recent searches">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Recent searches
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:text-slate-400 dark:hover:text-red-400"
        >
          Clear
        </button>
      </div>
      <ul className="mt-2 flex flex-wrap gap-2">
        {searches.map((location) => (
          <li key={getLocationId(location)}>
            <button
              type="button"
              onClick={() => onSelect(location)}
              title={location.label}
              className="max-w-[13rem] truncate rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 shadow-sm transition hover:border-sky-300 hover:text-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:text-sky-300"
            >
              {location.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
