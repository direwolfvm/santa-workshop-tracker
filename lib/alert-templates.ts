import type { Rng } from './random'
import {
  type Ctx,
  ANIMALS, CAROLS, COLORS, COOKIES, REINDEER, ROUTE_LEGS, TOYS, TRAINEE_REINDEER,
  elf, evening, finalWeek, inSeason, isChristmasDay, isEve, morning, n, night, offSeason, pct, weekend,
} from './feed-words'

export type Severity = 'info' | 'advisory' | 'warning'
export type AlertCategory =
  | 'Weather' | 'Disruption' | 'Supply' | 'Reindeer' | 'Facilities' | 'Notice'
  | 'Sleigh' | 'Mail' | 'Kitchen' | 'Security'

export interface Alert {
  id: string
  severity: Severity
  category: AlertCategory
  title: string
  detail: string
}

export interface AlertTemplate {
  when?: (ctx: Ctx) => boolean
  make: (r: Rng, ctx: Ctx) => Omit<Alert, 'id'>
}

const minutes = (r: Rng, min: number, max: number) => `${r.int(min, max)} minutes`

// Each template is one kind of alert; most vary their details, so the same
// template reads differently each time it comes around.
export const ALERT_TEMPLATES: AlertTemplate[] = [
  // ---------- Disruption ----------
  { make: r => ({ severity: 'warning', category: 'Disruption',
    title: `Conveyor ${r.int(2, 9)} jammed by a runaway ${r.pick(['slinky', 'yo-yo', 'wind-up penguin', 'bouncy ball', 'toy train'])}`,
    detail: `Toys rerouted through Conveyor ${r.int(10, 14)}. Expect ${minutes(r, 8, 25)} of delays in Assembly Hall ${r.pick(['A', 'B', 'C', 'D'])}.` }) },
  { make: r => ({ severity: 'advisory', category: 'Disruption',
    title: 'Elevator to the Toy Vault on a cocoa break',
    detail: `Use the candy-cane spiral stairs. Hold the railing; it is ${r.pick(['sticky', 'minty', 'very sticky', 'slightly melted'])}.` }) },
  { make: r => ({ severity: 'warning', category: 'Disruption',
    title: 'Sleigh Hangar door frozen shut',
    detail: `Hair-dryer brigade deployed. Today’s sleigh work may run ${minutes(r, 10, 30)} late.` }) },
  { make: r => ({ severity: 'advisory', category: 'Disruption',
    title: `${r.pick(['Glitter', 'Confetti', 'Tinsel', 'Fake snow'])} storm in the Paint Shop`,
    detail: `A fan was left on high. Paint Shop closed ${minutes(r, 20, 45)} for sweeping. Check your hair before leaving.` }) },
  { make: r => ({ severity: 'advisory', category: 'Disruption',
    title: `${r.pick(TOYS).replace(/^./, c => c.toUpperCase())} line paused`,
    detail: `${elf(r)} spotted a wobble in the ${r.pick(['wheels', 'paint', 'stitching', 'instructions', 'box art'])}. Line restarts after a quick fix.` }) },
  { make: r => ({ severity: 'warning', category: 'Disruption',
    title: 'Ribbon Mill tangle',
    detail: `${n(r, 2, 9)} miles of ${r.pick(COLORS)} ribbon knotted into one enormous bow. Untangling crew requested.` }) },
  { make: r => ({ severity: 'advisory', category: 'Disruption',
    title: 'Snow drift blocking the Wrapping Wing doors',
    detail: `Use the north tunnel. Drift is roughly ${r.int(4, 11)} feet tall and very fluffy.` }) },
  { make: r => ({ severity: 'info', category: 'Disruption',
    title: `Shift change running ${minutes(r, 5, 15)} late`,
    detail: `Everyone stopped to watch ${r.pick(['the aurora', 'a polar bear cub roll down Peppermint Hill', 'Santa try ice skating', 'the snow-angel contest'])}. Understandable.` }) },

  // ---------- Supply ----------
  { make: r => ({ severity: 'advisory', category: 'Supply',
    title: `Glitter reserves at ${pct(r, 9, 24)}`,
    detail: 'Wrapping Wing asked to use glitter "tastefully" until the next shipment from the Glitter Mine.' }) },
  { make: r => ({ severity: 'warning', category: 'Supply',
    title: 'Tape shortage on the Bow-Tying Mezzanine',
    detail: `Switching to ribbon-only wraps. Tape delivery due in ${minutes(r, 20, 55)}.` }) },
  { make: r => ({ severity: 'advisory', category: 'Supply',
    title: `Wrapping paper: ${r.pick(['snowman', 'reindeer', 'candy-stripe', 'plaid', 'star', 'mitten'])} pattern sold out`,
    detail: `Substitute ${r.pick(['penguin', 'snowflake', 'gingerbread', 'polar bear', 'holly'])} pattern approved by Mrs. Claus.` }) },
  { make: r => ({ severity: 'advisory', category: 'Supply',
    title: 'Candy cane inventory running low',
    detail: `Peppermint Forge moving to double shifts. Stripe quality may vary (${pct(r, 70, 95)} straight).` }) },
  { make: r => ({ severity: 'info', category: 'Supply',
    title: `Shipment received: ${n(r, 2, 40)} tons of ${r.pick(['wood shavings', 'stuffing', 'paint', 'bolts', 'bells', 'felt', 'buttons'])}`,
    detail: `Unloading at Present Warehouse ${r.int(2, 9)}. Forklift elves, please wear your bells.` }) },
  { make: r => ({ severity: 'warning', category: 'Supply',
    title: 'Batteries back-ordered',
    detail: `${n(r, 400, 3000)} toys waiting on batteries. Until they arrive, every gift tag says "batteries included (soon)".` }) },
  { make: r => ({ severity: 'advisory', category: 'Supply',
    title: `Googly eyes down to ${n(r, 900, 4000)}`,
    detail: 'Plush team asked to give each toy two eyes, not five. You know who you are.' }) },
  { make: r => ({ severity: 'info', category: 'Supply',
    title: 'Lichen harvest came in early',
    detail: `${pct(r, 105, 140)} of expected. Reindeer are thrilled; the Lichen Pantry is full to the rafters.` }) },

  // ---------- Reindeer ----------
  { make: r => ({ severity: 'advisory', category: 'Reindeer',
    title: `${r.pick(REINDEER)} has the hiccups`,
    detail: `Cleared for ground duty only. The vet elf prescribes ${r.pick(['peppermint tea', 'a long nap', 'holding its breath', 'a spoonful of honey'])}.` }) },
  { make: () => ({ severity: 'info', category: 'Reindeer',
    title: 'Rudolph nose check: all green (well, red)',
    detail: 'Nose output nominal. Backup headlight on standby.' }) },
  { make: r => {
    const [a, b] = [r.pick(REINDEER.slice(0, 4)), r.pick(REINDEER.slice(4, 8))]
    return { severity: 'advisory', category: 'Reindeer',
      title: `${a} and ${b} arguing again`,
      detail: `Something about ${r.pick(['who gets the front spot', 'the last carrot', 'whose turn it is to land first', 'jingle bell volume'])}. Mediation scheduled after dinner.` }
  } },
  { make: r => ({ severity: 'info', category: 'Reindeer',
    title: `Trainee ${r.pick(TRAINEE_REINDEER)} completed a first solo hover`,
    detail: `Held ${r.int(3, 30)} feet for ${r.int(8, 45)} seconds. Landing described as "enthusiastic".` }) },
  { make: r => ({ severity: 'advisory', category: 'Reindeer',
    title: `${r.pick(REINDEER)} missing from the stables`,
    detail: `Last seen near the ${r.pick(['Cookie Test Kitchen', 'carrot patch', 'Lichen Pantry', 'Ice Rink'])}. Not worried, just curious.` }) },
  { make: r => ({ severity: 'info', category: 'Reindeer',
    title: 'Antler polish appointments open',
    detail: `${r.int(3, 9)} slots left at the Antler Salon. ${r.pick(REINDEER)} has booked two.` }) },
  { make: r => ({ severity: 'warning', category: 'Reindeer',
    title: `${r.pick(REINDEER)} sprained a hoof doing a barrel roll`,
    detail: `Showing off for the trainees. ${r.int(2, 5)} days of rest; ${r.pick(TRAINEE_REINDEER)} moves up to the reserve team.` }) },

  // ---------- Facilities ----------
  { make: r => ({ severity: 'info', category: 'Facilities',
    title: `Cocoa machine #${r.int(2, 7)} back in service`,
    detail: 'Marshmallow dispenser repaired. Whipped cream remains self-serve.' }) },
  { make: r => ({ severity: 'advisory', category: 'Facilities',
    title: 'Gingerbread Yard: icing spill',
    detail: `Royal icing on Walkway ${r.int(1, 6)}. Do not lick the walkway.` }) },
  { make: r => ({ severity: 'warning', category: 'Facilities',
    title: `Power flicker in Robotics Bay ${r.int(2, 6)}`,
    detail: `Elf electricians on site. ${r.pick(['Robot dinosaurs', 'Remote-control snowplows', 'Toy rocket ships'])} temporarily in nap mode.` }) },
  { make: () => ({ severity: 'info', category: 'Facilities',
    title: 'Great Hall fireplace restocked',
    detail: 'Toasty. Stocking-drying racks available on the left.' }) },
  { make: r => ({ severity: 'advisory', category: 'Facilities',
    title: 'Icicles over the main entrance',
    detail: `The biggest is ${r.int(3, 9)} feet long. Please use the side door until the Facilities crew trims them.` }) },
  { make: r => ({ severity: 'info', category: 'Facilities',
    title: `Dormitory ${r.pick(['A', 'B', 'C', 'D', 'E'])} heating upgraded`,
    detail: 'Elves may now sleep with only three blankets instead of seven.' }) },
  { make: r => ({ severity: 'advisory', category: 'Facilities',
    title: 'Squeaky floorboard in the Toy Vault',
    detail: `Located at step ${r.int(12, 98)}. Security says it is a feature, not a bug.` }) },
  { make: r => ({ severity: 'warning', category: 'Facilities',
    title: 'Ice Rink closed for resurfacing',
    detail: `Zamboni elf ${elf(r)} is on lap ${r.int(2, 30)}. Reopens in about ${minutes(r, 20, 50)}.` }) },

  // ---------- Kitchen ----------
  { make: r => ({ severity: 'info', category: 'Kitchen',
    title: `Fresh batch of ${r.pick(COOKIES)} out of the oven`,
    detail: `${n(r, 200, 1800)} cookies at the Cocoa Commissary. Limit ${r.int(2, 4)} per elf (honor system).` }) },
  { make: r => ({ severity: 'advisory', category: 'Kitchen',
    title: 'Marshmallow shortage at the Cocoa Commissary',
    detail: `Down to ${pct(r, 5, 20)} of stock. Mini marshmallows rationed; large ones for special occasions only.` }) },
  { make: r => ({ severity: 'warning', category: 'Kitchen',
    title: 'Fudge Foundry overflow',
    detail: `A vat ran over at ${r.pick(['Vat 2', 'Vat 4', 'the big vat'])}. Anyone with a spoon, report for cleanup.` }) },
  { make: r => ({ severity: 'info', category: 'Kitchen',
    title: `Soup of the day: ${r.pick(['tomato', 'potato leek', 'chicken noodle', 'butternut squash', 'mushroom barley'])}`,
    detail: `Mrs. Claus says it’s ${r.pick(['her best yet', 'extra cozy', 'a family recipe', 'great with crackers'])}.` }) },
  { when: morning, make: r => ({ severity: 'info', category: 'Kitchen',
    title: 'Pancake station open',
    detail: `${r.pick(['Gingerbread', 'Blueberry', 'Chocolate chip', 'Cranberry'])} pancakes until 10. Syrup is maple, not motor oil this time.` }) },

  // ---------- Mail ----------
  { make: r => ({ severity: 'warning', category: 'Mail',
    title: 'Mailroom flooded with letters',
    detail: `Inbound volume ${pct(r, 210, 420)} of normal. Volunteers needed in Mailroom 3 after lunch.` }) },
  { make: r => ({ severity: 'info', category: 'Mail',
    title: `Letter arrived written entirely in ${r.pick(['glitter glue', 'crayon', 'emoji', 'stickers', 'invisible ink'])}`,
    detail: `Translation team on it. Early read: ${r.pick(['a puppy', 'a robot', 'a bike', 'world peace', 'more snow'])}.` }) },
  { make: r => ({ severity: 'advisory', category: 'Mail',
    title: 'Letters with no return address',
    detail: `${n(r, 40, 400)} so far today. The Lists team will match them by handwriting.` }) },
  { make: r => ({ severity: 'info', category: 'Mail',
    title: `Drawings received: ${n(r, 1200, 9000)} this week`,
    detail: `${pct(r, 30, 60)} feature reindeer. Santa’s favorite is pinned above his desk.` }) },
  { when: offSeason, make: r => ({ severity: 'info', category: 'Mail',
    title: 'Thank-you notes pouring in',
    detail: `${n(r, 5000, 60000)} so far. Santa reads every one, slowly, with cocoa.` }) },

  // ---------- Sleigh ----------
  { make: r => ({ severity: 'advisory', category: 'Sleigh',
    title: `Sleigh bell #${r.int(2, 24)} slightly out of tune`,
    detail: 'Rings in B-flat instead of C. The Bell Tuning Loft is on it.' }) },
  { make: r => ({ severity: 'info', category: 'Sleigh',
    title: 'Runners waxed and buffed',
    detail: `Friction down ${pct(r, 8, 30)}. Test glide reached ${r.int(40, 95)} mph on Peppermint Hill.` }) },
  { make: r => ({ severity: 'warning', category: 'Sleigh',
    title: 'Navigation unit rebooting',
    detail: `It started routing through ${r.pick(['the Moon', 'the South Pole', 'a cookie jar', 'Saturn'])}. Back online in ${minutes(r, 5, 20)}.` }) },
  { make: r => ({ severity: 'info', category: 'Sleigh',
    title: `${r.pick(ROUTE_LEGS)} route leg re-planned`,
    detail: `Saves ${r.int(2, 14)} minutes on the big night thanks to a new tailwind map.` }) },

  // ---------- Security ----------
  { make: r => ({ severity: 'advisory', category: 'Security',
    title: `Visitor at the Main Gate: ${r.pick(ANIMALS)}`,
    detail: 'Offered cocoa and a map. Escort requested.' }) },
  { make: () => ({ severity: 'info', category: 'Security',
    title: 'Toy Vault combination changed',
    detail: 'New combination is not "1-2-2-5" this year. Please stop guessing.' }) },
  { make: r => ({ severity: 'warning', category: 'Security',
    title: 'Snowball fight spilled into the Toy Vault',
    detail: `${r.int(3, 14)} elves have been asked to find a more appropriate battlefield.` }) },
  { make: r => ({ severity: 'info', category: 'Security',
    title: 'Fence line patrol: all clear',
    detail: `Walked ${r.int(3, 9)} miles of candy-cane fence. Found one mitten, ${r.int(2, 6)} jingle bells and no surprises.` }) },

  // ---------- Notices ----------
  { make: r => ({ severity: 'info', category: 'Notice',
    title: 'Ugly sweater day is Friday',
    detail: `Bonus points for working lights. No live animals on sweaters, ${r.pick(['Pip', 'Ziggy', 'Pickle', 'Waffles'])}.` }) },
  { make: r => ({ severity: 'info', category: 'Notice',
    title: 'Lost & found',
    detail: `${r.pick(['One jingle bell', 'A left mitten', 'A tiny hammer', 'Half a gingerbread elf', 'Santa’s reading glasses (again)'])} found near ${r.pick(['the Hoof Spa', 'the Ribbon Mill', 'the Ice Rink', 'the Paint Shop'])}. Claim it at the Main Gate desk.` }) },
  { make: () => ({ severity: 'info', category: 'Notice',
    title: 'Penguin delegation visiting',
    detail: 'Guests from the South Pole touring the Workshop. Please do not ask about the long commute.' }) },
  { make: r => ({ severity: 'info', category: 'Notice',
    title: `Elf of the Week: ${elf(r)}`,
    detail: `For ${r.pick(['fixing Conveyor 3 with a candy cane', 'wrapping a bicycle with no gaps', 'teaching a reindeer to moonwalk', 'answering 600 letters in a day', 'finding Santa’s glasses (again)'])}.` }) },
  { make: r => ({ severity: 'info', category: 'Notice',
    title: `Carol of the day: "${r.pick(CAROLS)}"`,
    detail: 'Humming at your workstation is encouraged. Kazoos are not.' }) },
  { make: r => ({ severity: 'info', category: 'Notice',
    title: 'Workshop toy count update',
    detail: `${pct(r, 55, 97)} of this year’s toys are built, checked and ready for wrapping.` }) },
  { when: weekend, make: () => ({ severity: 'info', category: 'Notice',
    title: 'Weekend hours in effect',
    detail: 'Cocoa Commissary opens late. Pajamas acceptable in all common areas.' }) },
  { when: evening, make: r => ({ severity: 'info', category: 'Notice',
    title: 'Night shift sign-up open',
    detail: `${r.int(6, 40)} spots left on tonight’s wrapping crew. Snacks provided.` }) },
  { when: night, make: () => ({ severity: 'info', category: 'Notice',
    title: 'Quiet hours in effect',
    detail: 'Please jingle softly. Reindeer are sleeping.' }) },

  // ---------- Seasonal ----------
  { when: inSeason, make: (r, ctx) => ({ severity: 'info', category: 'Notice',
    title: `${ctx.daysLeft} sleeps to go`,
    detail: `${pct(r, 40, 95)} of elves report "excited". The rest report "very excited".` }) },
  { when: finalWeek, make: r => ({ severity: 'warning', category: 'Sleigh',
    title: `Magic bag at ${pct(r, 82, 98)} capacity`,
    detail: 'Bag engineers say it is bigger on the inside, but please fold the scarves.' }) },
  { when: finalWeek, make: () => ({ severity: 'advisory', category: 'Notice',
    title: 'All vacation requests on hold',
    detail: 'Every elf is needed until Christmas morning. Extra cookies for everyone.' }) },
  { when: isEve, make: r => ({ severity: 'warning', category: 'Sleigh',
    title: 'Flight plans filed with air traffic control',
    detail: `${n(r, 190, 200)} countries notified. Look up tonight.` }) },
  { when: isEve, make: r => ({ severity: 'advisory', category: 'Reindeer',
    title: 'Reindeer carb-loading underway',
    detail: `${n(r, 300, 900)} pounds of carrots served. Blitzen asked for seconds.` }) },
  { when: isChristmasDay, make: () => ({ severity: 'info', category: 'Notice',
    title: 'Mission complete!',
    detail: 'Every chimney visited. Santa is home and having a well-earned nap.' }) },
  { when: offSeason, make: r => ({ severity: 'info', category: 'Notice',
    title: 'Off-season maintenance underway',
    detail: `The sleigh is getting new ${r.pick(['runners', 'seat cushions', 'bells', 'cup holders'])}. Back in service by next season.` }) },
]
