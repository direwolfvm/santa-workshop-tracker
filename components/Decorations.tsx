'use client'

import { useEffect, useState } from 'react'

const BULB_COLORS = ['#ff3b3b', '#ffd23f', '#3ddc84', '#3fa9ff', '#ff7ad9', '#ffffff']

export function LightString({ count = 26 }: { count?: number }) {
  return (
    <div className="relative z-40 h-[2.2rem] w-full shrink-0" aria-hidden>
      {/* The wire */}
      <svg className="absolute inset-x-0 top-0 h-[1.4rem] w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path
          d={Array.from({ length: count }, (_, i) => {
            const x0 = (i / count) * 100
            const x1 = ((i + 1) / count) * 100
            return `${i === 0 ? 'M0,1' : ''} Q${(x0 + x1) / 2},9 ${x1},1`
          }).join(' ')}
          fill="none"
          stroke="#1f3b22"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute inset-x-0 top-[0.55rem] flex justify-around">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="bulb"
            style={{ color: BULB_COLORS[i % BULB_COLORS.length], animationDelay: `${(i * 0.37) % 1.6}s` }}
          />
        ))}
      </div>
    </div>
  )
}

interface Flake {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  glyph: string
}

export function Snowfall({ count = 60 }: { count?: number }) {
  const [flakes, setFlakes] = useState<Flake[]>([])
  useEffect(() => {
    setFlakes(
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: 0.5 + Math.random() * 1.3,
        duration: 9 + Math.random() * 14,
        delay: -Math.random() * 20,
        drift: (Math.random() - 0.5) * 12,
        opacity: 0.35 + Math.random() * 0.6,
        glyph: Math.random() < 0.3 ? '❅' : Math.random() < 0.5 ? '❆' : '•',
      })),
    )
  }, [count])
  return (
    <div aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={{
            left: `${f.left}vw`,
            fontSize: `${f.size}rem`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ['--drift' as string]: `${f.drift}vw`,
          }}
        >
          {f.glyph}
        </span>
      ))}
    </div>
  )
}

export function Panel({
  title,
  icon,
  tone = 'red',
  right,
  className = '',
  children,
}: {
  title: string
  icon: string
  tone?: 'red' | 'green' | 'gold'
  right?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const toneClass = tone === 'green' ? 'green' : tone === 'gold' ? 'gold' : ''
  return (
    <section className={`candy-frame ${toneClass} min-h-0 ${className}`}>
      <div className="candy-inner flex flex-col">
        <header className="flex items-center justify-between gap-3 border-b-2 border-gold-500/40 bg-gradient-to-r from-berry-900/70 via-night-800/40 to-holly-900/70 px-[1.1rem] py-[0.6rem]">
          <h2 className="flex items-center gap-[0.6rem]">
            <span className="sway inline-block text-[1.9rem] leading-none">{icon}</span>
            <span className="panel-title">{title}</span>
          </h2>
          {right}
        </header>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </section>
  )
}
