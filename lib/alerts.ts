import { makeRng } from './random'
import { contextFor } from './feed'
import { ALL_PHASES, fits, phaseOf, type Ctx } from './feed-words'
import { ALERT_TEMPLATES, type Alert, type AlertTemplate, type Severity } from './alert-templates'

export type { Alert, AlertCategory, Severity } from './alert-templates'

// Workshop alerts change every ALERT_WINDOW_MS. They are dealt from a deck
// shuffled once per cycle, PER_WINDOW cards per window, so nothing repeats
// within a cycle; each deck's opening cards also avoid the previous cycle's
// last few windows, so nothing repeats across the seam either.
export const ALERT_WINDOW_MS = 30 * 60_000
const WINDOWS_PER_CYCLE = 10 // 5 hours
const PER_WINDOW = 3
// Half the dealt cards, so a deck's opening and its dealt tail never overlap.
const SEAM = 5 * PER_WINDOW // 2.5 hours

const cycleCtx = (cycle: number) => contextFor(new Date(cycle * WINDOWS_PER_CYCLE * ALERT_WINDOW_MS))

function shuffledDeck(cycle: number, ctx: Ctx = cycleCtx(cycle)): AlertTemplate[] {
  const deck = ALERT_TEMPLATES.filter(t => fits(t, ctx, ALL_PHASES))
  const r = makeRng(`alert-deck:${cycle}`)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = r.int(0, i)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

function deckFor(cycle: number): AlertTemplate[] {
  const deck = shuffledDeck(cycle)
  const prev = shuffledDeck(cycle - 1)
  const dealt = WINDOWS_PER_CYCLE * PER_WINDOW
  const used = Math.min(dealt, prev.length)
  const recent = new Set(prev.slice(Math.max(0, used - SEAM), used))
  // Replacements come from past the dealt range, which leaves every deck's
  // dealt tail exactly as shuffled (so the check above sees the real tail).
  let spare = deck.length - 1
  for (let i = 0; i < Math.min(SEAM, deck.length); i++) {
    if (!recent.has(deck[i])) continue
    while (spare >= dealt && recent.has(deck[spare])) spare--
    if (spare < dealt) break
    ;[deck[i], deck[spare]] = [deck[spare], deck[i]]
    spare--
  }
  return deck
}

/** A rotating set of non-weather alerts, most serious first. */
export function workshopAlerts(now: Date, count: number): Alert[] {
  const windowIdx = Math.floor(now.getTime() / ALERT_WINDOW_MS)
  const cycle = Math.floor(windowIdx / WINDOWS_PER_CYCLE)
  const ctx = contextFor(now)
  // If the phase changed mid-cycle (liftoff, touchdown, midnight), deal from a
  // deck made for this moment instead of waiting for the next cycle.
  const deck = phaseOf(ctx) === phaseOf(cycleCtx(cycle)) ? deckFor(cycle) : shuffledDeck(cycle, ctx)
  const start = (windowIdx - cycle * WINDOWS_PER_CYCLE) * PER_WINDOW
  const picks: AlertTemplate[] = []
  for (let i = 0; picks.length < count && i < deck.length; i++) {
    const t = deck[(start + i) % deck.length]
    if (!picks.includes(t)) picks.push(t)
  }
  const out = picks.map(t => {
    const idx = ALERT_TEMPLATES.indexOf(t)
    return { ...t.make(makeRng(`alert:${windowIdx}:${idx}`), ctx), id: `alert-${idx}` }
  })
  const rank: Record<Severity, number> = { warning: 0, advisory: 1, info: 2 }
  return out.sort((x, y) => rank[x.severity] - rank[y.severity])
}

export interface PoleWeather {
  temperatureC: number
  windKph: number
  gustKph: number | null
  weatherCode: number
  visibilityM: number | null
  observedAt: string
}

const WMO_TEXT: Record<number, string> = {
  0: 'Clear skies', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
  85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
}

export function weatherText(code: number): string {
  return WMO_TEXT[code] ?? 'Arctic conditions'
}

export type FlightStatus = 'GO' | 'CAUTION' | 'HOLD'

export function flightStatus(w: PoleWeather): FlightStatus {
  const gust = w.gustKph ?? w.windKph
  const vis = w.visibilityM ?? 10_000
  if (gust >= 75 || vis < 400) return 'HOLD'
  if (gust >= 45 || vis < 2_000 || [45, 48, 75, 86].includes(w.weatherCode)) return 'CAUTION'
  return 'GO'
}

/** Turns the real North Pole observation into a themed alert. */
export function weatherAlert(w: PoleWeather): Alert {
  const status = flightStatus(w)
  const tempF = Math.round(w.temperatureC * 9 / 5 + 32)
  const windMph = Math.round(w.windKph / 1.609)
  const desc = weatherText(w.weatherCode)
  const severity: Severity = status === 'HOLD' ? 'warning' : status === 'CAUTION' ? 'advisory' : 'info'
  const advice =
    status === 'HOLD'
      ? 'Training flights grounded. Rudolph on standby.'
      : status === 'CAUTION'
        ? 'Flights allowed with Rudolph leading. Extra scarves issued.'
        : 'Flight drills cleared. Excellent sledding weather.'
  return {
    id: 'weather-live',
    severity,
    category: 'Weather',
    title: `${desc}, ${tempF}°F at the Pole — flight status ${status}`,
    detail: `Wind ${windMph} mph. ${advice}`,
  }
}
