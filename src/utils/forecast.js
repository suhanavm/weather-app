const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function shiftedDate(timestampSec, timezoneOffsetSec) {
  return new Date((timestampSec + timezoneOffsetSec) * 1000)
}

function dateKey(timestampSec, timezoneOffsetSec) {
  const date = shiftedDate(timestampSec, timezoneOffsetSec)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatHourLabel(timestampSec, timezoneOffsetSec = 0) {
  if (!Number.isFinite(timestampSec)) return '--'
  const date = shiftedDate(timestampSec, timezoneOffsetSec)
  const hours = date.getUTCHours()
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHour} ${period}`
}

function isValidItem(item) {
  return (
    item &&
    typeof item === 'object' &&
    Number.isFinite(item.dt) &&
    Number.isFinite(item.main?.temp)
  )
}

/**
 * Next 24 hours from the 3-hour forecast list: up to 8 entries (3h each).
 * Includes the current 3-hour slot if the API still lists it.
 */
export function buildHourlyForecast(list, timezoneOffsetSec = 0, nowMs = Date.now()) {
  if (!Array.isArray(list)) return []
  const nowSec = nowMs / 1000
  const cutoff = nowSec - 3 * 60 * 60

  return list
    .filter((item) => isValidItem(item) && item.dt >= cutoff)
    .sort((a, b) => a.dt - b.dt)
    .slice(0, 8)
    .map((item) => ({
      dt: item.dt,
      timeLabel: formatHourLabel(item.dt, timezoneOffsetSec),
      temp: item.main.temp,
      icon: item.weather?.[0]?.icon,
      description: item.weather?.[0]?.description,
      pop: Number.isFinite(item.pop) ? Math.round(item.pop * 100) : 0,
    }))
}

function itemLocalHour(item, timezoneOffsetSec) {
  return shiftedDate(item.dt, timezoneOffsetSec).getUTCHours()
}

/**
 * 5-day summary derived from the 3-hour forecast list using the city's
 * local timezone offset (seconds from UTC).
 */
export function buildDailyForecast(list, timezoneOffsetSec = 0, nowMs = Date.now()) {
  if (!Array.isArray(list)) return []

  const groups = new Map()
  for (const item of list) {
    if (!isValidItem(item)) continue
    const key = dateKey(item.dt, timezoneOffsetSec)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }

  const todayKey = dateKey(nowMs / 1000, timezoneOffsetSec)

  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, 5)
    .map(([key, items]) => {
      const temps = items.map((item) => item.main.temp)
      const pops = items
        .map((item) => item.pop)
        .filter((pop) => Number.isFinite(pop))

      // Use the forecast closest to local noon for the day's icon/text.
      const representative = items.reduce((best, item) => {
        const distance = Math.abs(itemLocalHour(item, timezoneOffsetSec) - 12)
        const bestDistance = Math.abs(
          itemLocalHour(best, timezoneOffsetSec) - 12,
        )
        return distance < bestDistance ? item : best
      }, items[0])

      const [year, month, day] = key.split('-').map(Number)
      const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]

      return {
        dateKey: key,
        label: key === todayKey ? 'Today' : weekday,
        min: Math.min(...temps),
        max: Math.max(...temps),
        pop: pops.length > 0 ? Math.round(Math.max(...pops) * 100) : 0,
        icon: representative.weather?.[0]?.icon,
        description: representative.weather?.[0]?.description,
      }
    })
}
