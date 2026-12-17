const DAY_ICON_EMOJI = {
  '01': '☀️',
  '02': '⛅',
  '03': '☁️',
  '04': '☁️',
  '09': '🌧️',
  '10': '🌦️',
  '11': '⛈️',
  '13': '❄️',
  '50': '🌫️',
}

const NIGHT_ICON_EMOJI = {
  '01': '🌙',
  '02': '☁️',
  '03': '☁️',
  '04': '☁️',
  '09': '🌧️',
  '10': '🌧️',
  '11': '⛈️',
  '13': '❄️',
  '50': '🌫️',
}

export function getWeatherEmoji(iconCode) {
  if (typeof iconCode !== 'string' || iconCode.length < 2) return '🌡️'
  const base = iconCode.slice(0, 2)
  const icons = iconCode.endsWith('n') ? NIGHT_ICON_EMOJI : DAY_ICON_EMOJI
  return icons[base] ?? '🌡️'
}

export function isNightWeather(weather) {
  const icon = weather?.weather?.[0]?.icon
  if (typeof icon === 'string' && icon.endsWith('n')) return true
  if (typeof icon === 'string' && icon.endsWith('d')) return false

  const now = weather?.dt
  const sunrise = weather?.sys?.sunrise
  const sunset = weather?.sys?.sunset
  if (!Number.isFinite(now) || !Number.isFinite(sunrise) || !Number.isFinite(sunset)) {
    return false
  }
  return now < sunrise || now > sunset
}

const DEFAULT_BACKGROUND =
  'from-slate-50 via-slate-50 to-slate-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-950'

const WEATHER_BACKGROUNDS = {
  clearDay:
    'from-sky-200 via-sky-100 to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950',
  clearNight:
    'from-indigo-200 via-slate-100 to-slate-50 dark:from-indigo-950 dark:via-slate-950 dark:to-slate-950',
  cloudsDay:
    'from-slate-200 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950',
  cloudsNight:
    'from-slate-300 via-slate-200 to-slate-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950',
  rain:
    'from-sky-300 via-sky-100 to-slate-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950',
  thunder:
    'from-indigo-300 via-slate-200 to-slate-50 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950',
  snow:
    'from-slate-100 via-white to-slate-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950',
  mist:
    'from-slate-300 via-slate-200 to-slate-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950',
}

export function getWeatherBackground(weather) {
  const condition = weather?.weather?.[0]
  const id = condition?.id
  if (!Number.isFinite(id)) return DEFAULT_BACKGROUND

  if (id >= 200 && id < 300) return WEATHER_BACKGROUNDS.thunder
  if (id >= 300 && id < 600) return WEATHER_BACKGROUNDS.rain
  if (id >= 600 && id < 700) return WEATHER_BACKGROUNDS.snow
  if (id >= 700 && id < 800) return WEATHER_BACKGROUNDS.mist

  const isNight = isNightWeather(weather)
  if (id === 800) {
    return isNight
      ? WEATHER_BACKGROUNDS.clearNight
      : WEATHER_BACKGROUNDS.clearDay
  }
  return isNight
    ? WEATHER_BACKGROUNDS.cloudsNight
    : WEATHER_BACKGROUNDS.cloudsDay
}
