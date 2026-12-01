import { makeRng, formatNumber, type Rng } from './random'
import { daysUntilChristmas } from './christmas'

// A new activity is "reported" every FEED_INTERVAL_MS. Each slot's content is
// derived from the slot number alone, so every screen shows the same feed.
export const FEED_INTERVAL_MS = 18_000

export type Department =
  | 'Toys'
  | 'Reindeer'
  | 'Sleigh'
  | 'Wrapping'
  | 'Mail'
  | 'Lists'
  | 'Kitchen'
  | 'Logistics'
  | 'Morale'
  | 'Security'

export interface Activity {
  id: number
  at: Date
  who: string
  role: string
  icon: string
  department: Department
  what: string
  where: string
  why: string
  status: 'In progress' | 'Complete' | 'Delayed' | 'Escalated' | 'Testing' | 'On track'
}

const ELF_FIRST = [
  'Pepper', 'Sugarplum', 'Tinsel', 'Jingle', 'Buddy', 'Twinkle', 'Snowdrop', 'Ginger',
  'Holly', 'Noel', 'Sprocket', 'Cocoa', 'Bramble', 'Clementine', 'Figgy', 'Wink',
  'Mistletoe', 'Bixby', 'Juniper', 'Pip', 'Marzipan', 'Flurry', 'Nutmeg', 'Dash',
  'Peppermint', 'Glimmer', 'Tumble', 'Crinkle', 'Bauble', 'Frost', 'Ivy', 'Sparkle',
]
const ELF_LAST = [
  'McJingles', 'Sparkletoes', 'Fizzwhistle', 'Candycane', 'Frostbottom', 'Twinklebeard',
  'Gumdrop', 'Snowberry', 'Hollyhock', 'Tinseltoes', 'Mittenworth', 'Plumpudding',
  'Cinnamonstick', 'Merryweather', 'Icicle', 'Bellringer', 'Sleighbright', 'Pinecone',
]
const REINDEER = ['Dasher', 'Dancer', 'Prancer', 'Vixen', 'Comet', 'Cupid', 'Donner', 'Blitzen', 'Rudolph']

const TOYS = [
  'wooden rocking horses', 'glow-in-the-dark yo-yos', 'robot dinosaurs', 'teddy bears',
  'model trains', 'kaleidoscopes', 'remote-control snowplows', 'jigsaw puzzles (1,000 pc)',
  'plush narwhals', 'chemistry sets', 'drum kits', 'dollhouses', 'telescopes',
  'jump ropes', 'marble runs', 'paint-by-number kits', 'scooters', 'friendship-bracelet kits',
  'wind-up penguins', 'build-your-own volcano kits', 'harmonicas', 'kites',
]
const COUNTRIES = [
  'Norway', 'Brazil', 'Japan', 'Kenya', 'Canada', 'Australia', 'Iceland', 'Mexico',
  'India', 'Ireland', 'Chile', 'New Zealand', 'Poland', 'Ghana', 'Portugal', 'South Korea',
  'Alexandria, Virginia', 'Finland', 'Peru', 'the Philippines',
]
const BUILDINGS = {
  toys: ['Toy Assembly Hall B', 'Toy Assembly Hall C', 'the Wooden Toy Annex', 'Robotics Bay 4', 'Plush Stuffing Floor', 'Quality Control Lab 2'],
  reindeer: ['the Reindeer Stables', 'Flight Training Meadow', 'the Hoof Spa', 'Lichen Pantry', 'Runway 25-North'],
  sleigh: ['Sleigh Hangar 1', 'the Sleigh Garage', 'Navigation Deck', 'the Bell Tuning Loft'],
  wrapping: ['the Wrapping Wing', 'Ribbon Mill', 'Bow-Tying Mezzanine', 'Tag & Label Desk', 'Paper Roll Storage'],
  mail: ['the Letter Sorting Office', 'Mailroom 3', 'Wish-List Archive', 'Chimney Post Annex'],
  lists: ['the Naughty-or-Nice Data Center', 'List Verification Room', 'the Checking-It-Twice Office'],
  kitchen: ['Mrs. Claus’s Kitchen', 'the Cocoa Commissary', 'Cookie Test Kitchen', 'Gingerbread Construction Yard'],
  logistics: ['Dispatch Control', 'the Route Planning Room', 'Present Warehouse 7', 'Chimney Mapping Office', 'Time-Zone Operations'],
  morale: ['the Great Hall', 'Carol Practice Room', 'the Snowball Courtyard', 'Elf Break Room'],
  security: ['the Main Gate', 'Candy Cane Fence Line', 'the Toy Vault', 'Workshop Watchtower'],
}

type Template = (r: Rng, ctx: Ctx) => Omit<Activity, 'id' | 'at'>

