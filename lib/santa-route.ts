// Santa's route on the big night. He chases midnight west around the world:
// each stop is visited at local midnight (Dec 25, 00:00 in that city's
// December UTC offset), so he reaches every viewer's time zone right at their
// own midnight. Liftoff is an hour before the first stop; he is home two
// hours after the last.

export interface Stop {
  name: string
  lat: number
  lon: number
  /** UTC offset in hours, as observed in late December. */
  utc: number
}

const STOPS: Stop[] = [
  { name: 'Kiritimati, Kiribati', lat: 1.9, lon: -157.4, utc: 14 },
  { name: 'Apia, Samoa', lat: -13.8, lon: -171.8, utc: 13 },
  { name: 'Nukuʻalofa, Tonga', lat: -21.1, lon: -175.2, utc: 13 },
  { name: 'Auckland, New Zealand', lat: -36.8, lon: 174.8, utc: 13 },
  { name: 'Wellington, New Zealand', lat: -41.3, lon: 174.8, utc: 13 },
  { name: 'Suva, Fiji', lat: -18.1, lon: 178.4, utc: 12 },
  { name: 'Nouméa, New Caledonia', lat: -22.3, lon: 166.5, utc: 11 },
  { name: 'Sydney, Australia', lat: -33.9, lon: 151.2, utc: 11 },
  { name: 'Melbourne, Australia', lat: -37.8, lon: 145.0, utc: 11 },
  { name: 'Brisbane, Australia', lat: -27.5, lon: 153.0, utc: 10 },
  { name: 'Port Moresby, Papua New Guinea', lat: -9.4, lon: 147.2, utc: 10 },
  { name: 'Vladivostok, Russia', lat: 43.1, lon: 131.9, utc: 10 },
  { name: 'Tokyo, Japan', lat: 35.7, lon: 139.7, utc: 9 },
  { name: 'Seoul, South Korea', lat: 37.6, lon: 127.0, utc: 9 },
  { name: 'Manila, Philippines', lat: 14.6, lon: 121.0, utc: 8 },
  { name: 'Beijing, China', lat: 39.9, lon: 116.4, utc: 8 },
  { name: 'Perth, Australia', lat: -31.95, lon: 115.9, utc: 8 },
  { name: 'Singapore', lat: 1.35, lon: 103.8, utc: 8 },
  { name: 'Jakarta, Indonesia', lat: -6.2, lon: 106.8, utc: 7 },
  { name: 'Bangkok, Thailand', lat: 13.75, lon: 100.5, utc: 7 },
  { name: 'Dhaka, Bangladesh', lat: 23.8, lon: 90.4, utc: 6 },
  { name: 'New Delhi, India', lat: 28.6, lon: 77.2, utc: 5.5 },
  { name: 'Mumbai, India', lat: 19.1, lon: 72.9, utc: 5.5 },
  { name: 'Karachi, Pakistan', lat: 24.9, lon: 67.0, utc: 5 },
  { name: 'Dubai, UAE', lat: 25.2, lon: 55.3, utc: 4 },
  { name: 'Riyadh, Saudi Arabia', lat: 24.7, lon: 46.7, utc: 3 },
  { name: 'Moscow, Russia', lat: 55.8, lon: 37.6, utc: 3 },
  { name: 'Nairobi, Kenya', lat: -1.3, lon: 36.8, utc: 3 },
  { name: 'Cairo, Egypt', lat: 30.0, lon: 31.2, utc: 2 },
  { name: 'Johannesburg, South Africa', lat: -26.2, lon: 28.0, utc: 2 },
  { name: 'Athens, Greece', lat: 38.0, lon: 23.7, utc: 2 },
  { name: 'Berlin, Germany', lat: 52.5, lon: 13.4, utc: 1 },
  { name: 'Rome, Italy', lat: 41.9, lon: 12.5, utc: 1 },
  { name: 'Oslo, Norway', lat: 59.9, lon: 10.75, utc: 1 },
  { name: 'Lagos, Nigeria', lat: 6.5, lon: 3.4, utc: 1 },
  { name: 'Paris, France', lat: 48.9, lon: 2.35, utc: 1 },
  { name: 'London, England', lat: 51.5, lon: -0.1, utc: 0 },
  { name: 'Accra, Ghana', lat: 5.6, lon: -0.2, utc: 0 },
  { name: 'Dublin, Ireland', lat: 53.35, lon: -6.3, utc: 0 },
  { name: 'Reykjavík, Iceland', lat: 64.1, lon: -21.9, utc: 0 },
  { name: 'the Azores, Portugal', lat: 37.7, lon: -25.7, utc: -1 },
  { name: 'Rio de Janeiro, Brazil', lat: -22.9, lon: -43.2, utc: -3 },
  { name: 'Buenos Aires, Argentina', lat: -34.6, lon: -58.4, utc: -3 },
  { name: 'Santiago, Chile', lat: -33.45, lon: -70.7, utc: -3 },
  { name: 'St. John’s, Newfoundland', lat: 47.6, lon: -52.7, utc: -3.5 },
  { name: 'Halifax, Canada', lat: 44.65, lon: -63.6, utc: -4 },
  { name: 'San Juan, Puerto Rico', lat: 18.5, lon: -66.1, utc: -4 },
  { name: 'Caracas, Venezuela', lat: 10.5, lon: -66.9, utc: -4 },
  { name: 'New York, USA', lat: 40.7, lon: -74.0, utc: -5 },
  { name: 'Washington, D.C., USA', lat: 38.9, lon: -77.0, utc: -5 },
  { name: 'Toronto, Canada', lat: 43.65, lon: -79.4, utc: -5 },
  { name: 'Bogotá, Colombia', lat: 4.7, lon: -74.1, utc: -5 },
  { name: 'Lima, Peru', lat: -12.0, lon: -77.0, utc: -5 },
  { name: 'Chicago, USA', lat: 41.9, lon: -87.6, utc: -6 },
  { name: 'Mexico City, Mexico', lat: 19.4, lon: -99.1, utc: -6 },
  { name: 'Denver, USA', lat: 39.7, lon: -105.0, utc: -7 },
  { name: 'Phoenix, USA', lat: 33.45, lon: -112.1, utc: -7 },
  { name: 'Los Angeles, USA', lat: 34.05, lon: -118.2, utc: -8 },
  { name: 'Vancouver, Canada', lat: 49.3, lon: -123.1, utc: -8 },
  { name: 'Anchorage, Alaska', lat: 61.2, lon: -149.9, utc: -9 },
  { name: 'Honolulu, Hawaii', lat: 21.3, lon: -157.9, utc: -10 },
  { name: 'Papeete, Tahiti', lat: -17.5, lon: -149.6, utc: -10 },
  { name: 'Pago Pago, American Samoa', lat: -14.3, lon: -170.7, utc: -11 },
  { name: 'Alofi, Niue', lat: -19.05, lon: -169.9, utc: -11 },
]

