import { HOLIDAY_TEMPLATES } from './feed-holiday'
import {
  type Ctx,
  type Template,
  ANIMALS, CAROLS, COLORS, COOKIES, COUNTRIES, PLACES, REGIONS, REINDEER, ROUTE_LEGS, TOYS, TRAINEE_REINDEER,
  daysPhrase, earlySeason, elf, evening, finalWeek, inSeason, isChristmasDay, isEve, midday, morning, n, night,
  offSeason, ordinal, pct, seasonProgress, weekend, ALL_PHASES, flightProgress,
} from './feed-words'

const ANYTIME = ALL_PHASES

/** "a" or "an" plus the word: "an emerald", "an 8-minute", "a 12-elf". */
function an(word: string | number): string {
  const w = String(word)
  const vowelSound = /^[aeiou]/i.test(w) || /^8/.test(w) || w === '11' || w === '18'
  return `${vowelSound ? 'an' : 'a'} ${w}`
}
function aYearOld(age: number): string {
  return `${an(age)}-year-old`
}

// Each template is one kind of activity. Most pick their wording from several
// options, so a single template produces many different lines.

const toys: Template[] = [
  {
    make: (r, ctx) => {
      const toy = r.pick(TOYS)
      return {
        who: elf(r), role: 'Senior Toymaker', icon: '🧸', department: 'Toys',
        what: `Finished a batch of ${n(r, 120, 4800)} ${toy}`,
        where: r.pick(PLACES.toys),
        why: `Puts the ${toy} quota at ${pct(r, 71, 99)} ${daysPhrase(ctx)}`,
        status: 'Complete',
      }
    },
  },
  {
    make: r => ({
      who: elf(r), role: 'Quality Inspector', icon: '🔍', department: 'Toys',
      what: r.pick([
        `Squeak-tested ${n(r, 300, 2200)} rubber ducks; ${r.int(2, 19)} rejected for "insufficient joy"`,
        `Bounce-tested ${n(r, 500, 4000)} rubber balls from the third-floor balcony`,
        `Shook ${n(r, 200, 1500)} snow globes to confirm a proper blizzard inside each`,
        `Rolled ${n(r, 300, 3000)} marbles down Ramp 7; all arrived with enthusiasm`,
        `Counted the pieces in ${n(r, 40, 400)} jigsaw puzzles. Twice. None missing`,
      ]),
      where: 'Quality Control Lab 2',
      why: r.pick([
        'Workshop Standard 12-B: every toy must delight on the first try',
        'No toy leaves the Pole without passing the Grin Test',
        'A missing puzzle piece on Christmas morning is unthinkable',
      ]),
      status: r.pick(['Complete', 'Testing'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Toy Engineer', icon: '🤖', department: 'Toys',
      what: `Debugged a robot dinosaur that only roars in ${r.pick(['Morse code', 'whisper mode', 'Latin', 'yodel', 'opera', 'pig latin'])}`,
      where: 'Robotics Bay 4',
      why: `Patch v1.${r.int(2, 9)} ships to all units before wrapping`,
      status: r.pick(['In progress', 'Testing'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Stuffing Technician', icon: '🐻', department: 'Toys',
      what: r.pick([
        `Hugged ${n(r, 200, 1500)} teddy bears to confirm maximum cuddliness`,
        `Stuffed ${n(r, 300, 2500)} plush ${r.pick(['narwhals', 'sloths', 'axolotls', 'penguins', 'unicorns', 'otters'])}`,
        `Sewed ${n(r, 100, 900)} button noses back on after an over-enthusiastic hug test`,
      ]),
      where: 'Plush Stuffing Floor',
      why: 'Each plush needs a passing hug score before it ships',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Train Set Foreman', icon: '🚂', department: 'Toys',
      what: `Ran ${r.int(40, 400)} model trains through the test loop; ${r.int(0, 3)} derailments`,
      where: 'the Wooden Toy Annex',
      why: 'Tracks must click together on the first try on Christmas morning',
      status: r.pick(['Complete', 'Testing'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Paint Shop Lead', icon: '🎨', department: 'Toys',
      what: r.pick([
        `Painted racing stripes on ${n(r, 300, 3000)} toy cars`,
        `Gave ${n(r, 100, 1200)} wooden soldiers their rosy cheeks`,
        `Hand-dotted freckles on ${n(r, 50, 600)} rag dolls`,
        `Repainted ${r.int(20, 200)} rocking horses after ${an(r.pick(COLORS))} paint mix-up`,
      ]),
      where: 'the Paint Shop',
      why: r.pick(['Paint must be dry 48 hours before wrapping', 'Non-toxic, kid-approved, elf-certified', 'Details matter: kids notice everything']),
      status: r.pick(['Complete', 'In progress'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Puzzle Cutter', icon: '🧩', department: 'Toys',
      what: `Cut ${n(r, 50, 600)} new jigsaw puzzles of ${r.pick(['the Northern Lights', 'a kitten in a mitten', 'the Workshop at dusk', 'Rudolph’s baby picture', 'a very large pizza'])}`,
      where: 'Puzzle Cutting Room',
      why: 'Family puzzle night is a Christmas week tradition in many homes',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Instrument Maker', icon: '🥁', department: 'Toys',
      what: r.pick([
        `Tuned ${n(r, 100, 800)} toy xylophones`,
        `Strung ${n(r, 80, 600)} ukuleles`,
        `Tested ${n(r, 50, 400)} drum kits (the Wrapping Wing has filed a noise complaint)`,
        `Checked every harmonica in Batch ${r.int(10, 99)} for wheeze`,
      ]),
      where: r.pick(['the Wooden Toy Annex', 'Toy Assembly Hall C']),
      why: 'Parents asked us to send quieter ones. We are considering it',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Toy Recall Officer', icon: '📢', department: 'Toys',
      what: `Pulled ${r.int(3, 40)} ${r.pick(TOYS)} from the line: ${r.pick(['too much glitter', 'giggled at the wrong time', 'one wheel spun backwards', 'smelled faintly of tuna'])}`,
      where: 'Quality Control Lab 2',
      why: 'Fixed units return to the line within the hour',
      status: r.pick(['Escalated', 'In progress', 'Complete'] as const),
    }),
  },
  {
    phases: ['build', 'afterglow'],
    when: offSeason,
    make: r => ({
      who: elf(r), role: 'Toy Designer', icon: '✏️', department: 'Toys',
      what: `Sketched ${r.int(5, 40)} ideas for next year, including a ${r.pick(['self-folding kite', 'pocket aurora', 'snowman that stays frozen indoors', 'bicycle for penguins'])}`,
      where: 'the Innovation Igloo',
      why: 'Next season’s toy line is chosen by spring',
      status: 'In progress',
    }),
  },
]

const reindeer: Template[] = [
  {
    make: r => ({
      who: r.pick(REINDEER), role: 'Reindeer, Flight Team', icon: '🦌', department: 'Reindeer',
      what: r.pick([
        `Logged ${an(r.int(12, 60))}-minute practice flight at ${r.int(2, 9)},${r.int(100, 999)} ft`,
        `Flew ${r.int(20, 80)} laps of the Workshop with a full training sack`,
        `Practiced ${r.int(10, 40)} rooftop touch-and-gos on the mock village`,
        `Completed a night-vision drill through the aurora`,
      ]),
      where: r.pick(PLACES.reindeer),
      why: `Building stamina for a ${r.int(30, 32)}-hour route around the world`,
      status: r.pick(['Complete', 'On track'] as const),
    }),
  },
  {
    make: r => ({
      who: 'Rudolph', role: 'Lead Navigation Reindeer', icon: '🔴', department: 'Reindeer',
      what: r.pick([
        `Nose brightness calibrated to ${n(r, 1100, 1650)} lumens`,
        `Practiced the "low beam" setting for ${r.pick(['foggy', 'sleepy', 'cloud-covered'])} neighborhoods`,
        'Signed autographs for the reindeer trainees',
        `Led a fog-navigation drill with ${r.int(2, 8)} trainees`,
      ]),
      where: r.pick(['the Hoof Spa', 'Flight Training Meadow', 'Runway 25-North']),
      why: 'Fog cuts visibility; Rudolph is the headlight',
      status: r.pick(['Testing', 'Complete'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Hoof Care Specialist', icon: '🧽', department: 'Reindeer',
      what: `Polished ${r.int(8, 36)} hooves and checked every shoe for ice grip`,
      where: 'the Hoof Spa',
      why: 'Rooftop landings on slick shingles need sure footing',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Lichen Chef', icon: '🌿', department: 'Reindeer',
      what: r.pick([
        `Served ${n(r, 40, 180)} lb of premium arctic lichen with a carrot garnish`,
        `Baked ${r.int(50, 300)} oat-and-apple reindeer biscuits`,
        'Introduced a new menu item: frosted moss crunch',
      ]),
      where: 'Lichen Pantry',
      why: 'Carb-loading the flight team ahead of the big night',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Antler Stylist', icon: '✨', department: 'Reindeer',
      what: `Buffed ${r.pick(REINDEER)}’s antlers to a ${r.pick(['mirror', 'satin', 'festive', 'show-ring'])} shine`,
      where: 'the Antler Salon',
      why: 'Antlers double as tinsel hangers for the parade',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: r.pick(TRAINEE_REINDEER), role: 'Reindeer Trainee', icon: '🦌', department: 'Reindeer',
      what: r.pick([
        `Achieved first liftoff: ${r.int(2, 14)} inches for ${r.int(1, 6)} seconds`,
        'Landed on the practice roof without sliding off. Mostly',
        `Passed the harness-fitting exam with a score of ${r.int(80, 100)}`,
        'Learned the difference between a chimney and a smokestack',
      ]),
      where: 'Flight Training Meadow',
      why: 'The reserve team must be ready in case anyone catches the sniffles',
      status: r.pick(['On track', 'In progress', 'Complete'] as const),
    }),
  },
  {
    make: r => {
      const [a, b] = [r.pick(REINDEER), r.pick(REINDEER)]
      return {
        who: elf(r), role: 'Harness Coordinator', icon: '🪢', department: 'Reindeer',
        what: a === b ? `Gave ${a} a well-earned rest day` : `Swapped ${a} and ${b} in the flight order after a coin toss`,
        where: 'the Reindeer Stables',
        why: 'Balancing the team keeps the sleigh flying straight',
        status: 'Complete',
      }
    },
  },
  {
    make: r => ({
      who: elf(r), role: 'Reindeer Veterinarian', icon: '🩺', department: 'Reindeer',
      what: `Completed the ${r.pick(['weekly', 'pre-flight', 'hoof-to-antler'])} checkup for ${r.pick(REINDEER)}: ${r.pick(['healthy and bouncy', 'fit as a fiddle', 'slightly too many cookies', 'excellent, demanded a treat'])}`,
      where: 'the Reindeer Stables',
      why: 'Every member of the team gets a checkup before the big night',
      status: 'Complete',
    }),
  },
  {
    when: night,
    make: r => ({
      who: r.pick(REINDEER), role: 'Reindeer, Flight Team', icon: '🌌', department: 'Reindeer',
      what: 'Flew a moonlit navigation drill under the Northern Lights',
      where: 'Runway 25-North',
      why: 'Real deliveries happen in the dark, so practice does too',
      status: 'Complete',
    }),
  },
]

const sleigh: Template[] = [
  {
    make: r => ({
      who: elf(r), role: 'Sleigh Mechanic', icon: '🛷', department: 'Sleigh',
      what: r.pick([
        'Re-greased the runners with peppermint-oil lubricant',
        'Replaced a sticky jingle bell on the left harness',
        'Swapped in a new cup holder for Santa’s cocoa',
        'Torqued the gift-bag tie-down straps',
        'Re-stitched the velvet seat cushion',
        `Updated the sleigh’s chimney-approach firmware to v${r.int(24, 26)}.${r.int(0, 12)}`,
        'Installed a heated steering rein',
        'Topped up the stardust reserve tank',
        'Adjusted the rear-view mirror (Santa likes to see the presents)',
      ]),
      where: r.pick(PLACES.sleigh),
      why: 'Sleigh must pass the pre-flight checklist before the dress rehearsal',
      status: r.pick(['Complete', 'In progress'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Bell Tuner', icon: '🔔', department: 'Sleigh',
      what: `Retuned ${r.int(12, 48)} sleigh bells to a perfect ${r.pick(['B-flat', 'G major', 'high C', 'jingle in E'])}`,
      where: 'the Bell Tuning Loft',
      why: 'Kids listening from bed deserve to hear the right note',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Sleigh Navigator', icon: '🧭', department: 'Sleigh',
      what: r.pick([
        `Loaded ${n(r, 1, 9)} million new rooftops into the sleigh GPS`,
        'Calibrated the compass (it points to Christmas, not north)',
        `Charted a new shortcut over the ${r.pick(ROUTE_LEGS)}`,
        'Tested the cloud-radar in a snow squall',
      ]),
      where: 'Navigation Deck',
      why: 'No wrong turns on Christmas Eve',
      status: r.pick(['Complete', 'Testing'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Runner Polisher', icon: '🪞', department: 'Sleigh',
      what: `Polished the runners for ${r.int(20, 90)} minutes until they reflected the aurora`,
      where: 'Runner Polishing Bay',
      why: 'Shiny runners slide off roofs more quietly',
      status: 'Complete',
    }),
  },
  {
    when: finalWeek,
    make: r => ({
      who: elf(r), role: 'Flight Director', icon: '📋', department: 'Sleigh',
      what: `Ran pre-flight checklist item ${r.int(12, 140)} of 147: ${r.pick(['bag knot secure', 'reins untangled', 'cookie crumb tray emptied', 'magic dust gauge reading FULL', 'Santa’s hat securely fastened'])}`,
      where: 'Sleigh Hangar 1',
      why: 'The full checklist must be signed before liftoff on the 24th',
      status: 'On track',
    }),
  },
  {
    when: isEve,
    make: r => ({
      who: elf(r), role: 'Launch Controller', icon: '🚀', department: 'Sleigh',
      what: r.pick(['Called the final go/no-go poll: GO from every station', 'Cleared Runway 25-North of snowmen', 'Started the liftoff countdown clock', 'Strapped in the last sack of presents']),
      where: 'Dispatch Control',
      why: 'Liftoff is tonight!',
      status: 'On track',
    }),
  },
]

const wrapping: Template[] = [
  {
    make: (r, ctx) => ({
      who: elf(r), role: 'Wrapping Supervisor', icon: '🎁', department: 'Wrapping',
      what: `Wrapped ${n(r, 2000, 19000)} presents this shift with ${n(r, 3, 40)} miles of ribbon`,
      where: r.pick(PLACES.wrapping),
      why: `Wrapping is ${Math.round(seasonProgress(ctx) * 100)}% complete for the ${r.pick(REGIONS)} route`,
      status: r.pick(['On track', 'In progress'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Tape Dispenser Operator', icon: '📏', department: 'Wrapping',
      what: r.pick([
        `Reported a tape-end-finding incident lasting ${r.int(2, 11)} minutes`,
        `Taped ${r.int(2, 7)} fingers together. Again`,
        `Changed ${r.int(40, 300)} tape rolls in a single shift`,
      ]),
      where: r.pick(PLACES.wrapping),
      why: 'Root cause: clear tape. Recommended fix: more patience',
      status: r.pick(['Escalated', 'Complete'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Bow Artisan', icon: '🎀', department: 'Wrapping',
      what: `Hand-tied ${n(r, 400, 3000)} bows in ${r.pick(COLORS)}`,
      where: 'Bow-Tying Mezzanine',
      why: 'Bows are the first thing a kid sees under the tree',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Gift Tag Calligrapher', icon: '🏷️', department: 'Wrapping',
      what: `Wrote ${n(r, 800, 9000)} gift tags in ${r.pick(['swirly script', 'very neat block letters', 'glitter pen', 'gold ink'])}`,
      where: 'Tag & Label Desk',
      why: 'Every present must say "From Santa" so nobody gets the wrong gift',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Odd-Shapes Specialist', icon: '📐', department: 'Wrapping',
      what: `Successfully wrapped ${r.pick(['a bicycle', 'a trampoline', 'a pony-sized teddy bear', 'a drum kit', 'a hula hoop', 'a very wiggly puppy bed'])} in ${r.int(4, 40)} minutes`,
      where: 'the Wrapping Wing',
      why: 'The hardest shapes go to the most experienced wrappers',
      status: r.pick(['Complete', 'Escalated'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Paper Roll Wrangler', icon: '🧻', department: 'Wrapping',
      what: `Unloaded ${n(r, 200, 3000)} rolls of ${r.pick(['snowflake', 'candy-stripe', 'reindeer', 'gingerbread', 'starry night', 'polka-dot'])} wrapping paper`,
      where: 'Paper Roll Storage',
      why: 'Every family gets a different pattern so the presents look special',
      status: 'Complete',
    }),
  },
]

const mail: Template[] = [
  {
    make: r => ({
      who: elf(r), role: 'Letter Sorter', icon: '✉️', department: 'Mail',
      what: `Sorted ${n(r, 8000, 90000)} letters to Santa from ${r.pick(COUNTRIES)}`,
      where: r.pick(PLACES.mail),
      why: `Top request in this batch: ${r.pick(TOYS)}`,
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Crayon Translator', icon: '🖍️', department: 'Mail',
      what: `Deciphered a crayon drawing from a ${r.int(3, 5)}-year-old in ${r.pick(COUNTRIES)}`,
      where: 'Wish-List Archive',
      why: `Consensus: it is either a ${r.pick(['pony', 'dragon', 'fire truck', 'unicorn', 'puppy', 'castle', 'rocket'])} or a very happy potato`,
      status: r.pick(['In progress', 'Escalated'] as const),
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Heartwarming Letters Desk', icon: '💌', department: 'Mail',
      what: r.pick([
        `Read a letter from ${r.pick(COUNTRIES)} asking Santa for nothing but a hug for Grandma`,
        `Found a letter that just says "Dear Santa, how are the reindeer?"`,
        `Logged a request for ${r.pick(['world peace', 'snow on Christmas', 'a sibling who shares', 'a day off for Mom and Dad'])}`,
        `Received a hand-drawn picture of Santa with ${r.int(3, 11)} arms (he loves it)`,
      ]),
      where: 'Wish-List Archive',
      why: 'The best letters get pinned to the Great Hall wall',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Postal Liaison', icon: '📮', department: 'Mail',
      what: `Received ${n(r, 3, 40)} sacks of letters by ${r.pick(['snowmobile', 'dogsled', 'carrier owl', 'very determined penguin', 'cargo plane'])}`,
      where: 'Chimney Post Annex',
      why: `Mail volume is up ${r.int(5, 60)}% from yesterday`,
      status: r.pick(['On track', 'Delayed'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Reply Writer', icon: '✍️', department: 'Mail',
      what: `Mailed ${n(r, 500, 6000)} replies from Santa, each with a ${r.pick(['reindeer sticker', 'candy cane', 'gold star', 'snowflake stamp'])}`,
      where: 'the Letter Sorting Office',
      why: 'Every child who writes gets a letter back',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Email Inbox Elf', icon: '💻', department: 'Mail',
      what: `Cleared ${n(r, 10000, 200000)} emails to santa@northpole, including ${r.int(2, 40)} with ${r.pick(['too many emoji', 'a PowerPoint deck', 'spreadsheets ranked by priority', 'voice memos of singing'])}`,
      where: 'the Email-to-Santa Server Room',
      why: 'Digital wishes go on the same list as paper ones',
      status: 'Complete',
    }),
  },
  {
    phases: ['build', 'afterglow'],
    when: offSeason,
    make: r => ({
      who: elf(r), role: 'Thank-You Note Sorter', icon: '🙏', department: 'Mail',
      what: `Sorted ${n(r, 2000, 40000)} thank-you notes from kids in ${r.pick(COUNTRIES)}`,
      where: 'the Letter Sorting Office',
      why: 'Santa reads every one in January with a cup of cocoa',
      status: 'Complete',
    }),
  },
]

const lists: Template[] = [
  {
    make: r => ({
      who: elf(r), role: 'List Auditor', icon: '📜', department: 'Lists',
      what: `Checked the list twice for ZIP codes starting with ${r.int(0, 9)}${r.int(0, 9)}`,
      where: r.pick(PLACES.lists),
      why: `Nice-list rate holding at ${r.int(96, 99)}.${r.int(0, 9)}%`,
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Behavior Analyst', icon: '📊', department: 'Lists',
      what: `Moved ${n(r, 120, 3400)} kids from "borderline" to "nice" after late-season good deeds`,
      where: r.pick(PLACES.lists),
      why: r.pick([
        'Shared toys, made beds, and at least one heroic sibling truce',
        'Ate their vegetables without negotiating',
        'Helped a neighbor shovel snow',
        'Said thank you to the bus driver every single day',
      ]),
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Good Deed Spotter', icon: '👀', department: 'Lists',
      what: r.pick([
        `Logged a kid in ${r.pick(COUNTRIES)} who let their little sister pick the movie`,
        `Recorded ${n(r, 1000, 20000)} "please"s and "thank you"s this hour`,
        `Spotted ${aYearOld(r.int(5, 11))} cleaning their room without being asked (verified twice)`,
        `Noted a class in ${r.pick(COUNTRIES)} that made cards for a nursing home`,
      ]),
      where: 'the Checking-It-Twice Office',
      why: 'Every kind act counts toward the Nice List',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Duplicate Detector', icon: '🧮', department: 'Lists',
      what: `Merged ${n(r, 50, 900)} duplicate entries for kids who wrote ${r.pick(['twice', 'three times', 'once from each grandparent’s house'])}`,
      where: 'the Naughty-or-Nice Data Center',
      why: 'Nobody gets two of the same present by accident',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Data Center Technician', icon: '🖥️', department: 'Lists',
      what: r.pick([
        `Backed up the Nice List to ${r.int(3, 9)} snow-proof drives`,
        'Replaced a fan in Server Rack 12 (it was full of tinsel)',
        `Ran the list through the double-check algorithm in ${r.int(2, 40)} minutes`,
      ]),
      where: 'the Naughty-or-Nice Data Center',
      why: 'Checking it twice requires excellent uptime',
      status: r.pick(['Complete', 'In progress'] as const),
    }),
  },
]

const kitchen: Template[] = [
  {
    make: r => ({
      who: 'Mrs. Claus', role: 'Chief Operating Officer', icon: '🤶', department: 'Kitchen',
      what: `Pulled ${n(r, 24, 96)} trays of ${r.pick(COOKIES)} from the oven`,
      where: r.pick(PLACES.kitchen),
      why: 'Night-shift morale is directly proportional to cookie supply',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Cocoa Barista', icon: '☕', department: 'Kitchen',
      what: r.pick([
        `Poured ${n(r, 300, 2400)} hot cocoas with ${n(r, 4000, 50000)} mini marshmallows`,
        `Introduced a ${r.pick(['peppermint mocha', 'gingerbread latte', 'candy-cane cocoa', 'maple snow cream'])} special`,
        `Sculpted ${r.int(40, 300)} whipped-cream snowmen on top of cocoas`,
      ]),
      where: 'the Cocoa Commissary',
      why: 'Warm hands tie better bows',
      status: 'Complete',
    }),
  },
  {
    make: (r, ctx) => ({
      who: elf(r), role: 'Gingerbread Architect', icon: '🏠', department: 'Kitchen',
      what: `Finished floor ${Math.max(1, Math.round(seasonProgress(ctx) * 12))} of 12 on the gingerbread ${r.pick(['castle', 'replica of the Workshop'])}`,
      where: 'Gingerbread Construction Yard',
      why: 'Centerpiece for the Christmas Eve send-off party',
      status: r.pick(['On track', 'Delayed'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Fudge Foundry Operator', icon: '🍫', department: 'Kitchen',
      what: `Poured ${n(r, 100, 900)} lb of ${r.pick(['peppermint', 'maple walnut', 'triple chocolate', 'eggnog', 'caramel swirl'])} fudge`,
      where: 'the Fudge Foundry',
      why: 'Stocking stuffers need something sweet',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Cookie Taste Tester', icon: '🍪', department: 'Kitchen',
      what: `Taste-tested ${r.int(12, 80)} ${r.pick(COOKIES)} for "quality reasons"`,
      where: 'Cookie Test Kitchen',
      why: r.pick(['Rated a perfect 10. Requested a re-test', 'Results inconclusive. More testing required', 'Approved for the Christmas Eve buffet']),
      status: r.pick(['Testing', 'Complete'] as const),
    }),
  },
  {
    phases: ANYTIME,
    when: morning,
    make: r => ({
      who: elf(r), role: 'Breakfast Cook', icon: '🥞', department: 'Kitchen',
      what: `Flipped ${n(r, 800, 6000)} ${r.pick(['snowflake pancakes', 'gingerbread waffles', 'cinnamon French toast sticks', 'candy-cane crepes'])} for the morning shift`,
      where: 'Mrs. Claus’s Kitchen',
      why: 'Elves work best on a full stomach',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    when: midday,
    make: r => ({
      who: elf(r), role: 'Lunch Lady Elf', icon: '🥣', department: 'Kitchen',
      what: `Ladled ${n(r, 500, 4000)} bowls of ${r.pick(['tomato soup', 'mac and cheese', 'chicken noodle soup', 'veggie chili'])}`,
      where: 'Mrs. Claus’s Kitchen',
      why: 'Lunch break is 30 minutes. Second helpings are encouraged',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    when: evening,
    make: r => ({
      who: 'Mrs. Claus', role: 'Chief Operating Officer', icon: '🍲', department: 'Kitchen',
      what: `Served a ${r.pick(['roast vegetable', 'shepherd’s pie', 'spaghetti', 'stew and dumplings'])} supper to ${n(r, 600, 3000)} elves`,
      where: 'the Great Hall',
      why: 'Family dinner keeps the Workshop running',
      status: 'Complete',
    }),
  },
]

const logistics: Template[] = [
  {
    make: r => ({
      who: elf(r), role: 'Route Planner', icon: '🗺️', department: 'Logistics',
      what: `Optimized the ${r.pick(ROUTE_LEGS)} leg, saving ${r.int(3, 41)} seconds`,
      where: 'the Route Planning Room',
      why: 'Every second saved is another stocking filled',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Chimney Surveyor', icon: '🏭', department: 'Logistics',
      what: `Logged ${n(r, 200, 9000)} new chimneys and ${n(r, 50, 2000)} "we don’t have a chimney" homes`,
      where: 'Chimney Mapping Office',
      why: 'No-chimney homes get the Magic Front Door protocol',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Warehouse Lead', icon: '📦', department: 'Logistics',
      what: `Loaded ${n(r, 10000, 250000)} presents into the ${r.pick(['A-to-F', 'G-to-M', 'N-to-S', 'T-to-Z'])} bag compartments`,
      where: 'Present Warehouse 7',
      why: 'The magic bag is bigger on the inside, but it still needs organizing',
      status: 'In progress',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Time-Zone Coordinator', icon: '🌍', department: 'Logistics',
      what: `Synced all ${r.int(38, 39)} time zones to the North Pole Master Clock`,
      where: 'Time-Zone Operations',
      why: 'Santa starts at the International Date Line and chases midnight west',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Stocking Inspector', icon: '🧦', department: 'Logistics',
      what: `Measured ${n(r, 500, 8000)} stocking-hanging hooks via the Magic Window`,
      where: 'Dispatch Control',
      why: 'Determines how many oranges and candy canes fit in each one',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Cookie Forecaster', icon: '📈', department: 'Logistics',
      what: `Projected ${n(r, 400, 900)} million cookies left out this year, ${pct(r, 8, 30)} with milk`,
      where: 'Dispatch Control',
      why: 'Santa paces himself. Mostly',
      status: 'On track',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Pet Diplomat', icon: '🐕', department: 'Logistics',
      what: `Mapped ${n(r, 2000, 40000)} homes with ${r.pick(['dogs', 'cats who guard trees', 'parrots who talk', 'hamsters on night shift'])}`,
      where: 'Chimney Mapping Office',
      why: 'Santa carries treats so every pet stays calm and quiet',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Snow Forecaster', icon: '🌨️', department: 'Logistics',
      what: `Predicted a white Christmas for ${pct(r, 20, 70)} of the ${r.pick(REGIONS)} route`,
      where: 'Dispatch Control',
      why: 'Snowy rooftops need the grippy landing skids',
      status: r.pick(['On track', 'In progress'] as const),
    }),
  },
]

const morale: Template[] = [
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Choir Director', icon: '🎶', department: 'Morale',
      what: `Led ${an(r.int(12, 140))}-elf rendition of "${r.pick(CAROLS)}"`,
      where: r.pick(PLACES.morale),
      why: 'Christmas spirit levels must stay above 9,000',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Snowball Referee', icon: '❄️', department: 'Morale',
      what: `Officiated a snowball fight: ${r.pick(['Wrapping', 'Kitchen', 'Mailroom'])} ${r.int(3, 21)}, ${r.pick(['Toymakers', 'Reindeer Crew', 'Logistics'])} ${r.int(3, 21)}`,
      where: 'the Snowball Courtyard',
      why: 'Mandatory fun break (Workshop Policy 4.2)',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: 'Santa Claus', role: 'Chief Executive Elf', icon: '🎅', department: 'Morale',
      what: r.pick([
        'Walked the floor and handed out candy canes',
        'Tried on the new red suit (fit: jolly)',
        'Practiced "Ho ho ho" at three volumes',
        `Signed ${r.int(200, 900)} "Nice List" certificates`,
        'Took a power nap in the big armchair',
        'Reviewed the route plan with the reindeer team',
        'Answered a phone call from a very polite 6-year-old',
        'Polished his boots until they squeaked',
        'Combed and fluffed the beard (official grooming log updated)',
        `Read ${r.int(20, 120)} letters out loud to the Mailroom`,
        'Practiced squeezing down a test chimney',
        'Taste-tested the cookies. Twice. For safety',
      ]),
      where: r.pick(['the Great Hall', 'Santa’s Study', 'Toy Assembly Hall B', 'the Reindeer Stables', 'Dispatch Control']),
      why: r.pick(['Leadership by walking around (and occasionally napping)', 'The big guy likes to stay hands-on', 'Elves say it is the highlight of their shift']),
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Ice Rink Attendant', icon: '⛸️', department: 'Morale',
      what: `Zamboni’d the rink for ${r.int(30, 200)} skating elves (${r.int(0, 12)} graceful falls)`,
      where: 'the Ice Rink',
      why: 'Skating breaks keep the night shift limber',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Employee of the Hour Committee', icon: '🏆', department: 'Morale',
      what: `Named ${elf(r)} Elf of the Hour for ${r.pick(['wrapping a bicycle in record time', 'fixing Conveyor 3 with a candy cane', 'finding the missing reindeer harness', 'cheering up the Mailroom'])}`,
      where: 'the Great Hall',
      why: 'Prize: a golden jingle bell and first pick of cookies',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Ugly Sweater Judge', icon: '🧶', department: 'Morale',
      what: `Judged ${r.int(20, 200)} sweaters; winner featured ${r.pick(['working lights', 'a 3D reindeer', 'real jingle bells', 'a tiny built-in speaker playing carols'])}`,
      where: 'the Great Hall',
      why: 'The trophy is, of course, an even uglier sweater',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Storyteller', icon: '📖', department: 'Morale',
      what: `Read "${r.pick(['The Night Before Christmas', 'The Elf Who Lost Their Hat', 'Rudolph’s First Flight', 'How the Workshop Got Its Name'])}" to ${r.int(20, 160)} elves`,
      where: 'Elf Break Room',
      why: 'Story time is the most popular break on the calendar',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    when: weekend,
    make: r => ({
      who: elf(r), role: 'Weekend Fun Coordinator', icon: '🛝', department: 'Morale',
      what: r.pick([
        `Organized a sledding race down Peppermint Hill (${r.int(20, 120)} entrants)`,
        `Hosted a snowman-building contest; winner was ${r.int(8, 20)} feet tall`,
        'Screened a holiday movie with extra-buttery popcorn',
        `Ran a cookie-decorating class for ${r.int(15, 80)} elves`,
      ]),
      where: r.pick(PLACES.morale),
      why: 'Weekend shifts come with weekend fun',
      status: 'Complete',
    }),
  },
  {
    when: night,
    make: r => ({
      who: elf(r), role: 'Night Shift Captain', icon: '🌙', department: 'Morale',
      what: `Brought warm cookies and a lullaby playlist to ${n(r, 40, 400)} night-shift elves`,
      where: r.pick(PLACES.toys),
      why: 'The night shift builds while the world sleeps',
      status: 'Complete',
    }),
  },
  {
    phases: ['christmas'],
    when: isChristmasDay,
    make: r => ({
      who: elf(r), role: 'Party Planner', icon: '🥳', department: 'Morale',
      what: r.pick(['Kicked off the Workshop Christmas Day party', 'Handed out elf-sized presents to every elf', 'Started the reindeer games tournament']),
      where: 'the Great Hall',
      why: 'Mission accomplished! Merry Christmas!',
      status: 'Complete',
    }),
  },
]

const security: Template[] = [
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Toy Vault Guard', icon: '🛡️', department: 'Security',
      what: `Caught ${an(r.pick(ANIMALS))} near ${r.pick(PLACES.security)}`,
      where: r.pick(PLACES.security),
      why: 'Released unharmed with a cookie. Perimeter secure',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Surprise Protection Officer', icon: '🤫', department: 'Security',
      what: r.pick([
        `Blocked ${n(r, 3, 60)} attempts to peek at the Present Warehouse`,
        `Confiscated ${r.int(2, 20)} pairs of binoculars pointed at the Toy Vault`,
        'Reminded a nosy snowman that presents are a surprise',
      ]),
      where: 'the Toy Vault',
      why: 'Surprises are a protected Christmas resource',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Gate Greeter', icon: '🚪', department: 'Security',
      what: `Checked in ${r.pick(['a delegation of South Pole penguins', 'the Tooth Fairy (just visiting)', 'a reporter from the Arctic Times', 'the Easter Bunny’s cousin', `${r.int(4, 30)} visiting snow-plow drivers`])}`,
      where: 'the Main Gate',
      why: 'All visitors get a candy-cane badge and a strict "no peeking" briefing',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Watchtower Lookout', icon: '🔭', department: 'Security',
      what: r.pick([
        `Spotted the aurora at ${r.int(2, 9)}/10 brightness`,
        `Counted ${n(r, 10, 400)} shooting stars (wishes forwarded to the Mailroom)`,
        'Waved at a passing airplane; the pilot waved back',
      ]),
      where: 'Workshop Watchtower',
      why: 'Clear skies mean clear flying',
      status: 'Complete',
    }),
  },
]

const rnd: Template[] = [
  {
    make: r => ({
      who: elf(r), role: 'Magic Dust Chemist', icon: '🧪', department: 'R&D',
      what: r.pick([
        `Brewed a fresh batch of reindeer flight dust (${r.int(2, 30)} lb)`,
        `Tested a new formula that makes reindeer ${pct(r, 2, 15)} quieter on landing`,
        'Created a dust that smells like fresh pine (accidentally)',
        `Measured sparkle levels at ${n(r, 700, 999)} twinkles per gram`,
      ]),
      where: 'Magic Dust Lab',
      why: 'Without flight dust, the sleigh is just a very nice wagon',
      status: r.pick(['Testing', 'Complete', 'In progress'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Aerodynamics Engineer', icon: '🌬️', department: 'R&D',
      what: `Ran ${r.int(10, 80)} wind-tunnel tests on a new ${r.pick(['sleigh tail fin', 'hat with chin strap', 'aerodynamic present bag', 'beard net'])}`,
      where: 'Wind Tunnel 3',
      why: `Could save ${r.int(1, 9)} minutes over the ${r.pick(ROUTE_LEGS)}`,
      status: 'Testing',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Prototype Tinkerer', icon: '🔧', department: 'R&D',
      what: `Built a prototype ${r.pick(['self-wrapping present', 'cookie-sensing radar', 'shrink-ray for tight chimneys', 'reindeer GPS collar', 'snow-melting boot heater', 'pair of quiet-step slippers for Santa'])}`,
      where: 'the Prototype Shed',
      why: r.pick(['Promising! Needs more tests', 'Exploded into glitter. Back to the drawing board', 'Santa wants one for his birthday']),
      status: r.pick(['Testing', 'Delayed', 'In progress'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Time-Stretch Physicist', icon: '⏳', department: 'R&D',
      what: `Extended Christmas Eve’s magic window by ${r.int(2, 30)} milliseconds in a lab test`,
      where: 'the Innovation Igloo',
      why: 'This is how Santa gets to every house in one night',
      status: 'Testing',
    }),
  },
]

const facilities: Template[] = [
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Snow Removal Crew', icon: '🚜', department: 'Facilities',
      what: `Plowed ${r.int(2, 30)} miles of walkways after ${r.int(2, 40)} inches of fresh snow`,
      where: 'Snow Removal Depot',
      why: 'Toy carts need clear paths between workshops',
      status: r.pick(['Complete', 'In progress'] as const),
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Boiler Room Engineer', icon: '🔥', department: 'Facilities',
      what: `Stoked the Workshop furnace to a toasty ${r.int(68, 74)}°F`,
      where: 'the Boiler Room',
      why: 'Cold fingers make crooked bows',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Lantern Keeper', icon: '🏮', department: 'Facilities',
      what: `Replaced ${r.int(20, 400)} twinkle bulbs on the ${r.pick(['Workshop roof', 'Great Hall tree', 'candy-cane fence', 'stable doors'])}`,
      where: r.pick(['Workshop Roof', 'the Lantern Workshop']),
      why: 'The Workshop must be visible from space (it is a tradition)',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Icicle Inspector', icon: '🧊', department: 'Facilities',
      what: `Trimmed ${r.int(20, 300)} icicles over doorways; the longest was ${r.int(3, 14)} feet`,
      where: 'Workshop Roof',
      why: 'Safety first, then sparkle',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Dormitory Manager', icon: '🛏️', department: 'Facilities',
      what: `Fluffed ${n(r, 200, 2000)} pillows and restocked ${n(r, 100, 900)} pairs of fuzzy socks`,
      where: 'the Elf Dormitories',
      why: 'Well-rested elves make fewer tape mistakes',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Conveyor Mechanic', icon: '⚙️', department: 'Facilities',
      what: `Freed Conveyor ${r.int(1, 9)} from a jam caused by ${r.pick(['a runaway slinky', 'a nap-taking elf', 'one very large teddy bear', 'a pile of bouncy balls', 'spilled cocoa'])}`,
      where: r.pick(PLACES.toys),
      why: `Line back to full speed after ${r.int(3, 25)} minutes`,
      status: r.pick(['Complete', 'Delayed'] as const),
    }),
  },
]

const comms: Template[] = [
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'North Pole Gazette Reporter', icon: '📰', department: 'Comms',
      what: `Filed a story: "${r.pick([
        'Elf Breaks Record for Most Bows in an Hour',
        'Reindeer Trainee Achieves First Liftoff',
        'Cookie Supply Reaches All-Time High',
        'Mrs. Claus Unveils Secret Fudge Recipe',
        'Mystery of the Missing Mitten Solved',
        'Penguins Visit, Ask Many Questions',
      ])}"`,
      where: 'North Pole Gazette Newsroom',
      why: 'Every elf gets a copy with breakfast',
      status: 'Complete',
    }),
  },
  {
    phases: ANYTIME,
    make: r => ({
      who: elf(r), role: 'Radio DJ, WPOLE 90.0', icon: '📻', department: 'Comms',
      what: `Played "${r.pick(CAROLS)}" for the ${ordinal(r.int(2, 40))} time today by request`,
      where: 'the Broadcast Booth',
      why: 'Workshop radio keeps every hall in the holiday spirit',
      status: 'Complete',
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Video Call Producer', icon: '🎥', department: 'Comms',
      what: `Set up ${r.int(4, 40)} video calls between Santa and ${r.pick(['school classrooms', 'children’s hospitals', 'scout troops', 'libraries'])}`,
      where: 'Santa’s Study',
      why: 'Santa makes time for as many kids as he can',
      status: r.pick(['Complete', 'On track'] as const),
    }),
  },
  {
    make: r => ({
      who: elf(r), role: 'Signal Tower Technician', icon: '📡', department: 'Comms',
      what: `Boosted the Workshop signal tower to ${r.int(80, 100)}% strength`,
      where: 'the Radio Tower',
      why: 'Clear radio from the sleigh on Christmas Eve is a must',
      status: 'Complete',
    }),
  },
  {
    when: inSeason,
    make: (r, ctx) => ({
      who: elf(r), role: 'Countdown Announcer', icon: '📣', department: 'Comms',
      what: `Announced over the loudspeaker: "${ctx.daysLeft === 1 ? 'One sleep left, everybody!' : `${ctx.daysLeft} sleeps to go!`}"`,
      where: 'the Broadcast Booth',
      why: r.pick(['The cheering could be heard in Mailroom 3', 'Followed by a round of jingle bells', 'Every elf picked up the pace']),
      status: 'On track',
    }),
  },
  {
    when: earlySeason,
    make: r => ({
      who: elf(r), role: 'Advent Calendar Keeper', icon: '📅', department: 'Comms',
      what: `Opened today’s door on the giant advent calendar: ${r.pick(['a tiny reindeer', 'a chocolate star', 'a jingle bell', 'a paper snowflake', 'a candy cane'])}`,
      where: 'the Great Hall',
      why: 'The whole Workshop counts down together',
      status: 'Complete',
    }),
  },
]

export const TEMPLATES: Template[] = [
  ...toys,
  ...reindeer,
  ...sleigh,
  ...wrapping,
  ...mail,
  ...lists,
  ...kitchen,
  ...logistics,
  ...morale,
  ...security,
  ...rnd,
  ...facilities,
  ...comms,
  ...HOLIDAY_TEMPLATES,
]

