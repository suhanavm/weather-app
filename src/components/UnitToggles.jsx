const buttonBase =
  'rounded-lg px-3 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400'
const activeClass = 'bg-sky-600 text-white shadow-sm'
const inactiveClass =
  'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'

export default function UnitToggles({
  units,
  onTemperatureChange,
  onWindChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Temperature unit"
        className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
      >
        {[
          { value: 'C', label: '°C', name: 'Celsius' },
          { value: 'F', label: '°F', name: 'Fahrenheit' },
        ].map((option) => {
          const isActive = units.temperature === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              aria-label={option.name}
              onClick={() => onTemperatureChange(option.value)}
              className={`${buttonBase} ${isActive ? activeClass : inactiveClass}`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div
        role="group"
        aria-label="Wind speed unit"
        className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
      >
        {[
          { value: 'kmh', label: 'km/h' },
          { value: 'mph', label: 'mph' },
        ].map((option) => {
          const isActive = units.wind === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onWindChange(option.value)}
              className={`${buttonBase} ${isActive ? activeClass : inactiveClass}`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
