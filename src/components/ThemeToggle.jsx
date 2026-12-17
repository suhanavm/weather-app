const buttonBase =
  'rounded-lg px-3 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400'
const activeClass = 'bg-sky-600 text-white shadow-sm'
const inactiveClass =
  'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'

const OPTIONS = [
  { value: 'system', label: 'Auto', title: 'Follow system theme' },
  { value: 'light', label: 'Light', title: 'Light theme' },
  { value: 'dark', label: 'Dark', title: 'Dark theme' },
]

export default function ThemeToggle({ theme, onThemeChange }) {
  return (
    <div
      role="group"
      aria-label="Theme"
      className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
    >
      {OPTIONS.map((option) => {
        const isActive = theme === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            title={option.title}
            onClick={() => onThemeChange(option.value)}
            className={`${buttonBase} ${isActive ? activeClass : inactiveClass}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
