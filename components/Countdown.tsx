'use client'

import { countdown, formatTime } from '@/lib/christmas'

function Tile({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="tile flex h-[5.5rem] min-w-[6.6rem] items-center justify-center px-[0.8rem]">
        <span className="font-sans text-[4rem] font-black tabular-nums leading-none text-white [text-shadow:0_0.2rem_0_#45060b,0_0_1rem_rgba(255,226,122,0.6)]">
          {value.toString().padStart(2, '0')}
        </span>
      </div>
      <span className="mt-[0.3rem] hero-shadow hero-label font-festive text-[1.4rem] font-bold uppercase tracking-wider">
        {label}
      </span>
    </div>
  )
}

function Sep() {
  return <span className="mb-[2rem] self-center text-[3.2rem] font-black text-gold-400 animate-pulse">:</span>
}

export default function Countdown({ now }: { now: Date }) {
  const c = countdown(now)
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="relative shrink-0 overflow-hidden border-b-[0.35rem] border-gold-500 shadow-[0_0.6rem_2rem_rgba(0,0,0,0.6)]">
      {/* Hero illustration */}
      <div
        className="absolute inset-0 bg-cover bg-[center_70%]"
        style={{ backgroundImage: 'url(/workshop.jpg)' }}
        aria-hidden
      />
      <div className="hero-wash absolute inset-0" aria-hidden />

      <div className="relative flex flex-col items-center px-[1.5rem] pb-[0.9rem] pt-[2.2rem]">
        <div className="flex w-full items-start justify-between text-frost-100">
          <div className="text-left">
            <div className="flex items-center gap-[0.5rem] hero-shadow text-[1.1rem] font-black uppercase tracking-[0.2em] text-holly-400">
              <span className="live-dot inline-block h-[0.75rem] w-[0.75rem] rounded-full bg-holly-400" />
              Live from 90&deg;N
            </div>
            <div className="hero-shadow text-[1.2rem] font-semibold text-frost-100">{dateLabel}</div>
          </div>
          <div className="text-right">
            <div className="hero-shadow text-[1.1rem] font-black uppercase tracking-[0.2em] text-berry-300">Workshop time</div>
            <div className="hero-shadow text-[1.6rem] font-bold tabular-nums">{formatTime(now, true)}</div>
          </div>
        </div>

        <h1 className="mt-[-0.4rem] hero-title text-center font-display text-[3.9rem] leading-[1.05]">
          North Pole Live
        </h1>
        <p className="hero-shadow font-festive text-[1.7rem] font-bold text-frost-100">
          {c.isChristmas ? '✨ Santa has made his rounds! ✨' : 'Countdown to Christmas morning'}
        </p>

        {c.isChristmas ? (
          <div className="my-[1rem] font-display text-[5.5rem] leading-none gold-text">Merry Christmas!</div>
        ) : (
          <div className="mt-[0.7rem] flex items-start gap-[0.7rem]">
            <Tile value={c.days} label={c.days === 1 ? 'Day' : 'Days'} />
            <Sep />
            <Tile value={c.hours} label="Hours" />
            <Sep />
            <Tile value={c.minutes} label="Minutes" />
            <Sep />
            <Tile value={c.seconds} label="Seconds" />
          </div>
        )}

        {!c.isChristmas && (
          <div className="mt-[0.5rem] rounded-full border-2 border-gold-400/70 bg-berry-800/80 px-[1.2rem] py-[0.2rem] text-[1.25rem] font-bold text-gold-200 shadow-[0_0_1rem_rgba(225,29,46,0.6)]">
            {c.sleeps === 1 && now.getHours() >= 18
              ? '\u{1F6F7} Santa is on his way! Off to bed! \u{1F6F7}'
              : c.sleeps === 1
                ? '\u{1F634} Just 1 more sleep! \u{1F634}'
                : `\u{1F31F} ${c.sleeps} sleeps until Christmas \u{1F31F}`}
          </div>
        )}
      </div>
    </div>
  )
}
