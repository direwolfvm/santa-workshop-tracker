'use client'

import { useEffect, useState } from 'react'
import { workshopAlerts, weatherAlert, type Alert, type PoleWeather, type Severity } from '@/lib/alerts'
import { Panel } from './Decorations'

const SEVERITY_STYLE: Record<Severity, { bar: string; chip: string; label: string }> = {
  warning: { bar: 'bg-berry-500', chip: 'bg-berry-500 text-white', label: 'Warning' },
  advisory: { bar: 'bg-gold-400', chip: 'bg-gold-400 text-coal', label: 'Advisory' },
  info: { bar: 'bg-holly-400', chip: 'bg-holly-600 text-white', label: 'Info' },
}

const CATEGORY_ICON: Record<Alert['category'], string> = {
  Weather: '\u{1F328}️',
  Disruption: '⚠️',
  Supply: '\u{1F4E6}',
  Reindeer: '\u{1F98C}',
  Facilities: '\u{1F3DA}️',
  Notice: '\u{1F4E3}',
  Sleigh: '\u{1F6F7}',
  Mail: '✉️',
  Kitchen: '\u{1F36A}',
  Security: '\u{1F6E1}️',
}

function usePoleWeather(): PoleWeather | null {
  const [weather, setWeather] = useState<PoleWeather | null>(null)
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/weather')
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled) setWeather(data)
      } catch {
        // Keep the last reading.
      }
    }
    load()
    const t = setInterval(load, 10 * 60_000)
    return () => {
      cancelled = true
      clearInterval(t)
    }
  }, [])
  return weather
}

function AlertRow({ alert }: { alert: Alert }) {
  const s = SEVERITY_STYLE[alert.severity]
  return (
    <li className="relative flex gap-[0.6rem] overflow-hidden rounded-lg bg-line/[0.06] py-[0.4rem] pl-[0.9rem] pr-[0.6rem] ring-1 ring-line/10">
      <span className={`absolute inset-y-0 left-0 w-[0.35rem] ${s.bar}`} />
      <span className="text-[1.45rem] leading-none">{CATEGORY_ICON[alert.category]}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-[0.4rem]">
          <span className={`shrink-0 rounded px-[0.4rem] text-[0.72rem] font-black uppercase tracking-wide ${s.chip}`}>{s.label}</span>
          <span className="truncate text-[0.78rem] font-bold uppercase tracking-wider text-frost-300">{alert.category}</span>
        </div>
        <div className="mt-[0.1rem] text-[1.02rem] font-bold leading-tight text-ink">{alert.title}</div>
        <div className="mt-[0.1rem] line-clamp-2 text-[0.88rem] leading-snug text-frost-200/85">{alert.detail}</div>
      </div>
    </li>
  )
}

export default function Alerts({ now }: { now: Date }) {
  const weather = usePoleWeather()
  const alerts = [...(weather ? [weatherAlert(weather)] : []), ...workshopAlerts(now, 3)]
  const warnings = alerts.filter(a => a.severity === 'warning').length

  return (
    <Panel
      title="Alerts"
      icon={'\u{1F6A8}'}
      tone="gold"
      className="flex-1"
      right={
        <span className={`rounded-full px-[0.7rem] py-[0.1rem] text-[0.9rem] font-black ${warnings ? 'bg-berry-500 text-white' : 'bg-holly-600 text-white'}`}>
          {warnings ? `${warnings} active` : 'All calm'}
        </span>
      }
    >
      <ul className="fit-list absolute inset-[0.6rem] gap-[0.5rem]">
        {alerts.map(a => (
          <AlertRow key={a.id} alert={a} />
        ))}
      </ul>
    </Panel>
  )
}
