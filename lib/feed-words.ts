import { formatNumber, type Rng } from './random'

// Shared types, word lists and helpers for the activity feed templates.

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
  | 'R&D'
  | 'Facilities'
  | 'Comms'

export type Status = 'In progress' | 'Complete' | 'Delayed' | 'Escalated' | 'Testing' | 'On track'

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
  status: Status
}

export interface Ctx {
  /** Sleeps until Christmas: 24 on Dec 1, 1 on Christmas Eve, 0 on Christmas Day. */
  daysLeft: number
  /** Local hour, 0 to 23. */
  hour: number
  /** 0 = Sunday. */
  weekday: number
  /** How far along Santa's route is tonight, 0 to 1 (see lib/santa-route). */
  flight?: number
}

export type Body = Omit<Activity, 'id' | 'at'>

/**
 * Where the year is: the build-up (most of the year), the flight (liftoff at
 * 6 pm on Christmas Eve until touchdown at 9 am Christmas morning), Christmas
 * Day at home, and the afterglow (Dec 26 to Jan 6).
 */
export type Phase = 'build' | 'flight' | 'christmas' | 'afterglow'
export const ALL_PHASES: Phase[] = ['build', 'flight', 'christmas', 'afterglow']

export function phaseOf(c: Ctx): Phase {
  if ((c.daysLeft === 1 && c.hour >= 18) || (c.daysLeft === 0 && c.hour < 9)) return 'flight'
  if (c.daysLeft === 0) return 'christmas'
  // Dec 26 is 364 sleeps out (365 before a leap day); Jan 6 is 352 or 353.
  if (c.daysLeft >= 352) return 'afterglow'
  return 'build'
}

/** How far through the night's deliveries Santa is, 0 to 1, during the flight. */
export function flightProgress(c: Ctx): number {
  if (c.flight !== undefined) return Math.max(0.02, c.flight)
  const hoursIn = (c.hour - 18 + 24) % 24
  return Math.min(1, Math.max(0.02, (hoursIn + 0.5) / 15))
}

export interface Template {
  /** Only offered when this returns true (time of day, season, and so on). */
  when?: (ctx: Ctx) => boolean
  /** Phases this template belongs to. Unset means the build-up only. */
  phases?: Phase[]
  make: (r: Rng, ctx: Ctx) => Body
}

/** Whether a template fits a moment: its phase list (or the default) and its `when`. */
export function fits(
  t: { when?: (ctx: Ctx) => boolean; phases?: Phase[] },
  ctx: Ctx,
  defaultPhases: Phase[] = ['build'],
): boolean {
  return (t.phases ?? defaultPhases).includes(phaseOf(ctx)) && (!t.when || t.when(ctx))
}

// ---------- Seasonal and time-of-day predicates ----------

export const isEve = (c: Ctx) => c.daysLeft === 1
export const isChristmasDay = (c: Ctx) => c.daysLeft === 0
/** The run-up: from Thanksgiving-ish through Christmas Eve. */
export const inSeason = (c: Ctx) => c.daysLeft >= 1 && c.daysLeft <= 40
export const finalWeek = (c: Ctx) => c.daysLeft >= 1 && c.daysLeft <= 7
export const earlySeason = (c: Ctx) => c.daysLeft >= 15 && c.daysLeft <= 40
/** After Christmas, before next season gets going. */
export const offSeason = (c: Ctx) => c.daysLeft > 40 || c.daysLeft === 0
export const morning = (c: Ctx) => c.hour >= 5 && c.hour < 11
export const midday = (c: Ctx) => c.hour >= 11 && c.hour < 15
export const evening = (c: Ctx) => c.hour >= 17 && c.hour < 22
export const night = (c: Ctx) => c.hour >= 22 || c.hour < 5
export const weekend = (c: Ctx) => c.weekday === 0 || c.weekday === 6

// ---------- Word lists ----------