interface Ctx {
  daysLeft: number
}

function elf(r: Rng): string {
  return `${r.pick(ELF_FIRST)} ${r.pick(ELF_LAST)}`
}
function n(r: Rng, min: number, max: number): string {
  return formatNumber(r.int(min, max))
}
function status(r: Rng, weights: Activity['status'][]): Activity['status'] {
  return r.pick(weights)
}
function daysPhrase(ctx: Ctx): string {
  if (ctx.daysLeft <= 0) return 'for tonight’s delivery'
  if (ctx.daysLeft === 1) return 'with one sleep left'
  return `with ${ctx.daysLeft} days to go`
}

const TEMPLATES: Template[] = [
  (r, ctx) => {
    const toy = r.pick(TOYS)
    return {
      who: elf(r), role: 'Senior Toymaker', icon: '\u{1F9F8}', department: 'Toys',
      what: `Finished a batch of ${n(r, 120, 4800)} ${toy}`,
      where: r.pick(BUILDINGS.toys),
      why: `Puts the ${toy} quota at ${r.int(71, 99)}% ${daysPhrase(ctx)}`,
      status: 'Complete',
    }
  },
  r => ({
    who: elf(r), role: 'Quality Inspector', icon: '\u{1F50D}', department: 'Toys',
    what: `Squeak-tested ${n(r, 300, 2200)} rubber ducks; ${r.int(2, 19)} rejected for "insufficient joy"`,
    where: 'Quality Control Lab 2',
    why: 'Every duck must quack on the first squeeze, per Workshop Standard 12-B',
    status: 'Complete',
  }),
  r => {
    const deer = r.pick(REINDEER)
    return {
      who: deer, role: 'Reindeer, Flight Team', icon: '\u{1F98C}', department: 'Reindeer',
      what: `Logged a ${r.int(12, 60)}-minute practice flight at ${r.int(2, 9)},${r.int(100, 999)} ft`,
      where: r.pick(BUILDINGS.reindeer),
      why: `Building stamina for a ${r.int(30, 32)}-hour route around the world`,
      status: r.pick(['Complete', 'On track'] as const),
    }
  },
  r => ({
    who: 'Rudolph', role: 'Lead Navigation Reindeer', icon: '\u{1F534}', department: 'Reindeer',
    what: `Nose brightness calibrated to ${n(r, 1100, 1650)} lumens`,
    where: 'the Hoof Spa',
    why: 'Fog cuts through-cloud visibility; Rudolph is the backup headlight',
    status: r.pick(['Testing', 'Complete'] as const),
  }),
  r => ({
    who: elf(r), role: 'Hoof Care Specialist', icon: '\u{1F9FD}', department: 'Reindeer',
    what: `Polished ${r.int(8, 36)} hooves and checked every shoe for ice grip`,
    where: 'the Hoof Spa',
    why: 'Rooftop landings on slick shingles need sure footing',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Lichen Chef', icon: '\u{1F33F}', department: 'Reindeer',
    what: `Served ${n(r, 40, 180)} lb of premium arctic lichen with a carrot garnish`,
    where: 'Lichen Pantry',
    why: 'Carb-loading the flight team ahead of the big night',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Sleigh Mechanic', icon: '\u{1F6F7}', department: 'Sleigh',
    what: r.pick([
      'Re-greased the runners with peppermint-oil lubricant',
      'Replaced a sticky jingle bell on the left harness',
      'Swapped in a new cup holder for Santa’s cocoa',
      'Torqued the gift-bag tie-down straps',
      'Re-stitched the velvet seat cushion',
      'Updated the sleigh’s chimney-approach firmware to v' + r.int(24, 26) + '.' + r.int(0, 12),
    ]),
    where: r.pick(BUILDINGS.sleigh),
    why: 'Sleigh must pass the pre-flight checklist before the dress rehearsal',
    status: r.pick(['Complete', 'In progress'] as const),
  }),
  r => ({
    who: elf(r), role: 'Bell Tuner', icon: '\u{1F514}', department: 'Sleigh',
    what: `Retuned ${r.int(12, 48)} sleigh bells to a perfect B-flat`,
    where: 'the Bell Tuning Loft',
    why: 'Kids listening from bed deserve to hear the right note',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Wrapping Supervisor', icon: '\u{1F381}', department: 'Wrapping',
    what: `Wrapped ${n(r, 2000, 19000)} presents this shift with ${n(r, 3, 40)} miles of ribbon`,
    where: r.pick(BUILDINGS.wrapping),
    why: `Wrapping is ${r.int(55, 98)}% complete for the ${r.pick(['Americas', 'Europe', 'Asia-Pacific', 'Africa', 'Oceania'])} route`,
    status: r.pick(['On track', 'In progress'] as const),
  }),
  r => ({
    who: elf(r), role: 'Tape Dispenser Operator', icon: '\u{1F4CF}', department: 'Wrapping',
    what: 'Reported a tape-end-finding incident lasting ' + r.int(2, 11) + ' minutes',
    where: r.pick(BUILDINGS.wrapping),
    why: 'Root cause: clear tape. Recommended fix: more patience',
    status: r.pick(['Escalated', 'Complete'] as const),
  }),
  r => ({
    who: elf(r), role: 'Bow Artisan', icon: '\u{1F380}', department: 'Wrapping',
    what: `Hand-tied ${n(r, 400, 3000)} bows in ${r.pick(['crimson', 'gold', 'emerald', 'silver', 'candy-stripe'])}`,
    where: 'Bow-Tying Mezzanine',
    why: 'Bows are the first thing a kid sees under the tree',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Letter Sorter', icon: '✉️', department: 'Mail',
    what: `Sorted ${n(r, 8000, 90000)} letters to Santa from ${r.pick(COUNTRIES)}`,
    where: r.pick(BUILDINGS.mail),
    why: `Top request in this batch: ${r.pick(TOYS)}`,
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Crayon Translator', icon: '\u{1F58D}️', department: 'Mail',
    what: `Deciphered a crayon drawing from a ${r.int(3, 5)}-year-old in ${r.pick(COUNTRIES)}`,
    where: 'Wish-List Archive',
    why: `Consensus: it is either a ${r.pick(['pony', 'dragon', 'fire truck', 'unicorn', 'puppy'])} or a very happy potato`,
    status: r.pick(['In progress', 'Escalated'] as const),
  }),
  r => ({
    who: elf(r), role: 'List Auditor', icon: '\u{1F4DC}', department: 'Lists',
    what: `Checked the list twice for ZIP codes starting with ${r.int(0, 9)}${r.int(0, 9)}`,
    where: r.pick(BUILDINGS.lists),
    why: `Nice-list rate holding at ${r.int(96, 99)}.${r.int(0, 9)}%`,
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Behavior Analyst', icon: '\u{1F4CA}', department: 'Lists',
    what: `Moved ${n(r, 120, 3400)} kids from "borderline" to "nice" after late-season good deeds`,
    where: r.pick(BUILDINGS.lists),
    why: 'Shared toys, made beds, and at least one heroic sibling truce',
    status: 'Complete',
  }),
  r => ({
    who: 'Mrs. Claus', role: 'Chief Operating Officer', icon: '\u{1F936}', department: 'Kitchen',
    what: `Pulled ${n(r, 24, 96)} trays of ${r.pick(['gingerbread elves', 'snickerdoodles', 'sugar cookies', 'peppermint bark', 'cinnamon rolls'])} from the oven`,
    where: r.pick(BUILDINGS.kitchen),
    why: 'Night-shift morale is directly proportional to cookie supply',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Cocoa Barista', icon: '☕', department: 'Kitchen',
    what: `Poured ${n(r, 300, 2400)} hot cocoas with ${n(r, 4000, 50000)} mini marshmallows`,
    where: 'the Cocoa Commissary',
    why: 'Warm hands tie better bows',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Gingerbread Architect', icon: '\u{1F3E0}', department: 'Kitchen',
    what: `Raised the roof on a ${r.int(3, 9)}-story gingerbread ${r.pick(['town hall', 'lighthouse', 'castle', 'train station', 'replica of the Workshop'])}`,
    where: 'Gingerbread Construction Yard',
    why: 'Centerpiece for the Christmas Eve send-off party',
    status: r.pick(['In progress', 'Delayed'] as const),
  }),
  r => ({
    who: elf(r), role: 'Route Planner', icon: '\u{1F5FA}️', department: 'Logistics',
    what: `Optimized the ${r.pick(['Pacific islands', 'Scandinavia', 'Andes', 'Great Lakes', 'Mid-Atlantic', 'Sahara crossing', 'Outback'])} leg, saving ${r.int(3, 41)} seconds`,
    where: 'the Route Planning Room',
    why: 'Every second saved is another stocking filled',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Chimney Surveyor', icon: '\u{1F3ED}', department: 'Logistics',
    what: `Logged ${n(r, 200, 9000)} new chimneys and ${n(r, 50, 2000)} "we don’t have a chimney" homes`,
    where: 'Chimney Mapping Office',
    why: 'No-chimney homes get the Magic Front Door protocol',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Warehouse Lead', icon: '\u{1F4E6}', department: 'Logistics',
    what: `Loaded ${n(r, 10000, 250000)} presents into the ${r.pick(['A-to-F', 'G-to-M', 'N-to-S', 'T-to-Z'])} bag compartments`,
    where: 'Present Warehouse 7',
    why: 'The magic bag is bigger on the inside, but it still needs organizing',
    status: 'In progress',
  }),
  r => ({
    who: elf(r), role: 'Time-Zone Coordinator', icon: '\u{1F30D}', department: 'Logistics',
    what: `Synced all ${r.int(38, 39)} time zones to the North Pole Master Clock`,
    where: 'Time-Zone Operations',
    why: 'Santa starts at the International Date Line and chases midnight west',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Choir Director', icon: '\u{1F3B6}', department: 'Morale',
    what: `Led a ${r.int(12, 140)}-elf rendition of "${r.pick(['Jingle Bells', 'Deck the Halls', 'We Wish You a Merry Christmas', 'O Christmas Tree', 'Up on the Housetop'])}"`,
    where: r.pick(BUILDINGS.morale),
    why: 'Christmas spirit levels must stay above 9,000',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Snowball Referee', icon: '❄️', department: 'Morale',
    what: `Officiated a snowball fight: Wrapping ${r.int(3, 21)}, Toymakers ${r.int(3, 21)}`,
    where: 'the Snowball Courtyard',
    why: 'Mandatory fun break (Workshop Policy 4.2)',
    status: 'Complete',
  }),
  r => ({
    who: 'Santa Claus', role: 'Chief Executive Elf', icon: '\u{1F385}', department: 'Morale',
    what: r.pick([
      'Walked the floor and handed out candy canes',
      'Tried on the new red suit (fit: jolly)',
      'Practiced "Ho ho ho" at three volumes',
      'Signed ' + r.int(200, 900) + ' "Nice List" certificates',
      'Took a power nap in the big armchair',
      'Reviewed the route plan with the reindeer team',
      'Answered a phone call from a very polite 6-year-old',
    ]),
    where: r.pick(['the Great Hall', 'Santa’s Study', 'Toy Assembly Hall B', 'the Reindeer Stables', 'Dispatch Control']),
    why: 'Leadership by walking around (and occasionally napping)',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Toy Vault Guard', icon: '\u{1F6E1}️', department: 'Security',
    what: `Caught a ${r.pick(['snow fox', 'curious penguin (very lost)', 'polar bear cub', 'runaway wind-up toy', 'snowy owl'])} near ${r.pick(BUILDINGS.security)}`,
    where: r.pick(BUILDINGS.security),
    why: 'Released unharmed with a cookie. Perimeter secure',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Surprise Protection Officer', icon: '\u{1F92B}', department: 'Security',
    what: `Blocked ${n(r, 3, 60)} attempts to peek at the Present Warehouse`,
    where: 'the Toy Vault',
    why: 'Surprises are a protected Christmas resource',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Toy Engineer', icon: '\u{1F916}', department: 'Toys',
    what: `Debugged a robot dinosaur that only roars in ${r.pick(['Morse code', 'whisper mode', 'Latin', 'yodel'])}`,
    where: 'Robotics Bay 4',
    why: 'Patch v1.' + r.int(2, 9) + ' ships to all units before wrapping',
    status: r.pick(['In progress', 'Testing'] as const),
  }),
  r => ({
    who: elf(r), role: 'Stuffing Technician', icon: '\u{1F43B}', department: 'Toys',
    what: `Hugged ${n(r, 200, 1500)} teddy bears to confirm maximum cuddliness`,
    where: 'Plush Stuffing Floor',
    why: 'Each bear needs a passing hug score before it ships',
    status: 'Complete',
  }),
  r => ({
    who: elf(r), role: 'Train Set Foreman', icon: '\u{1F682}', department: 'Toys',
    what: `Ran ${r.int(40, 400)} model trains through the test loop; ${r.int(0, 3)} derailments`,
    where: 'the Wooden Toy Annex',
    why: 'Tracks must click together on the first try on Christmas morning',
    status: r.pick(['Complete', 'Testing'] as const),
  }),
  r => ({
    who: elf(r), role: 'Stocking Inspector', icon: '\u{1F9E6}', department: 'Logistics',
    what: `Measured ${n(r, 500, 8000)} stocking-hanging hooks via the Magic Window`,
    where: 'Dispatch Control',
    why: 'Determines how many oranges and candy canes fit in each one',
    status: 'Complete',
  }),
]

export function activityForSlot(slot: number): Activity {
  const at = new Date(slot * FEED_INTERVAL_MS)
  const r = makeRng(`feed:${slot}`)
  const template = r.pick(TEMPLATES)
  const ctx: Ctx = { daysLeft: daysUntilChristmas(at) }
  return { id: slot, at, ...template(r, ctx) }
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
}
