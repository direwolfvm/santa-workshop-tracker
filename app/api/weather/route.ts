import type { PoleWeather } from '@/lib/alerts'

// Live conditions at the geographic North Pole from Open-Meteo (free, no key).
// Cached for 10 minutes so a wall of displays makes one upstream call.
export const dynamic = 'force-dynamic'

const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=90&longitude=0' +
  '&current=temperature_2m,wind_speed_10m,wind_gusts_10m,weather_code,visibility&timezone=UTC'

export async function GET() {
  try {
    const res = await fetch(URL, { next: { revalidate: 600 } })
    if (!res.ok) throw new Error(`upstream ${res.status}`)
    const data = await res.json()
    const c = data.current ?? {}
    const weather: PoleWeather = {
      temperatureC: Number(c.temperature_2m),
      windKph: Number(c.wind_speed_10m),
      gustKph: c.wind_gusts_10m == null ? null : Number(c.wind_gusts_10m),
      weatherCode: Number(c.weather_code),
      visibilityM: c.visibility == null ? null : Number(c.visibility),
      observedAt: String(c.time ?? ''),
    }
    if (!Number.isFinite(weather.temperatureC)) throw new Error('bad payload')
    return Response.json(weather)
  } catch {
    return Response.json({ error: 'weather unavailable' }, { status: 502 })
  }
}
