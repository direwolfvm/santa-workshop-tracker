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

// ---------- Daily rhythm ----------
// Each slot is a time of day with several things that can happen then. Every
// day picks one option per slot (seeded by the date), so no two days match.
// Core slots always run; the rest run on about half of days.

interface DayCtx {
  weekday: number // 0 = Sunday
  month: number // 0-based
  date: number
}

interface Option {
  title: string
  where: string
  icon: string
  when?: (d: DayCtx) => boolean
}

interface Slot {
  h: number
  m: number
  core?: boolean
  options: Option[]
}

const isWeekend = (d: DayCtx) => d.weekday === 0 || d.weekday === 6
const isWeekday = (d: DayCtx) => !isWeekend(d)
const on = (...days: number[]) => (d: DayCtx) => days.includes(d.weekday)
/** Mid-November to Christmas Eve: all hands on deck. */
const peak = (d: DayCtx) => (d.month === 10 && d.date >= 15) || (d.month === 11 && d.date <= 23)
const quiet = (d: DayCtx) => !peak(d)

const SLOTS: Slot[] = [
  { h: 6, m: 0, core: true, options: [
    { title: 'Reindeer breakfast & lichen weigh-in', where: 'Reindeer Stables', icon: '🦌' },
    { title: 'Reindeer breakfast & hoof inspection', where: 'The Hoof Spa', icon: '🦌' },
    { title: 'Morning oats and stable sweep', where: 'Reindeer Stables', icon: '🌾' },
    { title: 'Lichen delivery from the tundra farms', where: 'Lichen Pantry', icon: '🚚' },
  ] },
  { h: 6, m: 45, options: [
    { title: 'Elf stretch & jingle-jacks', where: 'The Great Hall', icon: '🤸' },
    { title: 'Furnace stoke-up', where: 'The Boiler Room', icon: '🔥' },
    { title: 'Polar plunge club', where: 'The Ice Rink', icon: '🥶', when: isWeekend },
    { title: 'Runway snow-plow sweep', where: 'Runway 25-North', icon: '🚜' },
  ] },
  { h: 7, m: 30, core: true, options: [
    { title: 'Morning huddle with Santa', where: 'The Great Hall', icon: '🎅' },
    { title: 'Daily toy-target briefing', where: 'Dispatch Control', icon: '📊' },
    { title: 'Cinnamon rolls & pep talk with Mrs. Claus', where: 'Mrs. Claus’s Kitchen', icon: '🥐' },
    { title: 'Weekly kickoff with Santa', where: 'The Great Hall', icon: '🎅', when: on(1) },
    { title: 'Weekend crew roll call', where: 'The Great Hall', icon: '📋', when: isWeekend },
  ] },
  { h: 8, m: 30, options: [
    { title: 'Sleigh bell polishing', where: 'The Bell Tuning Loft', icon: '🔔' },
    { title: 'Paint Shop color mixing', where: 'The Paint Shop', icon: '🎨' },
    { title: 'Antler grooming appointments', where: 'The Antler Salon', icon: '💈' },
    { title: 'Boot Room tidy-up', where: 'Boot Room', icon: '👢' },
  ] },
  { h: 9, m: 0, core: true, options: [
    { title: 'Toy assembly Shift A begins', where: 'Assembly Halls A–D', icon: '🧸', when: isWeekday },
    { title: 'Toy assembly: all halls running', where: 'Assembly Halls A–D', icon: '⚙️', when: d => isWeekday(d) && peak(d) },
    { title: 'Half-day assembly shift', where: 'Assembly Hall B', icon: '🧸', when: on(6) },
    { title: 'Volunteer toy shift (cocoa provided)', where: 'Assembly Hall C', icon: '🧸', when: on(0) },
    { title: 'Next year’s toy design sprint', where: 'Design Studio', icon: '✏️', when: quiet },
  ] },
  { h: 10, m: 0, options: [
    { title: 'Wish-list data entry sprint', where: 'Wish-List Archive', icon: '⌨️' },
    { title: 'Ribbon Mill spool change', where: 'Ribbon Mill', icon: '🎀' },
    { title: 'Puzzle piece count (all of them)', where: 'Puzzle Cutting Room', icon: '🧩' },
    { title: 'Magic dust lab demo', where: 'Magic Dust Lab', icon: '✨' },
  ] },
  { h: 10, m: 30, options: [
    { title: 'Formation flight drills', where: 'Flight Training Meadow', icon: '✈️' },
    { title: 'Rudolph nose calibration', where: 'Runway 25-North', icon: '🔴' },
    { title: 'Trainee reindeer takeoff practice', where: 'Flight Training Meadow', icon: '🦌' },
    { title: 'Chimney descent drills', where: 'Training Chimney 3', icon: '🏠' },
    { title: 'Rooftop landing practice', where: 'Workshop Roof', icon: '🛬' },
  ] },
  { h: 11, m: 0, options: [
    { title: 'Letter sorting: overseas batch', where: 'Letter Sorting Office', icon: '✉️' },
    { title: 'Letter sorting: domestic batch', where: 'Mailroom 3', icon: '✉️' },
    { title: 'Email-to-Santa inbox triage', where: 'Server Room', icon: '📧' },
    { title: 'Crayon-letter decoding hour', where: 'Wish-List Archive', icon: '🖍️' },
  ] },
  { h: 12, m: 0, core: true, options: [
    { title: 'Cocoa & cookie break', where: 'Cocoa Commissary', icon: '☕' },
    { title: 'Soup & sandwich lunch', where: 'The Great Hall', icon: '🥪' },
    { title: 'Mrs. Claus’s famous chili', where: 'Mrs. Claus’s Kitchen', icon: '🌶️' },
    { title: 'Pancake brunch', where: 'The Great Hall', icon: '🥞', when: isWeekend },
  ] },
  { h: 13, m: 0, options: [
    { title: 'Toy safety refresher', where: 'Training Room 1', icon: '🦺' },
    { title: 'Gingerbread construction session', where: 'Gingerbread Construction Yard', icon: '🏚️' },
    { title: 'Wrapping paper restock', where: 'Paper Roll Storage', icon: '📜' },
    { title: 'Nap pods open (15 minutes, strictly)', where: 'Elf Break Room', icon: '😴' },
  ] },
  { h: 13, m: 30, options: [
    { title: 'Toy quality squeak-test', where: 'QC Lab 2', icon: '🔍' },
    { title: 'Rubber ball bounce test', where: 'QC Lab 2', icon: '🏀' },
    { title: 'Plush hug-test', where: 'Plush Stuffing Floor', icon: '🤗' },
    { title: 'Kite wind-tunnel trials', where: 'Wind Tunnel 3', icon: '🪁' },
  ] },
  { h: 14, m: 0, options: [
    { title: 'Wrapping Wing ribbon delivery', where: 'Ribbon Mill', icon: '🎀' },
    { title: 'Bow-tying masterclass', where: 'Bow-Tying Mezzanine', icon: '🎀' },
    { title: 'Gift-tag calligraphy session', where: 'Tag & Label Desk', icon: '✒️' },
    { title: 'Box-folding relay race', where: 'The Wrapping Wing', icon: '📦' },
  ] },
  { h: 15, m: 0, core: true, options: [
    { title: 'Naughty-or-Nice list check (twice)', where: 'List Data Center', icon: '📜', when: peak },
    { title: 'Nice List spot audit', where: 'List Verification Room', icon: '📜', when: peak },
    { title: 'Kindness report review', where: 'The Checking-It-Twice Office', icon: '💌' },
    { title: 'Thank-you note reading with Santa', where: 'Santa’s Study', icon: '💌', when: quiet },
    { title: 'Toy idea brainstorm', where: 'The Innovation Igloo', icon: '💡', when: quiet },
    { title: 'List cross-check with the Mailroom', where: 'List Data Center', icon: '🔁', when: peak },
  ] },
  { h: 15, m: 30, options: [
    { title: 'Ugly sweater parade', where: 'The Great Hall', icon: '🧶', when: on(5) },
    { title: 'Elf choir sectionals', where: 'Carol Practice Room', icon: '🎵', when: on(3) },
    { title: 'Story time with Santa', where: 'Santa’s Study', icon: '📖' },
    { title: 'Snow sculpture hour', where: 'The Snowball Courtyard', icon: '⛄' },
  ] },
  { h: 16, m: 30, options: [
    { title: 'Snowball recess', where: 'Snowball Courtyard', icon: '❄️' },
    { title: 'Skating break', where: 'The Ice Rink', icon: '⛸️' },
    { title: 'Sledding hill relay', where: 'Peppermint Hill', icon: '🛷' },
    { title: 'Snow-angel contest', where: 'The Snowball Courtyard', icon: '👼' },
  ] },
  { h: 17, m: 0, options: [
    { title: 'Sleigh systems check', where: 'Sleigh Hangar 1', icon: '🛷' },
    { title: 'Sleigh runner waxing', where: 'Runner Polishing Bay', icon: '🧴' },
    { title: 'Navigation chart update', where: 'Navigation Deck', icon: '🗺️' },
    { title: 'Magic dust top-up', where: 'Sleigh Hangar 1', icon: '✨' },
  ] },
  { h: 18, m: 0, options: [
    { title: 'Carol rehearsal', where: 'Carol Practice Room', icon: '🎶' },
    { title: 'Handbell choir practice', where: 'The Bell Tuning Loft', icon: '🔔' },
    { title: 'Elf orchestra tune-up', where: 'The Great Hall', icon: '🎻' },
    { title: 'Cookie decorating', where: 'Cookie Test Kitchen', icon: '🍪' },
  ] },
  { h: 19, m: 0, core: true, options: [
    { title: 'Family dinner with Mrs. Claus', where: 'The Great Hall', icon: '🍗' },
    { title: 'Roast & figgy pudding night', where: 'The Great Hall', icon: '🍮' },
    { title: 'Soup supper by the fire', where: 'The Great Hall', icon: '🍲' },
    { title: 'Taco Tuesday', where: 'The Great Hall', icon: '🌮', when: on(2) },
    { title: 'Pizza Friday', where: 'The Great Hall', icon: '🍕', when: on(5) },
  ] },
  { h: 20, m: 0, core: true, options: [
    { title: 'Night shift wrapping begins', where: 'Wrapping Wing', icon: '🎁', when: peak },
    { title: 'Night shift toy painting', where: 'The Paint Shop', icon: '🖌️', when: peak },
    { title: 'Night shift letter reading', where: 'Letter Sorting Office', icon: '✉️', when: peak },
    { title: 'Evening off: board-game night', where: 'Elf Break Room', icon: '🎲', when: quiet },
    { title: 'Evening skate under the aurora', where: 'The Ice Rink', icon: '⛸️', when: quiet },
    { title: 'Workshop book club', where: 'The Great Hall', icon: '📚', when: quiet },
  ] },
  { h: 21, m: 0, options: [
    { title: 'Movie night', where: 'The Great Hall', icon: '🎬', when: isWeekend },
    { title: 'Fireside story hour', where: 'The Great Hall', icon: '🔥' },
    { title: 'Sock-darning circle', where: 'Elf Break Room', icon: '🧦' },
    { title: 'Bedtime cocoa run', where: 'Cocoa Commissary', icon: '☕' },
  ] },
  { h: 22, m: 0, options: [
    { title: 'Aurora watch & lights dim', where: 'Workshop Watchtower', icon: '🌌' },
    { title: 'Stargazing with the navigators', where: 'Navigation Deck', icon: '🔭' },
    { title: 'Lantern patrol', where: 'Candy Cane Fence Line', icon: '🏮' },
    { title: 'Quiet hours begin', where: 'The Elf Dormitories', icon: '🤫' },
  ] },
  { h: 23, m: 0, options: [
    { title: 'Midnight-oil toy finishing', where: 'Assembly Hall C', icon: '🕯️', when: peak },
    { title: 'Overnight warehouse count', where: 'Present Warehouse 7', icon: '📦', when: peak },
  ] },
]

