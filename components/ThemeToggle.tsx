'use client'

import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'

export const THEME_KEY = 'npl:theme'
const DEFAULT_THEME: Theme = 'light'
const THEME_COLORS: Record<Theme, string> = { dark: '#0a1128', light: '#eaf2fb' }

/**
 * Runs before first paint (inlined in <head>) so a saved dark theme never
 * flashes the default. Light is the default; the browser's color-scheme
 * preference is deliberately not consulted.
 */
export const themeBootScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');document.documentElement.dataset.theme=t==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})()`

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

/** A small toggle between the night (dark) and snow day (light) themes. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    const current: Theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : DEFAULT_THEME
    applyTheme(current)
    setTheme(current)
  }, [])

  if (!theme) return null

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Blocked storage: the change still applies for this visit.
    }
  }

  const isLight = theme === 'light'
  return (
    <button
      type="button"
      onClick={toggle}
      onDoubleClick={e => e.stopPropagation()}
      aria-label={isLight ? 'Theme: light. Switch to dark' : 'Theme: dark. Switch to light'}
      title={isLight ? 'Switch to the night theme' : 'Switch to the snow day theme'}
      className="flex items-center gap-[0.35rem] rounded-full px-[0.6rem] py-[0.15rem] font-sans text-[0.8rem] font-semibold text-frost-300/45 ring-1 ring-line/10 transition hover:text-frost-200/80"
    >
      <span className="text-[0.8rem] leading-none opacity-80" aria-hidden>
        {isLight ? '☀️' : '\u{1F319}'}
      </span>
      {isLight ? 'Light' : 'Dark'}
    </button>
  )
}
