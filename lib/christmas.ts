// Date helpers. Everything uses the viewer's local time zone, so "midnight
// Christmas morning" is midnight where the display hangs.

export function christmasTarget(now: Date): Date {
  const year = now.getFullYear()
  const thisYear = new Date(year, 11, 25, 0, 0, 0, 0)
  // On Christmas Day itself we stay on this year's target (countdown reads 0).
  const endOfChristmas = new Date(year, 11, 26, 0, 0, 0, 0)
  if (now < endOfChristmas) return thisYear
  return new Date(year + 1, 11, 25, 0, 0, 0, 0)
}

export interface CountdownParts {
  totalMs: number
  days: number
  hours: number
  minutes: number
  seconds: number
  isChristmas: boolean
  sleeps: number
}

export function countdown(now: Date): CountdownParts {
  const target = christmasTarget(now)
  const totalMs = Math.max(0, target.getTime() - now.getTime())
  const totalSec = Math.floor(totalMs / 1000)
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const sleeps = Math.max(
    0,
    Math.round((target.getTime() - startOfToday.getTime()) / 86_400_000),
  )
  return {
    totalMs,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    isChristmas: totalMs === 0,
    sleeps,
  }
}

/** Days until Christmas morning, counted in calendar days (Dec 24 → 1). */
export function daysUntilChristmas(now: Date): number {
  return countdown(now).sleeps
}

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

export function formatTime(d: Date, withSeconds = false): string {
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
  })
}
