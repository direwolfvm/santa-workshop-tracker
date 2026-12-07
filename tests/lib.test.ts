import { describe, expect, it } from 'vitest'
import { makeRng } from '@/lib/random'
import { countdown, christmasTarget } from '@/lib/christmas'
import { activityForSlot, recentActivities, templateForSlot, deckFor, contextFor, currentSlot, CYCLE_SLOTS, DEPARTMENT_COLORS, FEED_INTERVAL_MS } from '@/lib/feed'
import { TEMPLATES } from '@/lib/feed-templates'
import { phaseOf } from '@/lib/feed-words'
import { routeFor, santaPosition, trailPath } from '@/lib/santa-route'
import { scheduleFor, todayView, upcomingSpecials } from '@/lib/schedule'
import { ALERT_WINDOW_MS, flightStatus, weatherAlert, workshopAlerts } from '@/lib/alerts'

describe('countdown', () => {
  it('counts to midnight on Christmas morning', () => {
    const c = countdown(new Date(2026, 11, 24, 23, 59, 30))
    expect(c).toMatchObject({ days: 0, hours: 0, minutes: 0, seconds: 30, sleeps: 1, isChristmas: false })
  })
  it('shows Christmas all day on the 25th, then rolls to next year', () => {
    expect(countdown(new Date(2026, 11, 25, 15, 0)).isChristmas).toBe(true)
    expect(christmasTarget(new Date(2026, 11, 26, 0, 0, 1)).getFullYear()).toBe(2027)
  })
  it('counts sleeps from December 1', () => {
    expect(countdown(new Date(2026, 11, 1, 12, 0)).sleeps).toBe(24)
  })
})

describe('activity feed', () => {
  it('is deterministic per slot so every display agrees', () => {
    expect(activityForSlot(123456)).toEqual(activityForSlot(123456))
  })
  it('lists newest first, one slot apart', () => {
    const items = recentActivities(new Date(2026, 11, 3, 10), 5)
    expect(items).toHaveLength(5)
    expect(items[0].at.getTime() - items[1].at.getTime()).toBe(FEED_INTERVAL_MS)
    for (const a of items) expect(a.what.length).toBeGreaterThan(5)
  })
  it('never repeats a template within a cycle or across the seam between cycles', () => {
    const start = currentSlot(new Date(2026, 11, 3, 10)) - 30
    for (let s = start; s < start + CYCLE_SLOTS * 4; s++) {
      const window = Array.from({ length: 12 }, (_, i) => templateForSlot(s + i))
      expect(new Set(window).size).toBe(window.length)
    }
    const cycle = Math.floor(start / CYCLE_SLOTS) + 1
    const deck = deckFor(cycle).slice(0, CYCLE_SLOTS)
    expect(new Set(deck).size).toBe(deck.length)
  })
  it('has lots of variety across a day', () => {
    const start = currentSlot(new Date(2026, 11, 3, 0))
    const day = Array.from({ length: 4800 }, (_, i) => activityForSlot(start + i))
    expect(new Set(day.map(a => a.what)).size).toBeGreaterThan(2500)
    expect(new Set(day.map(a => a.role)).size).toBeGreaterThan(75)
    for (const a of day) expect(DEPARTMENT_COLORS[a.department]).toBeTruthy()
  })
  it('offers seasonal entries only at the right time', () => {
    const eve = contextFor(new Date(2026, 11, 24, 12))
    const summer = contextFor(new Date(2026, 6, 4, 12))
    const roles = (ctx: typeof eve) => TEMPLATES.filter(t => !t.when || t.when(ctx)).map(t => t.make(makeRng('x'), ctx).role)
    expect(roles(eve)).toContain('Launch Controller')
    expect(roles(summer)).not.toContain('Launch Controller')
    expect(roles(summer)).not.toContain('Countdown Announcer')
    expect(roles(summer)).toContain('Thank-You Note Sorter')
  })
})

