import { getLocationId } from '../utils/locations'

export default function SavedLocations({
  locations,
  activeLocation,
  onSelect,
  onRemove,
}) {
  if (!locations || locations.length === 0) return null

  const activeId = activeLocation ? getLocationId(activeLocation) : ''

  return (
    <section aria-label="Saved locations">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Saved locations
      </h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {locations.map((location) => {
          const id = getLocationId(location)
          const isActive = id === activeId
          return (
            <li
              key={id}
              className={`inline-flex max-w-full items-center overflow-hidden rounded-full border shadow-sm ${
                isActive
                  ? 'border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/60'
                  : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(location)}
                aria-current={isActive ? 'true' : undefined}
                title={location.label}
                className={`max-w-[13rem] truncate px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400 ${
                  isActive
                    ? 'text-sky-800 dark:text-sky-200'
                    : 'text-slate-700 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-300'
                }`}
              >
                {location.label}
              </button>
              <button
                type="button"
                onClick={() => onRemove(location)}
                aria-label={`Remove ${location.label} from saved locations`}
                title="Remove"
                className="border-l border-slate-200 px-2.5 py-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