/** The North Pole, drawn at the top middle of the map. */
export const POLE = { lat: 88, lon: 0 }

const HOUR = 3_600_000
const LIFTOFF_LEAD_MS = 1 * HOUR
const HOMEWARD_MS = 2 * HOUR

interface TimedStop extends Stop {
  at: number
  /** Longitude unwrapped so the route runs steadily west with no jumps. */
  ulon: number
}

const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** The night's stops with their arrival times, in order. Christmas of `year`. */
export function routeFor(year: number): TimedStop[] {
  const midnightUtc = (utc: number) => Date.UTC(year, 11, 25) - utc * HOUR
  // Group by offset and spread each group's stops across the time until the
  // next group's midnight. Groups alternate north-to-south and south-to-north,
  // so the path snakes down and up the map instead of zigzagging.
  const offsets = [...new Set(STOPS.map(s => s.utc))].sort((a, b) => b - a)
  const out: TimedStop[] = []
  offsets.forEach((utc, gi) => {
    const group = STOPS.filter(s => s.utc === utc).sort((a, b) => (gi % 2 ? a.lat - b.lat : b.lat - a.lat))
    const start = midnightUtc(utc)
    const next = gi + 1 < offsets.length ? midnightUtc(offsets[gi + 1]) : start + HOUR
    group.forEach((s, k) => out.push({ ...s, at: start + ((next - start) * k) / group.length, ulon: s.lon }))
  })
  // Unwrap longitudes so each step west is a small negative change.
  for (let i = 1; i < out.length; i++) {
    let u = out[i].lon
    while (u - out[i - 1].ulon > 180) u -= 360
    while (u - out[i - 1].ulon < -180) u += 360
    out[i].ulon = u
  }
  return out
}

export type FlightStatus = 'preparing' | 'flying' | 'homeward' | 'home'

export interface SantaPosition {
  status: FlightStatus
  lat: number
  lon: number
  /** 0 before liftoff, 1 once home. */
  progress: number
  /** The stop he is at or most recently left, and the next one. */
  last: TimedStop | null
  next: TimedStop | null
  liftoff: number
  landing: number
  /** Points already flown, in unwrapped longitude, for drawing the trail. */
  trail: { lat: number; ulon: number }[]
}

