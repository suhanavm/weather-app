import { useCallback, useEffect, useState } from 'react'
import { loadTheme, saveTheme } from '../utils/storage'

const THEMES = ['system', 'light', 'dark']

function getSystemDark() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useTheme() {
  const [theme, setThemeState] = useState(loadTheme)
  const [systemDark, setSystemDark] = useState(getSystemDark)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event) => setSystemDark(event.matches)
    setSystemDark(mediaQuery.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const resolvedTheme =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
  }, [resolvedTheme])

  const setTheme = useCallback((nextTheme) => {
    if (!THEMES.includes(nextTheme)) return
    setThemeState(nextTheme)
    saveTheme(nextTheme)
  }, [])

  return { theme, setTheme, resolvedTheme }
}
