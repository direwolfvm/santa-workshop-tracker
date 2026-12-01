'use client'

import { useEffect, useRef, useState } from 'react'
import Countdown from '@/components/Countdown'
import ActivityFeed from '@/components/ActivityFeed'
import Schedule from '@/components/Schedule'
import Alerts from '@/components/Alerts'
import { LightString, Snowfall } from '@/components/Decorations'

function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

/** Keep a wall-mounted tablet awake; the request needs a tap on some browsers. */
function useWakeLock() {
  const lock = useRef<{ release: () => Promise<void> } | null>(null)
  useEffect(() => {
    async function request() {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        lock.current = await (navigator as any).wakeLock?.request('screen')
      } catch {
        // Not supported or not allowed yet.
      }
    }
    request()
    const onVisible = () => document.visibilityState === 'visible' && request()
    document.addEventListener('visibilitychange', onVisible)
    document.addEventListener('click', request)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      document.removeEventListener('click', request)
      lock.current?.release()
    }
  }, [])
}

export default function Page() {
  const now = useNow()
  useWakeLock()

  return (
    <main
      className="relative mx-auto flex h-[100dvh] max-w-[64rem] flex-col overflow-hidden"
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
            <div className="flex min-h-0 flex-[1.25] gap-[0.9rem]">
              <Schedule now={now} />
              <Alerts now={now} />
            </div>
          </div>
          <footer className="shrink-0 pb-[0.4rem] text-center font-festive text-[1.05rem] font-bold text-frost-300/70">
            {'\u{1F384}'} Official broadcast of the North Pole Department of Merriment {'·'} Updates every few seconds {'\u{1F384}'}
          </footer>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center font-display text-[3rem] gold-text">Warming up the sleigh…</div>
      )}
    </main>
  )
}