function christmasYear(now: Date): number {
  // The night of Dec 24–25 belongs to that year's Christmas; early January
  // still refers to the Christmas just gone.
  return now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear()
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function santaPosition(now: Date): SantaPosition {
  const route = routeFor(christmasYear(now))
  const first = route[0]
  const lastStop = route[route.length - 1]
  const liftoff = first.at - LIFTOFF_LEAD_MS
  const landing = lastStop.at + HOMEWARD_MS
  const t = now.getTime()
  const progress = Math.min(1, Math.max(0, (t - liftoff) / (landing - liftoff)))
  const base = { progress, liftoff, landing }
  // On this map the North Pole is the whole top edge, so liftoff and the
  // flight home are drawn straight up from the first and last stops.
  const poleOut = { lat: POLE.lat, ulon: first.ulon }
  const poleIn = { lat: POLE.lat, ulon: lastStop.ulon }

  if (t < liftoff) {
    return { ...base, status: 'preparing', lat: POLE.lat, lon: POLE.lon, last: null, next: first, trail: [] }
  }
  if (t >= landing) {
    const trail = [poleOut, ...route.map(s => ({ lat: s.lat, ulon: s.ulon })), poleIn]
    return { ...base, status: 'home', lat: POLE.lat, lon: POLE.lon, last: lastStop, next: null, trail }
  }
  if (t < first.at) {
    const f = (t - liftoff) / LIFTOFF_LEAD_MS
    const lat = lerp(poleOut.lat, first.lat, f)
    const ulon = lerp(poleOut.ulon, first.ulon, f)
    return { ...base, status: 'flying', lat, lon: wrapLon(ulon), last: null, next: first, trail: [poleOut, { lat, ulon }] }
  }
  if (t >= lastStop.at) {
    const f = (t - lastStop.at) / HOMEWARD_MS
    const lat = lerp(lastStop.lat, poleIn.lat, f)
    const ulon = lerp(lastStop.ulon, poleIn.ulon, f)
    const trail = [poleOut, ...route.map(s => ({ lat: s.lat, ulon: s.ulon })), { lat, ulon }]
    return { ...base, status: 'homeward', lat, lon: wrapLon(ulon), last: lastStop, next: null, trail }
  }
  let i = 0
  while (route[i + 1].at <= t) i++
  const a = route[i]
  const b = route[i + 1]
  const f = (t - a.at) / (b.at - a.at)
  const lat = lerp(a.lat, b.lat, f)
  const ulon = lerp(a.ulon, b.ulon, f)
  const trail = [poleOut, ...route.slice(0, i + 1).map(s => ({ lat: s.lat, ulon: s.ulon })), { lat, ulon }]
  return { ...base, status: 'flying', lat, lon: wrapLon(ulon), last: a, next: b, trail }
}

/** Map coordinates in the world map's viewBox (0 0 360 180). */
export function toMap(lat: number, lon: number): { x: number; y: number } {
  return { x: wrapLon(lon) + 180, y: 90 - lat }
}

/**
 * The trail as SVG path data, split wherever it crosses the map's left or
 * right edge so it never streaks across the whole map.
 */
export function trailPath(trail: { lat: number; ulon: number }[]): string {
  let d = ''
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i]
    const x = wrapLon(p.ulon) + 180
    const y = 90 - p.lat
    if (i === 0) {
      d += `M${x.toFixed(1)},${y.toFixed(1)}`
      continue
    }
    const prev = trail[i - 1]
    const px = wrapLon(prev.ulon) + 180
    // Same segment on the unwrapped line; if it wrapped, draw to the edge and
    // continue from the opposite edge.
    const dx = p.ulon - prev.ulon
    if (Math.abs(px + dx - x) > 1) {
      const edge = dx < 0 ? 0 : 360
      const f = (edge - px) / dx
      const ey = 90 - lerp(prev.lat, p.lat, f)
      d += `L${edge},${ey.toFixed(1)}M${360 - edge},${ey.toFixed(1)}`
    }
    d += `L${x.toFixed(1)},${y.toFixed(1)}`
  }
  return d
}

/** Presents delivered so far tonight, in millions. */
export function presentsDelivered(progress: number): number {
  return Math.round(Math.min(1, Math.max(0, (progress - 0.035) / 0.93)) * 2_200)
}