export const ELF_FIRST = [
  'Pepper', 'Sugarplum', 'Tinsel', 'Jingle', 'Buddy', 'Twinkle', 'Snowdrop', 'Ginger',
  'Holly', 'Noel', 'Sprocket', 'Cocoa', 'Bramble', 'Clementine', 'Figgy', 'Wink',
  'Mistletoe', 'Bixby', 'Juniper', 'Pip', 'Marzipan', 'Flurry', 'Nutmeg', 'Dash',
  'Peppermint', 'Glimmer', 'Tumble', 'Crinkle', 'Bauble', 'Frost', 'Ivy', 'Sparkle',
  'Biscuit', 'Toffee', 'Pudding', 'Waffles', 'Pinky', 'Sleet', 'Cranberry', 'Garland',
  'Trinket', 'Doodle', 'Muffin', 'Rosie', 'Fennel', 'Sprout', 'Cobble', 'Tansy',
  'Ollie', 'Lumi', 'Bodhi', 'Kip', 'Wren', 'Mabel', 'Ziggy', 'Pickle',
]
export const ELF_LAST = [
  'McJingles', 'Sparkletoes', 'Fizzwhistle', 'Candycane', 'Frostbottom', 'Twinklebeard',
  'Gumdrop', 'Snowberry', 'Hollyhock', 'Tinseltoes', 'Mittenworth', 'Plumpudding',
  'Cinnamonstick', 'Merryweather', 'Icicle', 'Bellringer', 'Sleighbright', 'Pinecone',
  'Buttonsworth', 'Snickerdoodle', 'Puddingfoot', 'Glitterknees', 'Toastymitts', 'Wobblesock',
  'Nutcracker', 'Fruitcake', 'Snowglobe', 'Hotcocoa', 'Jollybeans', 'Fuzzyboots',
  'Peppernose', 'Ribbonwright', 'Sledgewick', 'Quillfeather', 'Lanternlight', 'Crumblecake',
]
export const REINDEER = ['Dasher', 'Dancer', 'Prancer', 'Vixen', 'Comet', 'Cupid', 'Donner', 'Blitzen', 'Rudolph']
export const TRAINEE_REINDEER = ['Sprinkles', 'Thistle', 'Bramblehoof', 'Nimbus', 'Pebble', 'Juniper Jr.', 'Zephyr', 'Clover']

export const TOYS = [
  'wooden rocking horses', 'glow-in-the-dark yo-yos', 'robot dinosaurs', 'teddy bears',
  'model trains', 'kaleidoscopes', 'remote-control snowplows', 'jigsaw puzzles (1,000 pc)',
  'plush narwhals', 'chemistry sets', 'drum kits', 'dollhouses', 'telescopes',
  'jump ropes', 'marble runs', 'paint-by-number kits', 'scooters', 'friendship-bracelet kits',
  'wind-up penguins', 'build-your-own volcano kits', 'harmonicas', 'kites',
  'snow globes', 'toy fire trucks', 'stuffed sloths', 'magic sets', 'board games',
  'roller skates', 'ukuleles', 'puppet theaters', 'bug-catching kits', 'race-car tracks',
  'tea-party sets', 'dinosaur fossil digs', 'sticker books', 'water-color sets',
  'plush axolotls', 'wooden block castles', 'glow-stick swords', 'toy rocket ships',
]
export const COUNTRIES = [
  'Norway', 'Brazil', 'Japan', 'Kenya', 'Canada', 'Australia', 'Iceland', 'Mexico',
  'India', 'Ireland', 'Chile', 'New Zealand', 'Poland', 'Ghana', 'Portugal', 'South Korea',
  'Alexandria, Virginia', 'Finland', 'Peru', 'the Philippines', 'Scotland', 'Morocco',
  'Vietnam', 'Argentina', 'Greece', 'Nigeria', 'Sweden', 'Jamaica', 'Italy', 'Mongolia',
]
export const ROUTE_LEGS = [
  'Pacific islands', 'Scandinavia', 'Andes', 'Great Lakes', 'Mid-Atlantic', 'Sahara crossing',
  'Outback', 'Alps', 'Caribbean', 'Himalayas', 'Amazon basin', 'British Isles', 'Patagonia',
  'Great Plains', 'Mediterranean', 'Siberian', 'Rockies', 'East African',
]
export const CAROLS = [
  'Jingle Bells', 'Deck the Halls', 'We Wish You a Merry Christmas', 'O Christmas Tree',
  'Up on the Housetop', 'Joy to the World', 'Silent Night', 'Let It Snow', 'Feliz Navidad',
  'Frosty the Snowman', 'Here Comes Santa Claus', 'The Twelve Days of Christmas',
]
export const COOKIES = [
  'gingerbread elves', 'snickerdoodles', 'sugar cookies', 'peppermint bark', 'cinnamon rolls',
  'thumbprint cookies', 'shortbread snowflakes', 'chocolate crinkles', 'linzer hearts',
  'molasses spice cookies', 'candy-cane twists', 'oatmeal raisin (for Rudolph)',
]
export const COLORS = ['crimson', 'gold', 'emerald', 'silver', 'candy-stripe', 'midnight blue', 'snowflake white', 'plaid']
export const ANIMALS = [
  'snow fox', 'curious penguin (very lost)', 'polar bear cub', 'runaway wind-up toy', 'snowy owl',
  'arctic hare', 'walrus with excellent manners', 'pair of musk oxen', 'lemming parade', 'puffin delegation',
]
export const REGIONS = ['Americas', 'Europe', 'Asia-Pacific', 'Africa', 'Oceania', 'Middle East', 'Arctic Circle']

