import { useCallback, useEffect, useState } from 'react'
import { loadUnits, saveUnits } from '../utils/storage'
import { TEMPERATURE_UNITS, WIND_UNITS } from '../utils/units'

export function useUnits() {
  const [units, setUnits] = useState(loadUnits)

  useEffect(() => {
    saveUnits(units)
  }, [units])

  const setTemperatureUnit = useCallback((temperature) => {
    if (!TEMPERATURE_UNITS.includes(temperature)) return
    setUnits((current) =>
      current.temperature === temperature ? current : { ...current, temperature },
    )
  }, [])

  const setWindUnit = useCallback((wind) => {
    if (!WIND_UNITS.includes(wind)) return
    setUnits((current) => (current.wind === wind ? current : { ...current, wind }))
  }, [])

  return { units, setTemperatureUnit, setWindUnit }
}
