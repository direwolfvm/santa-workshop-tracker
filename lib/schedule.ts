import { makeRng, type Rng } from './random'
import { dayKey } from './christmas'

export interface ScheduleItem {
  start: Date
  title: string
  where: string
  icon: string
  special?: boolean
}

export type ItemState = 'done' | 'now' | 'next' | 'later'

interface DailyDef {
  h: number
  m: number
  title: string
  where: string
  icon: string
  core?: boolean // always on the schedule
}

const DAILY: DailyDef[] = [
  { h: 6, m: 0, title: 'Reindeer breakfast & lichen weigh-in', where: 'Reindeer Stables', icon: '\u{1F98C}', core: true },
  { h: 7, m: 30, title: 'Morning huddle with Santa', where: 'The Great Hall', icon: '\u{1F385}', core: true },
  { h: 9, m: 0, title: 'Toy assembly Shift A begins', where: 'Assembly Halls A–D', icon: '\u{1F9F8}', core: true },
  { h: 10, m: 30, title: 'Formation flight drills', where: 'Flight Training Meadow', icon: '✈️' },
  { h: 11, m: 0, title: 'Letter sorting: overseas batch', where: 'Letter Sorting Office', icon: '✉️' },
  { h: 12, m: 0, title: 'Cocoa & cookie break', where: 'Cocoa Commissary', icon: '☕', core: true },
  { h: 13, m: 30, title: 'Toy quality squeak-test', where: 'QC Lab 2', icon: '\u{1F50D}' },
  { h: 14, m: 0, title: 'Wrapping Wing ribbon delivery', where: 'Ribbon Mill', icon: '\u{1F380}' },
  { h: 15, m: 0, title: 'Naughty-or-Nice list check (twice)', where: 'List Data Center', icon: '\u{1F4DC}', core: true },
  { h: 16, m: 30, title: 'Snowball recess', where: 'Snowball Courtyard', icon: '❄️' },
  { h: 17, m: 0, title: 'Sleigh systems check', where: 'Sleigh Hangar 1', icon: '\u{1F6F7}' },
  { h: 18, m: 0, title: 'Carol rehearsal', where: 'Carol Practice Room', icon: '\u{1F3B6}' },
  { h: 19, m: 0, title: 'Family dinner with Mrs. Claus', where: 'The Great Hall', icon: '\u{1F357}', core: true },
  { h: 20, m: 0, title: 'Night shift wrapping begins', where: 'Wrapping Wing', icon: '\u{1F381}', core: true },
  { h: 22, m: 0, title: 'Aurora watch & lights dim', where: 'Workshop Watchtower', icon: '\u{1F30C}' },
]

interface SpecialDef {
  month: number // 0-based
  day: number
  h: number
  m: number
  title: string
  where: string
  icon: string
}

const SPECIALS: SpecialDef[] = [
  { month: 10, day: 27, h: 9, m: 0, title: 'Toy production enters overdrive', where: 'All Workshops', icon: '⚙️' },
  { month: 11, day: 6, h: 8, m: 30, title: 'St. Nicholas Day boot-filling drill', where: 'Boot Room', icon: '\u{1F462}' },
  { month: 11, day: 10, h: 14, m: 0, title: 'New reindeer harness fitting', where: 'Reindeer Stables', icon: '\u{1F98C}' },
  { month: 11, day: 13, h: 7, m: 0, title: 'St. Lucia candle procession', where: 'The Great Hall', icon: '\u{1F56F}️' },
  { month: 11, day: 15, h: 23, m: 59, title: 'Wish-list letter deadline', where: 'Letter Sorting Office', icon: '\u{1F4EC}' },
  { month: 11, day: 18, h: 19, m: 0, title: 'Sleigh full dress rehearsal', where: 'Runway 25-North', icon: '\u{1F6F7}' },
  { month: 11, day: 20, h: 12, m: 0, title: 'Final toy count & warehouse seal', where: 'Present Warehouse 7', icon: '\u{1F4E6}' },
  { month: 11, day: 21, h: 21, m: 0, title: 'Solstice night training flight', where: 'Flight Training Meadow', icon: '\u{1F319}' },
  { month: 11, day: 22, h: 15, m: 0, title: 'Nice List locked (no more edits!)', where: 'List Data Center', icon: '\u{1F512}' },
  { month: 11, day: 23, h: 9, m: 0, title: 'Magic bag loading begins', where: 'Sleigh Hangar 1', icon: '\u{1F392}' },
  { month: 11, day: 24, h: 6, m: 0, title: 'Sleigh pre-flight inspection', where: 'Sleigh Hangar 1', icon: '\u{1F527}' },
  { month: 11, day: 24, h: 12, m: 0, title: 'Santa’s final route briefing', where: 'Dispatch Control', icon: '\u{1F5FA}️' },
  { month: 11, day: 24, h: 16, m: 30, title: 'Reindeer harnessing', where: 'Runway 25-North', icon: '\u{1F98C}' },
  { month: 11, day: 24, h: 18, m: 0, title: 'LIFTOFF from the North Pole', where: 'Runway 25-North', icon: '\u{1F680}' },
  { month: 11, day: 24, h: 23, m: 30, title: 'Estimated arrival in your neighborhood', where: 'Your rooftop', icon: '\u{1F3E1}' },
  { month: 11, day: 25, h: 0, m: 0, title: 'MERRY CHRISTMAS!', where: 'Everywhere', icon: '\u{1F384}' },
  { month: 11, day: 25, h: 9, m: 0, title: 'Santa touches down at the Workshop', where: 'Runway 25-North', icon: '\u{1F6EC}' },
  { month: 11, day: 26, h: 10, m: 0, title: 'Workshop-wide nap day', where: 'Every bunk', icon: '\u{1F634}' },
  { month: 11, day: 31, h: 23, m: 59, title: 'New Year’s Eve aurora party', where: 'Workshop Watchtower', icon: '\u{1F386}' },
  { month: 0, day: 15, h: 9, m: 0, title: 'Next year’s toy design kickoff', where: 'Design Studio', icon: '✏️' },
]

