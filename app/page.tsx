'use client'

import { useEffect, useState } from 'react'
import Countdown from '@/components/Countdown'
import ActivityFeed from '@/components/ActivityFeed'
import Schedule from '@/components/Schedule'
import Alerts from '@/components/Alerts'
import { LightString, Snowfall } from '@/components/Decorations'
import WakeLockButton from '@/components/WakeLockButton'
import ThemeToggle from '@/components/ThemeToggle'
import SantaTracker from '@/components/SantaTracker'
import { contextFor } from '@/lib/feed'
import { phaseOf } from '@/lib/feed-words'

/**
 * The current time, ticking every second. For previews, ?at=2026-12-24T22:00
 * starts the board's clock at that local time instead (and it keeps ticking).
 */
function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    let offset = 0
    const at = new URLSearchParams(window.location.search).get('at')
    const start = at ? new Date(at).getTime() : NaN
    if (!Number.isNaN(start)) offset = start - Date.now()
    const tick = () => setNow(new Date(Date.now() + offset))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function Page() {
  const now = useNow()

  return (
    <main
      className="relative mx-auto flex h-[100vh] max-w-[64rem] flex-col overflow-hidden"
      onDoubleClick={() => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {})
        else document.exitFullscreen?.()
      }}
    >
      <Snowfall />
      <div className="absolute inset-x-0 top-0 z-40">
        <LightString />
      </div>
      {now ? (
        <>
          <Countdown now={now} />
          <div className="flex min-h-0 flex-1 flex-col gap-[0.9rem] p-[0.9rem]">
            <ActivityFeed now={now} />
            {/* During the flight the tracker takes the schedule and alerts' place. */}
            {phaseOf(contextFor(now)) === 'flight' ? (
              <SantaTracker now={now} />
            ) : (
              <div className="flex min-h-0 flex-[1.25] gap-[0.9rem]">
                <Schedule now={now} />
                <Alerts now={now} />
              </div>
            )}
          </div>
          <footer className="relative flex shrink-0 items-center justify-center px-[0.9rem] pb-[0.4rem]">
            <span className="absolute left-[0.9rem] top-1/2 -translate-y-[60%]">
              <ThemeToggle />
            </span>
            <span className="font-festive text-[1.05rem] font-bold text-frost-300/70">
              {'\u{1F384}'} North Pole Department of Merriment {'·'} Updates every few seconds {'\u{1F384}'}
            </span>
            <span className="absolute right-[0.9rem] top-1/2 -translate-y-[60%]">
              <WakeLockButton />
            </span>
          </footer>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center font-display text-[3rem] gold-text">Warming up the sleigh…</div>
      )}
    </main>
  )
}
