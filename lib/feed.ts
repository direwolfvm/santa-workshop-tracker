import { makeRng } from './random'
import { daysUntilChristmas } from './christmas'
import { santaPosition } from './santa-route'
import { fits, phaseOf, type Activity, type Ctx, type Department, type Template } from './feed-words'
import { TEMPLATES } from './feed-templates'

export type { Activity, Department } from './feed-words'

// A new activity is "reported" every FEED_INTERVAL_MS. Each slot's content is
// derived from the slot number alone, so every screen shows the same feed.
export const FEED_INTERVAL_MS = 18_000

// Templates are dealt from a shuffled deck, one per slot, so none repeats
// within a cycle (CYCLE_SLOTS × 18 s = 18 minutes). Each cycle's deck holds
// only the templates that fit its moment (time of day, days to Christmas).
export const CYCLE_SLOTS = 60
// The first few cards of a cycle avoid the last few of the previous one.
const SEAM = 12

export function contextFor(at: Date): Ctx {
  const daysLeft = daysUntilChristmas(at)
  const ctx: Ctx = { daysLeft, hour: at.getHours(), weekday: at.getDay() }
  if (daysLeft <= 1) ctx.flight = santaPosition(at).progress
  return ctx
}

const cycleCtx = (cycle: number) => contextFor(new Date(cycle * CYCLE_SLOTS * FEED_INTERVAL_MS))

function shuffledDeck(cycle: number, ctx: Ctx = cycleCtx(cycle)): Template[] {
  const deck = TEMPLATES.filter(t => fits(t, ctx))
  const r = makeRng(`deck:${cycle}`)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = r.int(0, i)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

/** The deck for a cycle, with its opening cards kept clear of the previous cycle's ending. */
export function deckFor(cycle: number): Template[] {
  const deck = shuffledDeck(cycle)
  const prev = shuffledDeck(cycle - 1)
  const used = Math.min(CYCLE_SLOTS, prev.length)
  const recent = new Set(prev.slice(Math.max(0, used - SEAM), used))
  // Swap any clash in the opening cards with a card from later in the deck.
  let spare = deck.length - 1
  for (let i = 0; i < Math.min(SEAM, deck.length); i++) {
    if (!recent.has(deck[i])) continue
    while (spare >= SEAM && recent.has(deck[spare])) spare--
    if (spare < SEAM) break
    ;[deck[i], deck[spare]] = [deck[spare], deck[i]]
    spare--
  }
  return deck
}

export function templateForSlot(slot: number): Template {
  const cycle = Math.floor(slot / CYCLE_SLOTS)
  const pos = slot - cycle * CYCLE_SLOTS
  // If the phase changed mid-cycle (liftoff, touchdown, midnight), switch to a
  // deck made for this moment right away.
  const ctx = contextFor(new Date(slot * FEED_INTERVAL_MS))
  const deck = phaseOf(ctx) === phaseOf(cycleCtx(cycle)) ? deckFor(cycle) : shuffledDeck(cycle, ctx)
  return deck[pos % deck.length]
}

export function activityForSlot(slot: number): Activity {
  const at = new Date(slot * FEED_INTERVAL_MS)
  const r = makeRng(`feed:${slot}`)
  return { id: slot, at, ...templateForSlot(slot).make(r, contextFor(at)) }
}

export function currentSlot(now: Date): number {
  return Math.floor(now.getTime() / FEED_INTERVAL_MS)
}

/** Most recent activities, newest first. */
export function recentActivities(now: Date, count: number): Activity[] {
  const slot = currentSlot(now)
  const out: Activity[] = []
  for (let i = 0; i < count; i++) out.push(activityForSlot(slot - i))
  return out
}

export const DEPARTMENT_COLORS: Record<Department, string> = {
  Toys: 'bg-berry-500',
  Reindeer: 'bg-amber-700',
  Sleigh: 'bg-berry-600',
  Wrapping: 'bg-fuchsia-600',
  Mail: 'bg-sky-600',
  Lists: 'bg-gold-500',
  Kitchen: 'bg-orange-600',
  Logistics: 'bg-holly-600',
  Morale: 'bg-violet-600',
  Security: 'bg-slate-600',
  'R&D': 'bg-cyan-700',
  Facilities: 'bg-teal-700',
  Comms: 'bg-pink-600',
}