function at(base: Date, h: number, m: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m)
}

function specialsOn(day: Date): ScheduleItem[] {
  return SPECIALS.filter(s => s.month === day.getMonth() && s.day === day.getDate()).map(s => ({
    start: at(day, s.h, s.m),
    title: s.title,
    where: s.where,
    icon: s.icon,
    special: true,
  }))
}

function adventItem(day: Date): ScheduleItem[] {
  if (day.getMonth() !== 11 || day.getDate() > 24) return []
  return [{
    start: at(day, 8, 0),
    title: `Advent calendar door #${day.getDate()} opening`,
    where: 'The Great Hall',
    icon: '\u{1F6AA}',
    special: true,
  }]
}

function dailyFor(day: Date, r: Rng): ScheduleItem[] {
  const month = day.getMonth()
  const date = day.getDate()
  // Christmas Eve, Christmas Day and the day after have their own rhythm.
  if (month === 11 && date >= 24 && date <= 26) {
    return DAILY.filter(d => d.h === 6 || d.h === 12).map(d => ({
      start: at(day, d.h, d.m), title: d.title, where: d.where, icon: d.icon,
    }))
  }
  return DAILY.filter(d => d.core || r.chance(0.55)).map(d => ({
    start: at(day, d.h, d.m), title: d.title, where: d.where, icon: d.icon,
  }))
}

export function scheduleFor(day: Date): ScheduleItem[] {
  const r = makeRng(`schedule:${dayKey(day)}`)
  const specials = [...adventItem(day), ...specialsOn(day)]
  const specialTimes = new Set(specials.map(s => s.start.getTime()))
  const items = [...dailyFor(day, r).filter(d => !specialTimes.has(d.start.getTime())), ...specials]
  return items.sort((a, b) => a.start.getTime() - b.start.getTime())
}

/** Items still worth showing today: the one in progress plus what comes next. */
export function todayView(now: Date, max: number): { item: ScheduleItem; state: ItemState }[] {
  const items = scheduleFor(now)
  let currentIdx = -1
  for (let i = 0; i < items.length; i++) if (items[i].start <= now) currentIdx = i
  const startIdx = Math.max(0, currentIdx)
  const slice = items.slice(startIdx, startIdx + max)
  return slice.map((item, i) => {
    const idx = startIdx + i
    let state: ItemState = 'later'
    if (idx < currentIdx) state = 'done'
    else if (idx === currentIdx) state = 'now'
    else if (idx === currentIdx + 1) state = 'next'
    return { item, state }
  })
}

/** Major dated events after today, nearest first. */
export function upcomingSpecials(now: Date, max: number): ScheduleItem[] {
  const out: ScheduleItem[] = []
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  for (let i = 0; i < 400 && out.length < max; i++) {
    const day = new Date(startOfTomorrow.getFullYear(), startOfTomorrow.getMonth(), startOfTomorrow.getDate() + i)
    out.push(...specialsOn(day))
  }
  return out.slice(0, max)
}
