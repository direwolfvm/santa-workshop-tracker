'use client'

import { todayView, upcomingSpecials, type ItemState } from '@/lib/schedule'
import { formatTime } from '@/lib/christmas'
import { Panel } from './Decorations'

const STATE_BADGE: Record<ItemState, { label: string; cls: string } | null> = {
  done: null,
  now: { label: 'Now', cls: 'bg-berry-500 text-white shadow-[0_0_0.7rem_rgba(225,29,46,0.9)] animate-pulse' },
  next: { label: 'Next', cls: 'bg-gold-400 text-night-950' },
  later: null,
}

function relativeDay(target: Date, now: Date): string {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const b = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime()
  const days = Math.round((b - a) / 86_400_000)
  if (days === 1) return 'Tomorrow'
  return `in ${days} days`
}

export default function Schedule({ now }: { now: Date }) {
  const today = todayView(now, 8)
  const upcoming = upcomingSpecials(now, 6)

  return (
    <Panel title="Schedule" icon={'\u{1F4C5}'} tone="green" className="flex-[1.12]">
      <div className="absolute inset-0 flex flex-col overflow-hidden">
        <h3 className="shrink-0 bg-holly-800/60 px-[1rem] py-[0.25rem] text-[0.95rem] font-black uppercase tracking-[0.2em] text-holly-400">
          Today
        </h3>
        <ul className="fit-list min-h-0 flex-[1.3] px-[0.6rem] pt-[0.2rem]">
          {today.map(({ item, state }) => {
            const badge = STATE_BADGE[state]
            return (
              <li
                key={item.start.getTime() + item.title}
                className={`flex items-center gap-[0.6rem] rounded-lg px-[0.45rem] py-[0.3rem] ${
                  state === 'now' ? 'bg-berry-900/70 ring-2 ring-berry-400' : ''
                } ${item.special ? 'text-gold-200' : ''}`}
              >
                <span className="w-[4.9rem] shrink-0 whitespace-nowrap text-right text-[0.98rem] font-bold tabular-nums text-frost-300">
                  {formatTime(item.start)}
                </span>
                <span className="text-[1.4rem] leading-none">{item.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className={`line-clamp-2 text-[1.02rem] font-semibold leading-tight ${item.special ? 'text-gold-300' : 'text-white'}`}>
                    {item.title}
                  </span>
                  <span className="block truncate text-[0.88rem] text-frost-300/80">{item.where}</span>
                </span>
                {badge && (
                  <span className={`shrink-0 rounded-full px-[0.55rem] py-[0.05rem] text-[0.78rem] font-black uppercase ${badge.cls}`}>
                    {badge.label}
                  </span>
                )}
              </li>
            )
          })}
        </ul>

        <h3 className="shrink-0 bg-gold-700/40 px-[1rem] py-[0.25rem] text-[0.95rem] font-black uppercase tracking-[0.2em] text-gold-300">
          Coming up
        </h3>
        <ul className="fit-list min-h-0 flex-1 px-[0.6rem] pt-[0.2rem]">
          {upcoming.map(item => (
            <li key={item.start.getTime() + item.title} className="flex items-center gap-[0.6rem] px-[0.45rem] py-[0.3rem]">
              <span className="w-[4.9rem] shrink-0 text-right">
                <span className="block text-[0.95rem] font-black uppercase leading-tight text-gold-300">
                  {item.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <span className="block text-[0.78rem] leading-tight text-frost-300">{relativeDay(item.start, now)}</span>
              </span>
              <span className="text-[1.4rem] leading-none">{item.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[1.02rem] font-semibold leading-tight text-white">{item.title}</span>
                <span className="block truncate text-[0.88rem] text-frost-300/80">
                  {formatTime(item.start)} &middot; {item.where}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
