import { describe, expect, it } from 'vitest'
import { makeRng } from '@/lib/random'
import { countdown, christmasTarget } from '@/lib/christmas'
import { activityForSlot, recentActivities, templateForSlot, deckFor, contextFor, currentSlot, CYCLE_SLOTS, DEPARTMENT_COLORS, FEED_INTERVAL_MS } from '@/lib/feed'
import { TEMPLATES } from '@/lib/feed-templates'
import { scheduleFor, todayView, upcomingSpecials } from '@/lib/schedule'
import { flightStatus, weatherAlert, workshopAlerts } from '@/lib/alerts'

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
    const eve = contextFor(new Date(2026, 11, 24, 20))
    const summer = contextFor(new Date(2026, 6, 4, 12))
    const roles = (ctx: typeof eve) => TEMPLATES.filter(t => !t.when || t.when(ctx)).map(t => t.make(makeRng('x'), ctx).role)
    expect(roles(eve)).toContain('Launch Controller')
    expect(roles(summer)).not.toContain('Launch Controller')
    expect(roles(summer)).not.toContain('Countdown Announcer')
    expect(roles(summer)).toContain('Thank-You Note Sorter')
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
    expect(up.map(u => u.start.getDate())).toEqual([6, 10, 13])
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
})
