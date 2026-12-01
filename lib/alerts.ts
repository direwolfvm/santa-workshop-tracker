import { makeRng } from './random'

export type Severity = 'info' | 'advisory' | 'warning'

export interface Alert {
  id: string
  severity: Severity
  category: 'Weather' | 'Disruption' | 'Supply' | 'Reindeer' | 'Facilities' | 'Notice'
  title: string
  detail: string
}

const ALERT_WINDOW_MS = 45 * 60_000

const POOL: Omit<Alert, 'id'>[] = [
  { severity: 'warning', category: 'Disruption', title: 'Conveyor 3 jammed by a runaway slinky', detail: 'Toys rerouted through Conveyor 5. Expect 10-minute delays in Assembly Hall C.' },
  { severity: 'advisory', category: 'Supply', title: 'Glitter reserves at 18%', detail: 'Wrapping Wing asked to use glitter "tastefully" until the next shipment from the Glitter Mine.' },
  { severity: 'advisory', category: 'Reindeer', title: 'Comet has the hiccups', detail: 'Cleared for ground duty only. Vet elf prescribes peppermint tea and a nap.' },
  { severity: 'info', category: 'Facilities', title: 'Cocoa machine #2 back in service', detail: 'Marshmallow dispenser repaired. Whipped cream remains self-serve.' },
  { severity: 'warning', category: 'Supply', title: 'Scotch tape shortage on Mezzanine', detail: 'Bow-Tying team switching to ribbon-only wraps. Tape delivery ETA 40 minutes.' },
  { severity: 'advisory', category: 'Disruption', title: 'Elevator to the Toy Vault on a coffee break', detail: 'Use the candy-cane spiral stairs. Hold the railing; it is sticky.' },
  { severity: 'info', category: 'Notice', title: 'Ugly sweater day is Friday', detail: 'Bonus points for working lights. No live animals on sweaters, Pip.' },
  { severity: 'warning', category: 'Disruption', title: 'Mailroom flooded with letters', detail: 'Inbound volume 340% of normal. Volunteers needed in Mailroom 3 after lunch.' },
  { severity: 'advisory', category: 'Facilities', title: 'Gingerbread Yard: icing spill', detail: 'Royal icing on Walkway 2. Do not lick the walkway.' },
  { severity: 'info', category: 'Reindeer', title: 'Rudolph nose check: all green (well, red)', detail: 'Nose output nominal. Backup headlight on standby.' },
  { severity: 'advisory', category: 'Supply', title: 'Wrapping paper: snowman pattern sold out', detail: 'Substitute penguin pattern approved by Mrs. Claus.' },
  { severity: 'warning', category: 'Facilities', title: 'Power flicker in Robotics Bay 4', detail: 'Elf electricians on site. Robot dinosaurs temporarily in nap mode.' },
  { severity: 'info', category: 'Notice', title: 'Lost & found: one jingle bell', detail: 'Found near the Hoof Spa. Claim at the Main Gate desk.' },
  { severity: 'advisory', category: 'Reindeer', title: 'Blitzen and Donner arguing again', detail: 'Re-seated on opposite sides of the harness line. Mediation scheduled after dinner.' },
  { severity: 'info', category: 'Notice', title: 'Penguin delegation visiting', detail: 'Guests from the South Pole touring the Workshop. Please do not ask about the long commute.' },
  { severity: 'warning', category: 'Disruption', title: 'Sleigh Hangar door frozen shut', detail: 'Hair-dryer brigade deployed. Sleigh systems check may run 15 minutes late.' },
  { severity: 'advisory', category: 'Supply', title: 'Candy cane inventory running low', detail: 'Peppermint Forge moving to double shifts. Stripe quality may vary.' },
  { severity: 'info', category: 'Facilities', title: 'Fireplace in Great Hall restocked', detail: 'Toasty. Stocking-drying racks available on the left.' },
]

/** A rotating set of non-weather alerts; changes every 45 minutes. */
export function workshopAlerts(now: Date, count: number): Alert[] {
  const windowIdx = Math.floor(now.getTime() / ALERT_WINDOW_MS)
  const r = makeRng(`alerts:${windowIdx}`)
  const pool = POOL.map((a, i) => ({ a, i }))
  const out: Alert[] = []
  while (out.length < count && pool.length) {
    const k = r.int(0, pool.length - 1)
    const [{ a, i }] = pool.splice(k, 1)
    out.push({ ...a, id: `pool-${i}` })
  }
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
