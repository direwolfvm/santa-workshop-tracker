'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type Sentinel = {
  released: boolean
  release: () => Promise<void>
  addEventListener: (type: 'release', cb: () => void) => void
}
type State = 'off' | 'on' | 'pending' | 'unsupported'

const STORAGE_KEY = 'npl:keepAwake'

function readPref(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}
function writePref(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? '1' : '0')
  } catch {
    // Private mode or blocked storage: the toggle still works for this visit.
  }
}

/**
 * A small toggle that keeps the screen from sleeping (Screen Wake Lock API).
 * The choice is remembered per device, and the lock is re-taken whenever the
 * page becomes visible again, since browsers drop it when the tab is hidden.
 */
export default function WakeLockButton() {
  const [wanted, setWanted] = useState(false)
  const [state, setState] = useState<State>('off')
  const sentinel = useRef<Sentinel | null>(null)
  const btn = useRef<HTMLButtonElement | null>(null)
  // The latest choice, readable from async callbacks.
  const wantedRef = useRef(false)
  wantedRef.current = wanted

  const acquire = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const wl = (navigator as any).wakeLock
    if (!wl) {
      setState('unsupported')
      return
    }
    if (sentinel.current && !sentinel.current.released) {
      setState('on')
      return
    }
    setState('pending')
    try {
      const s: Sentinel = await wl.request('screen')
      if (!wantedRef.current) {
        // Turned off while the request was in flight.
        await s.release().catch(() => {})
        setState('off')
        return
      }
      sentinel.current = s
      s.addEventListener('release', () => {
        if (sentinel.current === s) setState(document.visibilityState === 'visible' ? 'off' : 'pending')
      })
      setState('on')
    } catch {
      // Usually "needs a user gesture" or low battery mode; a tap retries.
      setState('off')
    }
  }, [])

  const release = useCallback(async () => {
    const s = sentinel.current
    sentinel.current = null
    setState('off')
    try {
      await s?.release()
    } catch {
      // Already released.
    }
  }, [])

  // Restore the saved choice.
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(navigator as any).wakeLock) {
      setState('unsupported')
      return
    }
    if (readPref()) setWanted(true)
  }, [])

  // Hold the lock while wanted; re-take it after the tab comes back or after
  // the first tap (some browsers refuse the request without a gesture).
  useEffect(() => {
    if (!wanted) return
    acquire()
    const onVisible = () => {
      if (document.visibilityState === 'visible') acquire()
    }
    const onTap = (e: PointerEvent) => {
      if (btn.current?.contains(e.target as Node)) return
      if (!sentinel.current || sentinel.current.released) acquire()
    }
    document.addEventListener('visibilitychange', onVisible)
    document.addEventListener('pointerdown', onTap)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      document.removeEventListener('pointerdown', onTap)
    }
  }, [wanted, acquire])

  const toggle = () => {
    const next = !wanted
    wantedRef.current = next
    setWanted(next)
    writePref(next)
    if (!next) release()
  }

  if (state === 'unsupported') return null

  const on = wanted && state === 'on'
  const label = on ? 'Screen will stay awake' : wanted ? 'Keeping screen awake…' : 'Let the screen sleep normally'

  return (
    <button
      ref={btn}
      type="button"
      onClick={toggle}
      onDoubleClick={e => e.stopPropagation()}
      aria-pressed={wanted}
      aria-label={on ? 'Keep screen awake: on' : 'Keep screen awake: off'}
      title={label}
      className={`flex items-center gap-[0.35rem] rounded-full px-[0.6rem] py-[0.15rem] font-sans text-[0.8rem] font-semibold transition ${
        on
          ? 'bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/40'
          : 'text-frost-300/45 ring-1 ring-white/10 hover:text-frost-200/80'
      }`}
    >
      <span
        className={`inline-block h-[0.5rem] w-[0.5rem] rounded-full ${
          on ? 'bg-gold-300 shadow-[0_0_0.4rem_#ffe27a]' : wanted ? 'animate-pulse bg-frost-300/60' : 'bg-frost-300/30'
        }`}
      />
      {on ? 'Awake' : 'Keep awake'}
    </button>
  )
}
