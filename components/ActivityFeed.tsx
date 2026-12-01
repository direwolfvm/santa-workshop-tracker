'use client'

import { recentActivities, DEPARTMENT_COLORS, type Activity } from '@/lib/feed'
import { formatTime } from '@/lib/christmas'
import { Panel } from './Decorations'

const STATUS_STYLE: Record<Activity['status'], string> = {
  Complete: 'bg-holly-600 text-white',
  'On track': 'bg-holly-800 text-holly-50 ring-1 ring-holly-400',
  'In progress': 'bg-sky-700 text-white',
  Testing: 'bg-violet-700 text-white',
  Delayed: 'bg-amber-500 text-night-950',
  Escalated: 'bg-berry-500 text-white',
}

function Row({ a, isNew }: { a: Activity; isNew: boolean }) {
  return (
    <li
      key={a.id}
      className={`flex gap-[0.9rem] border-b border-white/10 px-[1rem] py-[0.4rem] ${isNew ? 'feed-new' : ''}`}
    >
      <div className="flex w-[4.6rem] shrink-0 flex-col items-center">
        <span className="text-[1.9rem] leading-none">{a.icon}</span>
        <span className="mt-[0.3rem] whitespace-nowrap text-[0.85rem] tabular-nums text-frost-300">{formatTime(a.at)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-[0.5rem] text-[0.92rem] leading-tight">
          <span className={`rounded px-[0.45rem] py-[0.05rem] text-[0.8rem] font-bold uppercase tracking-wide text-white ${DEPARTMENT_COLORS[a.department]}`}>
            {a.department}
          </span>
          <span className="truncate font-bold text-gold-300">{a.who}</span>
          <span className="truncate text-frost-300">&middot; {a.role}</span>
          <span className={`ml-auto shrink-0 rounded-full px-[0.6rem] py-[0.05rem] text-[0.8rem] font-bold ${STATUS_STYLE[a.status]}`}>
            {a.status}
          </span>
        </div>
        <div className="mt-[0.15rem] text-[1.15rem] font-semibold leading-tight text-white">{a.what}</div>
        <div className="mt-[0.12rem] flex gap-[0.4rem] text-[0.92rem] leading-tight text-frost-200/90">
          <span className="shrink-0">📍 {a.where}</span>
          <span className="truncate italic text-holly-400">— {a.why}</span>
        </div>
      </div>
    </li>
  )
}

export default function ActivityFeed({ now }: { now: Date }) {
  const items = recentActivities(now, 8)
  return (
    <Panel
      title="Workshop Activity"
      icon={'\u{1F6E0}️'}
      tone="red"
      className="flex-1"
      right={
        <span className="flex items-center gap-[0.45rem] rounded-full bg-berry-600 px-[0.8rem] py-[0.15rem] text-[0.95rem] font-black uppercase tracking-widest text-white shadow-[0_0_0.8rem_rgba(225,29,46,0.8)]">
          <span className="live-dot inline-block h-[0.6rem] w-[0.6rem] rounded-full bg-white" /> Live
        </span>
      }
    >
      <ul className="fit-list absolute inset-0">
        {items.map((a, i) => (
          <Row key={a.id} a={a} isNew={i === 0} />
        ))}
      </ul>
    </Panel>
  )
}