describe('after the countdown hits zero', () => {
  const BUILD_UP = /ahead of the big night|before the dress rehearsal|before liftoff|Liftoff is tonight|sleeps to go|before wrapping|before it ships/
  const sample = (from: Date, hours: number) => {
    const start = currentSlot(from)
    return Array.from({ length: (hours * 3600_000) / FEED_INTERVAL_MS }, (_, i) => activityForSlot(start + i))
  }
  it('puts each moment in the right phase', () => {
    expect(phaseOf(contextFor(new Date(2026, 11, 24, 17, 59)))).toBe('build')
    expect(phaseOf(contextFor(new Date(2026, 11, 24, 18, 0)))).toBe('flight')
    expect(phaseOf(contextFor(new Date(2026, 11, 25, 8, 59)))).toBe('flight')
    expect(phaseOf(contextFor(new Date(2026, 11, 25, 9, 0)))).toBe('christmas')
    expect(phaseOf(contextFor(new Date(2026, 11, 26, 0, 1)))).toBe('afterglow')
    expect(phaseOf(contextFor(new Date(2027, 0, 6, 12)))).toBe('afterglow')
    expect(phaseOf(contextFor(new Date(2027, 0, 8, 12)))).toBe('build')
  })
  it('tracks Santa during the flight and drops build-up chatter', () => {
    const night = sample(new Date(2026, 11, 24, 18, 0), 15)
    expect(night.some(a => a.role === 'Santa Tracker')).toBe(true)
    expect(night.filter(a => BUILD_UP.test(a.what + a.why))).toEqual([])
  })
  it('celebrates on Christmas Day and winds down afterward', () => {
    const day = sample(new Date(2026, 11, 25, 9, 0), 15)
    expect(day.some(a => a.role === 'Reindeer Rubdown Team')).toBe(true)
    expect(day.filter(a => BUILD_UP.test(a.what + a.why))).toEqual([])
    const after = sample(new Date(2026, 11, 27, 0, 0), 24)
    expect(after.some(a => a.role === 'Sleigh Mechanic')).toBe(true)
    expect(after.filter(a => BUILD_UP.test(a.what + a.why))).toEqual([])
  })
  it('keeps alerts in step with the phase', () => {
    const titles = (d: Date) => Array.from({ length: 30 }, (_, w) =>
      workshopAlerts(new Date(d.getTime() + w * ALERT_WINDOW_MS), 3).map(a => a.title)).flat()
    const night = titles(new Date(2026, 11, 24, 18))
    expect(night).toContain('Santa is airborne')
    expect(night.some(t => /sleeps to go|toy count|capacity/.test(t))).toBe(false)
    expect(titles(new Date(2026, 11, 25, 9))).not.toContain('Santa is airborne')
  })
  it('fills Christmas Day and the days after on the schedule', () => {
    expect(scheduleFor(new Date(2026, 11, 25)).length).toBeGreaterThanOrEqual(12)
    expect(todayView(new Date(2026, 11, 25, 15), 8).length).toBeGreaterThanOrEqual(4)
    expect(scheduleFor(new Date(2026, 11, 25)).some(i => i.title.includes('Reindeer breakfast'))).toBe(false)
    expect(upcomingSpecials(new Date(2026, 11, 25, 20), 6)).toHaveLength(6)
  })
})

describe('santa tracker route', () => {
  const route = routeFor(2026)
  it('visits every stop in the hour after its own local midnight, in order', () => {
    const dc = route.find(s => s.name.startsWith('Washington'))!
    // Stops sharing a time zone are spread across its hour after midnight.
    expect(dc.at - Date.UTC(2026, 11, 25, 5)).toBeGreaterThanOrEqual(0)
    expect(dc.at - Date.UTC(2026, 11, 25, 5)).toBeLessThan(3600_000)
    for (let i = 1; i < route.length; i++) expect(route[i].at).toBeGreaterThan(route[i - 1].at)
  })
  it('flies steadily west with no jumps between stops', () => {
    for (let i = 1; i < route.length; i++) {
      const step = route[i].ulon - route[i - 1].ulon
      expect(Math.abs(step)).toBeLessThan(80)
    }
  })
  it('waits at the Pole, flies, then comes home', () => {
    expect(santaPosition(new Date(Date.UTC(2026, 11, 24, 6))).status).toBe('preparing')
    const mid = santaPosition(new Date(Date.UTC(2026, 11, 25, 5)))
    expect(mid.status).toBe('flying')
    expect(mid.last?.utc).toBe(-5)
    expect(santaPosition(new Date(Date.UTC(2026, 11, 25, 12, 30))).status).toBe('homeward')
    expect(santaPosition(new Date(Date.UTC(2026, 11, 25, 15))).status).toBe('home')
    let prev = -1
    for (let h = 0; h < 36; h += 0.25) {
      const p = santaPosition(new Date(Date.UTC(2026, 11, 24, 6) + h * 3600_000)).progress
      expect(p).toBeGreaterThanOrEqual(prev)
      prev = p
    }
  })
  it('never draws the trail across the whole map', () => {
    const d = trailPath(santaPosition(new Date(Date.UTC(2026, 11, 25, 15))).trail)
    const pts = [...d.matchAll(/([ML])([\d.]+),([\d.]+)/g)].map(m => ({ op: m[1], x: +m[2] }))
    for (let i = 1; i < pts.length; i++) if (pts[i].op === 'L') expect(Math.abs(pts[i].x - pts[i - 1].x)).toBeLessThan(181)
  })
})

