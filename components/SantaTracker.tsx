'use client'

import { Panel } from './Decorations'
import { WORLD_LAND_PATH } from '@/lib/world-land'
import { presentsDelivered, routeFor, santaPosition, toMap, trailPath } from '@/lib/santa-route'
import { formatMillions } from '@/lib/feed-words'
import { formatTime } from '@/lib/christmas'

// Map coordinates: x = lon + 180 (0..360), y = 90 - lat. The view is cropped
// to 80°N–50°S, where nearly everyone lives.
const VIEW_TOP = 10
const VIEW_H = 130

function untilText(ms: number): string {
  const mins = Math.max(1, Math.round(ms / 60_000))
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

/** Where to draw "you": the first stop in the viewer's own UTC offset, else their time zone's longitude. */
function homeFor(now: Date) {
  const offset = -now.getTimezoneOffset() / 60
  const stop = routeFor(now.getFullYear()).find(s => s.utc === offset)
  return stop ? { lat: stop.lat, lon: stop.lon } : { lat: 40, lon: offset * 15 }
}

export default function SantaTracker({ now }: { now: Date }) {
  const pos = santaPosition(now)
  const santa = toMap(pos.lat, pos.lon)
  const home = homeFor(now)
  const homePt = toMap(home.lat, home.lon)
  // Santa reaches the viewer's time zone at their own midnight.
  const localMidnight = new Date(now.getFullYear(), 11, 25).getTime()
  const toYou = localMidnight - now.getTime()

  let headline: string
  let sub: string
  if (pos.status === 'preparing') {
    headline = 'Getting ready at the North Pole'
    sub = `Liftoff at ${formatTime(new Date(pos.liftoff))}`
  } else if (pos.status === 'homeward') {
    headline = 'Every stop done! Heading home'
    sub = `Landing at the North Pole around ${formatTime(new Date(pos.landing))}`
  } else if (pos.status === 'home') {
    headline = 'Santa is home!'
    sub = `Touched down at ${formatTime(new Date(pos.landing))}. Merry Christmas!`
  } else if (pos.next && pos.last) {
    headline = `Leaving ${pos.last.name}`
    sub = `Next stop: ${pos.next.name}`
  } else {
    headline = 'Just lifted off from the North Pole'
    sub = pos.next ? `First stop: ${pos.next.name}` : ''
  }

  const atPole = pos.status === 'preparing' || pos.status === 'home'
  const santaX = atPole ? 180 : santa.x
  const santaY = atPole ? VIEW_TOP + 12 : santa.y

  return (
    <Panel
      title="Santa Tracker"
      icon={'\u{1F6F7}'}
      tone="red"
      className="flex-[1.25]"
      right={
        <span className="flex items-center gap-[0.4rem] rounded-full bg-berry-500 px-[0.7rem] py-[0.1rem] text-[0.9rem] font-black uppercase text-white">
          <span className="h-[0.55rem] w-[0.55rem] animate-pulse rounded-full bg-white" />
          {pos.status === 'home' ? 'Landed' : pos.status === 'preparing' ? 'Pre-flight' : 'In flight'}
        </span>
      }
    >
      <div className="absolute inset-0 flex flex-col justify-center gap-[0.4rem] p-[0.5rem]">
        <svg
          viewBox={`0 ${VIEW_TOP} 360 ${VIEW_H}`}
          className="block min-h-0 w-full flex-1 overflow-hidden rounded-lg ring-1 ring-line/15"
          // Both map edges are open Pacific, so letterboxing in ocean blue reads as more sea.
          style={{ background: 'var(--map-ocean)' }}
          role="img"
          aria-label={`Map: Santa is ${headline.toLowerCase()}`}
        >
          <rect y={VIEW_TOP} width="360" height={VIEW_H} fill="var(--map-ocean)" />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`v${i}`} x1={(i + 1) * 30} x2={(i + 1) * 30} y1={VIEW_TOP} y2={VIEW_TOP + VIEW_H} stroke="var(--map-grid)" strokeWidth="0.4" />
          ))}
          {[30, 60, 90, 120].map(y => (
            <line key={`h${y}`} x1="0" x2="360" y1={y} y2={y} stroke="var(--map-grid)" strokeWidth="0.4" />
          ))}
          <path d={WORLD_LAND_PATH} fill="var(--map-land)" stroke="var(--map-edge)" strokeWidth="0.35" strokeLinejoin="round" />

          {/* The midnight line Santa is chasing */}
          {pos.status === 'flying' && (
            <line x1={santaX} x2={santaX} y1={VIEW_TOP} y2={VIEW_TOP + VIEW_H} stroke="var(--map-trail)" strokeWidth="0.5" strokeDasharray="1.5 2" opacity="0.7" />
          )}

          <path d={trailPath(pos.trail)} fill="none" stroke="var(--map-trail)" strokeWidth="1" strokeDasharray="2.2 1.4" strokeLinecap="round" />

          {/* North Pole */}
          <text x="180" y={VIEW_TOP + 6} textAnchor="middle" fontSize="5" fontWeight="800" fill="var(--map-label)">
            ↑ North Pole ↑
          </text>

          {/* You */}
          <g>
            <circle cx={homePt.x} cy={homePt.y} r="2.2" fill="#3ddc84" stroke="#fff" strokeWidth="0.6" />
            <text x={homePt.x + 3.2} y={homePt.y + 1.6} fontSize="5" fontWeight="800" fill="var(--map-label)">
              You
            </text>
          </g>

          {/* Santa */}
          <g>
            <circle className="santa-glow" cx={santaX} cy={santaY} r="4.5" fill="#e11d2e" />
            <circle cx={santaX} cy={santaY} r="2.6" fill="#e11d2e" stroke="#fff" strokeWidth="0.7" />
            <text x={santaX} y={santaY - 4.2} textAnchor="middle" fontSize="8">
              {'\u{1F6F7}'}
            </text>
          </g>
        </svg>

        <div className="flex shrink-0 items-stretch gap-[0.5rem]">
          <div className="min-w-0 flex-[1.6] rounded-lg bg-line/[0.06] px-[0.7rem] py-[0.3rem] ring-1 ring-line/10">
            <div className="truncate text-[1.05rem] font-bold leading-tight text-ink">{headline}</div>
            <div className="truncate text-[0.88rem] text-frost-300">{sub}</div>
          </div>
          <Stat label="Presents delivered" value={formatMillions(presentsDelivered(pos.progress))} />
          <Stat
            label={toYou > 0 ? 'Reaches you in' : 'Your house'}
            value={toYou > 0 ? untilText(toYou) : 'Visited! \u{1F381}'}
          />
        </div>
      </div>
    </Panel>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-center rounded-lg bg-line/[0.06] px-[0.6rem] py-[0.3rem] text-center ring-1 ring-line/10">
      <div className="truncate text-[0.72rem] font-bold uppercase tracking-wider text-frost-300">{label}</div>
      <div className="truncate text-[1.05rem] font-black tabular-nums text-gold-300">{value}</div>
    </div>
  )
}