export const PLACES = {
  toys: ['Toy Assembly Hall B', 'Toy Assembly Hall C', 'the Wooden Toy Annex', 'Robotics Bay 4', 'Plush Stuffing Floor', 'Quality Control Lab 2', 'the Paint Shop', 'Puzzle Cutting Room'],
  reindeer: ['the Reindeer Stables', 'Flight Training Meadow', 'the Hoof Spa', 'Lichen Pantry', 'Runway 25-North', 'the Antler Salon'],
  sleigh: ['Sleigh Hangar 1', 'the Sleigh Garage', 'Navigation Deck', 'the Bell Tuning Loft', 'Runner Polishing Bay'],
  wrapping: ['the Wrapping Wing', 'Ribbon Mill', 'Bow-Tying Mezzanine', 'Tag & Label Desk', 'Paper Roll Storage'],
  mail: ['the Letter Sorting Office', 'Mailroom 3', 'Wish-List Archive', 'Chimney Post Annex', 'the Email-to-Santa Server Room'],
  lists: ['the Naughty-or-Nice Data Center', 'List Verification Room', 'the Checking-It-Twice Office'],
  kitchen: ['Mrs. Claus’s Kitchen', 'the Cocoa Commissary', 'Cookie Test Kitchen', 'Gingerbread Construction Yard', 'the Fudge Foundry'],
  logistics: ['Dispatch Control', 'the Route Planning Room', 'Present Warehouse 7', 'Chimney Mapping Office', 'Time-Zone Operations'],
  morale: ['the Great Hall', 'Carol Practice Room', 'the Snowball Courtyard', 'Elf Break Room', 'the Ice Rink'],
  security: ['the Main Gate', 'Candy Cane Fence Line', 'the Toy Vault', 'Workshop Watchtower'],
  rnd: ['the Innovation Igloo', 'Magic Dust Lab', 'Wind Tunnel 3', 'the Prototype Shed'],
  facilities: ['the Boiler Room', 'Snow Removal Depot', 'the Elf Dormitories', 'Workshop Roof', 'the Lantern Workshop'],
  comms: ['the Broadcast Booth', 'North Pole Gazette Newsroom', 'the Radio Tower', 'Santa’s Study'],
}

// ---------- Helpers ----------

export function elf(r: Rng): string {
  return `${r.pick(ELF_FIRST)} ${r.pick(ELF_LAST)}`
}
export function n(r: Rng, min: number, max: number): string {
  return formatNumber(r.int(min, max))
}
/** 850 → "850 million", 2150 → "2.15 billion". */
export function formatMillions(m: number): string {
  if (m >= 1000) return `${(m / 1000).toFixed(2).replace(/0$/, '')} billion`
  return `${m} million`
}
/** 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st... */
export function ordinal(k: number): string {
  const tens = k % 100
  if (tens >= 11 && tens <= 13) return `${k}th`
  return `${k}${['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`
}
export function pct(r: Rng, min = 60, max = 99): string {
  return `${r.int(min, max)}%`
}
export function daysPhrase(ctx: Ctx): string {
  if (ctx.daysLeft === 0) return 'on Christmas Day itself'
  if (ctx.daysLeft === 1) return 'with one sleep left'
  if (ctx.daysLeft > 40) return 'well ahead of next Christmas'
  return `with ${ctx.daysLeft} sleeps to go`
}
/** How far along a season-long effort is, 0 to 1, based on the date. */
export function seasonProgress(ctx: Ctx): number {
  if (ctx.daysLeft === 0) return 1
  if (ctx.daysLeft > 40) return 0.05
  return Math.min(1, Math.max(0.05, (40 - ctx.daysLeft) / 39))
}
