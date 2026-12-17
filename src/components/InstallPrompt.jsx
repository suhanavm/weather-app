import { useEffect, useState } from 'react'
import {
  loadInstallPromptDismissed,
  saveInstallPromptDismissed,
} from '../utils/storage'

function isStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

export default function InstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)
  const [dismissed, setDismissed] = useState(loadInstallPromptDismissed)
  const [installed, setInstalled] = useState(isStandalone)

  useEffect(() => {
    function handleBeforeInstall(event) {
      event.preventDefault()
      setPromptEvent(event)
    }
    function handleInstalled() {
      setInstalled(true)
      setPromptEvent(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  if (!promptEvent || dismissed || installed) return null

  async function handleInstall() {
    if (!promptEvent) return
    try {
      promptEvent.prompt()
      const choice = await promptEvent.userChoice
      if (choice?.outcome === 'accepted') {
        setInstalled(true)
      }
    } catch {
      // Ignore install prompt errors; the app remains usable in the browser.
    } finally {
      setPromptEvent(null)
    }
  }

  function handleDismiss() {
    setDismissed(true)
    saveInstallPromptDismissed(true)
  }

  return (
    <section
      aria-label="Install the weather app"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 dark:border-sky-800/60 dark:bg-sky-950/40"
    >
      <p className="text-sm text-sky-900 dark:text-sky-100">
        Install Weather on this device for quick access and offline use.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleInstall}
          className="rounded-xl bg-sky-700 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 dark:bg-sky-600 dark:hover:bg-sky-500 dark:focus-visible:ring-sky-900"
        >
          Install
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-xl px-2.5 py-1.5 text-sm font-medium text-sky-800 transition hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:text-sky-200 dark:hover:bg-sky-900/60"
        >
          Not now
        </button>
      </div>
    </section>
  )
}