// ---------- Dated events ----------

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
  // The run-up
  { month: 10, day: 1, h: 9, m: 0, title: 'Production plan signed off', where: 'Dispatch Control', icon: '🖋️' },
  { month: 10, day: 15, h: 10, m: 0, title: 'Letter season officially opens', where: 'Letter Sorting Office', icon: '📬' },
  { month: 10, day: 27, h: 9, m: 0, title: 'Toy production enters overdrive', where: 'All Workshops', icon: '⚙️' },
  { month: 10, day: 30, h: 16, m: 0, title: 'Workshop lights switch-on', where: 'The Great Hall', icon: '💡' },
  // December
  { month: 11, day: 1, h: 10, m: 0, title: 'Advent kickoff parade', where: 'Main Street, North Pole', icon: '🎺' },
  { month: 11, day: 2, h: 14, m: 0, title: 'Gingerbread village groundbreaking', where: 'Gingerbread Construction Yard', icon: '🏚️' },
  { month: 11, day: 3, h: 11, m: 0, title: 'Toy safety inspectors visit', where: 'Quality Control Lab 2', icon: '🦺' },
  { month: 11, day: 4, h: 15, m: 0, title: 'Reindeer flight school graduation', where: 'Flight Training Meadow', icon: '🎓' },
  { month: 11, day: 5, h: 19, m: 0, title: 'Stocking-hanging workshop', where: 'The Great Hall', icon: '🧦' },
  { month: 11, day: 6, h: 8, m: 30, title: 'St. Nicholas Day boot-filling drill', where: 'Boot Room', icon: '👢' },
  { month: 11, day: 7, h: 13, m: 0, title: 'Wrapping speed championships', where: 'The Wrapping Wing', icon: '🏆' },
  { month: 11, day: 8, h: 14, m: 0, title: 'Great North Pole cookie bake-off', where: 'Cookie Test Kitchen', icon: '🍪' },
  { month: 11, day: 9, h: 10, m: 0, title: 'Mail sack weigh-in', where: 'Mailroom 3', icon: '⚖️' },
  { month: 11, day: 10, h: 14, m: 0, title: 'New reindeer harness fitting', where: 'Reindeer Stables', icon: '🦌' },
  { month: 11, day: 11, h: 19, m: 0, title: 'Elf talent show', where: 'The Great Hall', icon: '🎤' },
  { month: 11, day: 12, h: 16, m: 0, title: 'Sleigh bell tuning ceremony', where: 'The Bell Tuning Loft', icon: '🔔' },
  { month: 11, day: 13, h: 7, m: 0, title: 'St. Lucia candle procession', where: 'The Great Hall', icon: '🕯️' },
  { month: 11, day: 14, h: 13, m: 0, title: 'Snow sculpture contest', where: 'The Snowball Courtyard', icon: '⛄' },
  { month: 11, day: 15, h: 23, m: 59, title: 'Wish-list letter deadline', where: 'Letter Sorting Office', icon: '📬' },
  { month: 11, day: 16, h: 10, m: 0, title: 'Magic dust delivery from the aurora mines', where: 'Magic Dust Lab', icon: '✨' },
  { month: 11, day: 17, h: 15, m: 0, title: 'Gingerbread village judging', where: 'Gingerbread Construction Yard', icon: '🏅' },
  { month: 11, day: 18, h: 19, m: 0, title: 'Sleigh full dress rehearsal', where: 'Runway 25-North', icon: '🛷' },
  { month: 11, day: 19, h: 18, m: 0, title: 'Ugly sweater gala', where: 'The Great Hall', icon: '🧶' },
  { month: 11, day: 20, h: 12, m: 0, title: 'Final toy count & warehouse seal', where: 'Present Warehouse 7', icon: '📦' },
  { month: 11, day: 21, h: 21, m: 0, title: 'Solstice night training flight', where: 'Flight Training Meadow', icon: '🌙' },
  { month: 11, day: 22, h: 15, m: 0, title: 'Nice List locked (no more edits!)', where: 'List Data Center', icon: '🔒' },
  { month: 11, day: 23, h: 9, m: 0, title: 'Magic bag loading begins', where: 'Sleigh Hangar 1', icon: '🎒' },
  { month: 11, day: 23, h: 20, m: 0, title: 'Reindeer early bedtime', where: 'Reindeer Stables', icon: '😴' },
  { month: 11, day: 24, h: 6, m: 0, title: 'Sleigh pre-flight inspection', where: 'Sleigh Hangar 1', icon: '🔧' },
  { month: 11, day: 24, h: 12, m: 0, title: 'Santa’s final route briefing', where: 'Dispatch Control', icon: '🗺️' },
  { month: 11, day: 24, h: 16, m: 30, title: 'Reindeer harnessing', where: 'Runway 25-North', icon: '🦌' },
  { month: 11, day: 24, h: 18, m: 0, title: 'LIFTOFF from the North Pole', where: 'Runway 25-North', icon: '🚀' },
  { month: 11, day: 24, h: 19, m: 0, title: 'Tracker watch party with cocoa', where: 'The Great Hall', icon: '📺' },
  { month: 11, day: 24, h: 21, m: 0, title: 'Lights out for kids everywhere', where: 'Your bedroom', icon: '🛏️' },
  { month: 11, day: 24, h: 23, m: 30, title: 'Estimated arrival in your neighborhood', where: 'Your rooftop', icon: '🏡' },
  // Christmas Day (no regular routine: see dailyFor)
  { month: 11, day: 25, h: 0, m: 0, title: 'MERRY CHRISTMAS!', where: 'Everywhere', icon: '🎄' },
  { month: 11, day: 25, h: 3, m: 0, title: 'Halfway point: Santa crosses the Atlantic', where: 'Somewhere over the ocean', icon: '🌊' },
  { month: 11, day: 25, h: 6, m: 0, title: 'Last chimneys of the night', where: 'Pacific islands', icon: '🏝️' },
  { month: 11, day: 25, h: 7, m: 0, title: 'Presents! Time to wake up', where: 'Under your tree', icon: '🎁' },
  { month: 11, day: 25, h: 9, m: 0, title: 'Santa touches down at the Workshop', where: 'Runway 25-North', icon: '🛬' },
  { month: 11, day: 25, h: 10, m: 0, title: 'Reindeer rubdowns & carrot feast', where: 'Reindeer Stables', icon: '🥕' },
  { month: 11, day: 25, h: 11, m: 0, title: 'Elf gift exchange', where: 'The Great Hall', icon: '🎁' },
  { month: 11, day: 25, h: 12, m: 0, title: 'Santa’s nap (do not disturb)', where: 'Santa’s Study', icon: '😴' },
  { month: 11, day: 25, h: 14, m: 0, title: 'Christmas feast', where: 'The Great Hall', icon: '🍗' },
  { month: 11, day: 25, h: 16, m: 0, title: 'Reindeer games tournament', where: 'The Snowball Courtyard', icon: '🏆' },
  { month: 11, day: 25, h: 18, m: 0, title: 'Christmas carol sing-along', where: 'The Great Hall', icon: '🎶' },
  { month: 11, day: 25, h: 20, m: 0, title: 'Fireside tales from tonight’s flight', where: 'The Great Hall', icon: '🔥' },
  { month: 11, day: 25, h: 22, m: 0, title: 'Lights out: everyone sleeps in tomorrow', where: 'The Elf Dormitories', icon: '🌙' },
  // The afterglow
  { month: 11, day: 26, h: 10, m: 0, title: 'Workshop-wide nap day', where: 'Every bunk', icon: '😴' },
  { month: 11, day: 26, h: 14, m: 0, title: 'Sleigh post-flight inspection', where: 'Sleigh Hangar 1', icon: '🔧' },
  { month: 11, day: 26, h: 16, m: 0, title: 'Cocoa & movie marathon', where: 'The Great Hall', icon: '🎬' },
  { month: 11, day: 26, h: 19, m: 0, title: 'Leftovers buffet', where: 'The Great Hall', icon: '🥧' },
  { month: 11, day: 27, h: 10, m: 0, title: 'Reindeer vacation begins', where: 'The Hoof Spa', icon: '🏖️' },
  { month: 11, day: 28, h: 11, m: 0, title: 'Thank-you note marathon begins', where: 'Mailroom 3', icon: '💌' },
  { month: 11, day: 29, h: 10, m: 0, title: 'Flight debrief with Santa', where: 'Dispatch Control', icon: '🗺️' },
  { month: 11, day: 30, h: 9, m: 0, title: 'Toy repair desk opens', where: 'Assembly Hall B', icon: '🛠️' },
  { month: 11, day: 31, h: 23, m: 59, title: 'New Year’s Eve aurora party', where: 'Workshop Watchtower', icon: '🎆' },
  // The rest of the year
  { month: 0, day: 1, h: 10, m: 0, title: 'New Year pancake breakfast', where: 'The Great Hall', icon: '🥞' },
  { month: 0, day: 2, h: 13, m: 0, title: 'New Year sledding race', where: 'Peppermint Hill', icon: '🛷' },
  { month: 0, day: 4, h: 10, m: 0, title: 'Nice List reset (everyone starts fresh)', where: 'List Data Center', icon: '📜' },
  { month: 0, day: 6, h: 16, m: 0, title: 'Twelfth Night cake & decorations down', where: 'The Great Hall', icon: '🎂' },
  { month: 0, day: 15, h: 9, m: 0, title: 'Next year’s toy design kickoff', where: 'Design Studio', icon: '✏️' },
  { month: 1, day: 14, h: 12, m: 0, title: 'Reindeer valentines exchange', where: 'Reindeer Stables', icon: '💝' },
  { month: 2, day: 20, h: 12, m: 0, title: 'Equinox: first sunrise of the year at the Pole', where: 'Workshop Watchtower', icon: '🌅' },
  { month: 3, day: 22, h: 10, m: 0, title: 'Earth Day recycled-wrapping drive', where: 'The Wrapping Wing', icon: '♻️' },
  { month: 4, day: 15, h: 9, m: 0, title: 'Prototype toy show-and-tell', where: 'The Innovation Igloo', icon: '🤖' },
  { month: 5, day: 21, h: 12, m: 0, title: 'Midsummer: the sun is at its highest', where: 'The Snowball Courtyard', icon: '☀️' },
  { month: 6, day: 25, h: 18, m: 0, title: 'Christmas in July party', where: 'The Great Hall', icon: '🎄' },
  { month: 7, day: 10, h: 9, m: 0, title: 'Reindeer summer camp ends', where: 'Flight Training Meadow', icon: '🏕️' },
  { month: 8, day: 23, h: 18, m: 0, title: 'Equinox: last sunset until spring', where: 'Workshop Watchtower', icon: '🌇' },
  { month: 9, day: 1, h: 9, m: 0, title: 'Toy materials ordering closes', where: 'Present Warehouse 7', icon: '📋' },
  { month: 9, day: 31, h: 18, m: 0, title: 'Halloween costume parade', where: 'Main Street, North Pole', icon: '🎃' },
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
    icon: '🚪',
    special: true,
  }]
}

function dailyFor(day: Date, r: Rng): ScheduleItem[] {
  const ctx: DayCtx = { weekday: day.getDay(), month: day.getMonth(), date: day.getDate() }
  // Christmas Eve and the day after keep only breakfast and lunch; Christmas
  // Day has no routine at all, just its own events.
  const holiday = ctx.month === 11 && ctx.date >= 24 && ctx.date <= 26
  if (ctx.month === 11 && ctx.date === 25) return []
  const out: ScheduleItem[] = []
  for (const slot of SLOTS) {
    // Draw the same numbers whether or not the slot runs, so one slot's
    // options never shift another's pick.
    const runs = r.chance(0.55)
    const roll = r.next()
    if (holiday ? !(slot.h === 6 || slot.h === 12) : !(slot.core || runs)) continue
    const options = slot.options.filter(o => !o.when || o.when(ctx))
    if (!options.length) continue
    const o = options[Math.floor(roll * options.length)]
    out.push({ start: at(day, slot.h, slot.m), title: o.title, where: o.where, icon: o.icon })
  }
  return out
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
