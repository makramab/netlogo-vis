import { useState, useCallback, useEffect } from 'react'

export function useTheme() {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    const html = document.documentElement
    if (isDark) {
      html.classList.remove('light')
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
      html.classList.add('light')
    }
  }, [isDark])

  const toggleTheme = useCallback(() => setIsDark(d => !d), [])

  return { isDark, toggleTheme }
}