describe('schedule', () => {
  it('puts liftoff on Christmas Eve', () => {
    const titles = scheduleFor(new Date(2026, 11, 24)).map(i => i.title)
    expect(titles.some(t => t.includes('LIFTOFF'))).toBe(true)
  })
  it('marks the running item as now and the following as next', () => {
    const view = todayView(new Date(2026, 11, 2, 12, 10), 4)
    expect(view[0].state).toBe('now')
    expect(view[1].state).toBe('next')
  })
  it('lists upcoming specials in order', () => {
    const up = upcomingSpecials(new Date(2026, 11, 1, 9), 3)
    expect(up.map(u => u.start.getDate())).toEqual([2, 3, 4])
  })
  it('varies the daily rhythm from day to day', () => {
    const days = Array.from({ length: 14 }, (_, i) => scheduleFor(new Date(2026, 0, 5 + i)).map(x => x.title).join('|'))
    expect(new Set(days).size).toBe(14)
    const titles = new Set(days.flatMap(d => d.split('|')))
    expect(titles.size).toBeGreaterThan(50)
  })
  it('keeps weekday-only items on their day', () => {
    for (let i = 0; i < 60; i++) {
      const day = new Date(2026, 0, 1 + i)
      const titles = scheduleFor(day).map(x => x.title)
      if (titles.includes('Taco Tuesday')) expect(day.getDay()).toBe(2)
      if (titles.includes('Ugly sweater parade')) expect(day.getDay()).toBe(5)
    }
  })
})

describe('alerts', () => {
  it('grounds flights in a gale', () => {
    const w = { temperatureC: -30, windKph: 80, gustKph: 95, weatherCode: 75, visibilityM: 300, observedAt: '' }
    expect(flightStatus(w)).toBe('HOLD')
    expect(weatherAlert(w).severity).toBe('warning')
  })
  it('returns distinct rotating alerts', () => {
    const alerts = workshopAlerts(new Date(2026, 11, 5, 14), 4)
    expect(new Set(alerts.map(a => a.id)).size).toBe(4)
  })
  it('does not repeat an alert within two and a half hours and varies over a day', () => {
    const start = new Date(2026, 11, 5, 0).getTime()
    const seen = new Set<string>()
    const shown: string[][] = []
    for (let w = 0; w < 48 * 7; w++) {
      const ids = workshopAlerts(new Date(start + w * ALERT_WINDOW_MS), 3).map(a => a.id)
      expect(ids).toHaveLength(3)
      for (const id of ids) expect(shown.slice(-5).flat()).not.toContain(id)
      ids.forEach(id => seen.add(id))
      shown.push(ids)
    }
    expect(seen.size).toBeGreaterThan(55)
  })
  it('only raises seasonal alerts at the right time', () => {
    const titles = (d: Date) => Array.from({ length: 48 }, (_, w) =>
      workshopAlerts(new Date(d.getTime() + w * ALERT_WINDOW_MS), 3).map(a => a.title)).flat()
    expect(titles(new Date(2026, 6, 4)).some(t => t.includes('sleeps to go'))).toBe(false)
  })
})
