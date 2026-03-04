import { useState, useCallback, useEffect, useSyncExternalStore } from 'react'

function getIsDark() {
  if (typeof document === 'undefined') return true
  return document.documentElement.classList.contains('dark')
}

function subscribe(cb: () => void) {
  window.addEventListener('theme-change', cb)
  return () => window.removeEventListener('theme-change', cb)
}

/** Full read-write theme hook (use in one place — the Sidebar) */
export function useTheme() {
  const [isDark, setIsDark] = useState(getIsDark)

  useEffect(() => {
    const html = document.documentElement
    if (isDark) {
      html.classList.remove('light')
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
      html.classList.add('light')
    }
    window.dispatchEvent(new Event('theme-change'))
  }, [isDark])

  const toggleTheme = useCallback(() => setIsDark(d => !d), [])

  return { isDark, toggleTheme }
}

/** Read-only hook that stays in sync when theme changes (use anywhere) */
export function useIsDark(): boolean {
  return useSyncExternalStore(subscribe, getIsDark, () => true)
}
