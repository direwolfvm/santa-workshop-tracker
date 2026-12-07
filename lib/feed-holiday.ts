import {
  type Template,
  COOKIES, COUNTRIES, REINDEER, ROUTE_LEGS, TOYS, TRAINEE_REINDEER,
  elf, flightProgress, formatMillions, n, pct,
} from './feed-words'

// Feed items for the big night and after: the flight itself (6 pm Christmas
// Eve to 9 am Christmas morning), Christmas Day at home, and the afterglow
// (Dec 26 to Jan 6). See phaseOf in feed-words.

/** Presents delivered so far tonight, in millions, rising through the night. */
function delivered(progress: number, jitter: number): number {
  return Math.round(progress * 2_200 * (0.97 + jitter * 0.06))
}

const flight: Template[] = [
  { phases: ['flight'], make: (r, ctx) => ({
    who: elf(r), role: 'Santa Tracker', icon: '📡', department: 'Logistics',
    what: r.pick([
      `Sleigh is over the ${r.pick(ROUTE_LEGS)}; ${formatMillions(delivered(flightProgress(ctx), r.next()))} presents delivered so far`,
      `Santa just left ${r.pick(COUNTRIES)} with a cookie in each hand`,
      `Speed check: ${n(r, 1500, 6500)} miles per second between rooftops, steady`,
      `Route is ${Math.round(flightProgress(ctx) * 100)}% complete and right on schedule`,
    ]),
    where: 'Dispatch Control',
    why: 'Kids, it is time to go to sleep!',
    status: 'On track',
  }) },
  { phases: ['flight'], make: (r, ctx) => ({
    who: elf(r), role: 'Cookie Counter', icon: '🍪', department: 'Logistics',
    what: `Logged ${formatMillions(Math.round(flightProgress(ctx) * 900 * (0.9 + r.next() * 0.2)))} cookies eaten so far tonight; favorite: ${r.pick(COOKIES)}`,
    where: 'Dispatch Control',
    why: r.pick(['Santa says thank you for every single one', 'He is pacing himself. Mostly', 'The sleigh has a weight limit, technically']),
    status: 'In progress',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Milk & Carrot Monitor', icon: '🥕', department: 'Reindeer',
    what: r.pick([
      `Counted ${n(r, 40, 400)} thousand carrots left out for the reindeer in the last hour`,
      `${r.pick(REINDEER)} asked for a carrot break over ${r.pick(COUNTRIES)}; request approved`,
      `Reported ${pct(r, 60, 90)} of homes left milk; ${pct(r, 5, 20)} left hot cocoa`,
    ]),
    where: 'Dispatch Control',
    why: 'A well-fed team flies faster',
    status: 'On track',
  }) },
  { phases: ['flight'], make: r => ({
    who: 'Rudolph', role: 'Lead Navigation Reindeer', icon: '🔴', department: 'Reindeer',
    what: r.pick([
      `Switched to high beam through fog over the ${r.pick(ROUTE_LEGS)}`,
      `Nose brightness holding at ${pct(r, 96, 100)}`,
      'Spotted a rooftop with a "Welcome Santa" sign written in the snow',
    ]),
    where: 'Somewhere over the world',
    why: 'Leading the way, as always',
    status: 'On track',
  }) },
  { phases: ['flight'], make: (r, ctx) => ({
    who: elf(r), role: 'Magic Bag Monitor', icon: '🎒', department: 'Sleigh',
    what: `Magic bag is ${Math.max(2, Math.round((1 - flightProgress(ctx)) * 100))}% full and still bigger on the inside`,
    where: 'Sleigh telemetry',
    why: r.pick(['Every present is right where it should be', 'The scarves are folded, as requested', 'Refill stops are not needed this year']),
    status: 'On track',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Time-Zone Coordinator', icon: '🕛', department: 'Logistics',
    what: `Midnight just reached ${r.pick(COUNTRIES)}; Santa is right behind it`,
    where: 'Time-Zone Operations',
    why: 'Santa chases midnight west around the world',
    status: 'On track',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Chimney Count Clerk', icon: '🏠', department: 'Logistics',
    what: r.pick([
      `Ticked off ${n(r, 200, 900)} thousand chimneys in the last 10 minutes`,
      `Used the Magic Front Door at ${n(r, 40, 300)} thousand homes with no chimney`,
      `Logged ${n(r, 2, 40)} thousand homes where the kids were (almost) asleep`,
    ]),
    where: 'Chimney Mapping Office',
    why: 'Every home on the Nice List gets a visit',
    status: 'In progress',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Sleigh Radio Operator', icon: '📻', department: 'Comms',
    what: r.pick([
      'Radio check with the sleigh: "Ho ho ho, loud and clear"',
      `Relayed a tailwind report over the ${r.pick(ROUTE_LEGS)}`,
      'Passed along a message from Mrs. Claus: "Wear your scarf"',
    ]),
    where: 'the Radio Tower',
    why: 'Mission control stays in touch all night',
    status: 'On track',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Weather Watcher', icon: '🌨️', department: 'Logistics',
    what: `Spotted ${r.pick(['snow squalls', 'a strong headwind', 'thick fog', 'clear skies'])} ahead over the ${r.pick(ROUTE_LEGS)}`,
    where: 'Dispatch Control',
    why: 'Santa gets every update before he needs it',
    status: 'On track',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Pet Diplomat', icon: '🐶', department: 'Logistics',
    what: `Confirmed ${n(r, 10, 90)} thousand dogs received a treat and stayed quiet`,
    where: 'Dispatch Control',
    why: 'Nobody wakes the house on Christmas Eve',
    status: 'Complete',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Watch Party Host', icon: '📺', department: 'Morale',
    what: `${n(r, 2000, 6000)} elves cheering at the tracker screen in the Great Hall`,
    where: 'the Great Hall',
    why: 'The best night of the year to be an elf',
    status: 'In progress',
  }) },
  { phases: ['flight'], make: r => ({
    who: 'Mrs. Claus', role: 'Chief Operating Officer', icon: '🤶', department: 'Kitchen',
    what: r.pick(['Kept a pot of cocoa warm for Santa’s return', 'Set the table for the Christmas feast', 'Baked a welcome-home cake for the reindeer (carrot, of course)']),
    where: 'Mrs. Claus’s Kitchen',
    why: 'Someone has to look after the people who look after everyone',
    status: 'In progress',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Last-Minute Gift Elf', icon: '🎁', department: 'Wrapping',
    what: `Wrapped a present for a late letter from ${r.pick(COUNTRIES)} and sent it by express reindeer`,
    where: 'the Wrapping Wing',
    why: 'No letter goes unanswered, even a late one',
    status: 'Complete',
  }) },
  { phases: ['flight'], make: r => ({
    who: elf(r), role: 'Runway Crew Chief', icon: '🛬', department: 'Facilities',
    what: r.pick(['Swept Runway 25-North for the morning landing', 'Lit the landing lanterns for Santa’s return', 'Set out warm blankets for the reindeer']),
    where: 'Runway 25-North',
    why: 'Touchdown is due at 9 am',
    status: 'In progress',
  }) },
]

const christmasDay: Template[] = [
  { phases: ['christmas'], make: r => ({
    who: 'Santa', role: 'Chief Gift Officer', icon: '🎅', department: 'Sleigh',
    what: r.pick([
      'Landed safely at the Workshop, waving to every elf',
      'Signed the flight log: "Every home visited. Best night ever."',
      'Said thank you to every elf, one at a time',
    ]),
    where: 'Runway 25-North',
    why: 'Mission accomplished! Merry Christmas!',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Reindeer Rubdown Team', icon: '🦌', department: 'Reindeer',
    what: `Gave ${r.pick(REINDEER)} a warm rubdown and ${n(r, 10, 40)} carrots`,
    where: 'the Reindeer Stables',
    why: 'The team flew all night and earned a long rest',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Sleigh Cleaner', icon: '🧹', department: 'Sleigh',
    what: r.pick([
      `Vacuumed ${n(r, 3, 30)} pounds of cookie crumbs out of the sleigh`,
      'Found one lost mitten and a note that says "thank you, Santa" in the sleigh',
      'Shook out the empty magic bag; one candy cane fell out',
    ]),
    where: 'Sleigh Hangar 1',
    why: 'The sleigh rests clean all year',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: 'Mrs. Claus', role: 'Chief Operating Officer', icon: '🍗', department: 'Kitchen',
    what: r.pick(['Pulled the Christmas roast from the oven', 'Set out 12 kinds of pudding for the feast', 'Served a stack of Christmas morning pancakes']),
    where: 'Mrs. Claus’s Kitchen',
    why: 'The whole Workshop feasts together today',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Gift Exchange Organizer', icon: '🎁', department: 'Morale',
    what: `Ran the elf gift exchange: ${n(r, 3000, 9000)} presents swapped`,
    where: 'the Great Hall',
    why: 'Elves get presents too!',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Reindeer Games Referee', icon: '🏆', department: 'Morale',
    what: `${r.pick(TRAINEE_REINDEER)} won the ${r.pick(['snow-angel contest', 'carrot toss', 'antler ring toss', 'sledding race'])}`,
    where: 'the Snowball Courtyard',
    why: 'The trainees love it when the flight team is too tired to compete',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Nap Monitor', icon: '😴', department: 'Facilities',
    what: r.pick(['Santa is napping in his armchair. Do not disturb', `${r.pick(REINDEER)} is snoring loudly in Stall 4`, 'Dimmed the lights in the dormitories for nap time']),
    where: r.pick(['Santa’s Study', 'the Reindeer Stables', 'the Elf Dormitories']),
    why: 'Everyone stayed up all night',
    status: 'In progress',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'North Pole Gazette Reporter', icon: '📰', department: 'Comms',
    what: `Printed a special edition: "${r.pick(['Santa Does It Again!', 'Every Chimney Visited', 'Reindeer Set Speed Record', 'Not One Wrong House'])}"`,
    where: 'North Pole Gazette Newsroom',
    why: 'Every elf gets a copy with the feast',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Flight Statistician', icon: '📊', department: 'Logistics',
    what: r.pick([
      `Final count: ${formatMillions(r.int(2100, 2300))} presents delivered`,
      `Final count: ${formatMillions(r.int(850, 950))} cookies eaten`,
      `Longest stop: ${r.int(9, 20)} seconds in ${r.pick(COUNTRIES)} (a very good cookie)`,
    ]),
    where: 'Dispatch Control',
    why: 'Numbers for the history books',
    status: 'Complete',
  }) },
  { phases: ['christmas'], make: r => ({
    who: elf(r), role: 'Thank-You Note Sorter', icon: '💌', department: 'Mail',
    what: `Received the first ${n(r, 200, 3000)} thank-you notes of the year`,
    where: 'the Letter Sorting Office',
    why: 'Santa reads every one, slowly, with cocoa',
    status: 'In progress',
  }) },
]

const afterglow: Template[] = [
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Sleigh Mechanic', icon: '🔧', department: 'Sleigh',
    what: r.pick([
      `Started the post-flight service: ${n(r, 2, 40)} bolts tightened`,
      'Buffed a chimney scuff off the sleigh’s left runner',
      'Replaced the seat cushion (it has seen a lot of cookies)',
    ]),
    where: 'Sleigh Hangar 1',
    why: 'The sleigh gets a full checkup every January',
    status: 'In progress',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Reindeer Vacation Planner', icon: '🏖️', department: 'Reindeer',
    what: `Booked ${r.pick(REINDEER)} a week at the Hoof Spa`,
    where: 'the Hoof Spa',
    why: 'The flight team is on rest until February',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'List Archivist', icon: '📜', department: 'Lists',
    what: r.pick(['Archived this year’s Nice List in the vault', 'Reset the list: every child starts the new year nice', 'Polished the "Checked Twice" stamp for next year']),
    where: 'the Naughty-or-Nice Data Center',
    why: 'Everyone gets a fresh start',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Recycling Captain', icon: '♻️', department: 'Wrapping',
    what: `Recycled ${n(r, 5, 60)} tons of leftover wrapping paper and ribbon`,
    where: 'Paper Roll Storage',
    why: 'Next year’s paper starts here',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Debrief Lead', icon: '🗺️', department: 'Logistics',
    what: r.pick([
      `Post-flight debrief: the ${r.pick(ROUTE_LEGS)} leg ran ${r.int(2, 9)} minutes early`,
      `Added ${n(r, 20, 400)} thousand new homes to next year’s route`,
      'Filed the flight log in the Great Library',
    ]),
    where: 'Dispatch Control',
    why: 'Every Christmas teaches us something for the next one',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Toy Repair Desk', icon: '🛠️', department: 'Toys',
    what: `Fixed ${n(r, 20, 300)} ${r.pick(TOYS)} that were loved a little too hard`,
    where: 'Toy Assembly Hall B',
    why: 'Good toys deserve a second chance',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Feedback Analyst', icon: '📊', department: 'R&D',
    what: `Read ${n(r, 1000, 20000)} notes about this year’s toys; ${r.pick(TOYS)} were the favorite`,
    where: 'the Innovation Igloo',
    why: 'Kids are the best toy testers',
    status: 'In progress',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: 'Mrs. Claus', role: 'Chief Operating Officer', icon: '🥧', department: 'Kitchen',
    what: r.pick(['Turned feast leftovers into 400 pot pies', `Shared out the last ${n(r, 200, 2000)} Christmas cookies`, 'Started a big pot of New Year’s soup']),
    where: 'Mrs. Claus’s Kitchen',
    why: 'Nothing goes to waste at the North Pole',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Party Planner', icon: '🎆', department: 'Morale',
    what: r.pick(['Ordered the fireworks for the New Year’s Eve aurora party', 'Planned the sledding race for New Year’s Day', 'Hung streamers in the Great Hall for New Year’s']),
    where: 'the Great Hall',
    why: 'One more celebration before the new season',
    status: 'In progress',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: 'Santa', role: 'Chief Gift Officer', icon: '🎅', department: 'Mail',
    what: `Answered ${n(r, 20, 200)} thank-you notes by hand`,
    where: 'Santa’s Study',
    why: 'Thank-yous deserve a thank-you',
    status: 'Complete',
  }) },
  { phases: ['afterglow'], make: r => ({
    who: elf(r), role: 'Inventory Clerk', icon: '📦', department: 'Logistics',
    what: `Counted what’s left in Present Warehouse 7: ${n(r, 2, 40)} spare ${r.pick(TOYS)}`,
    where: 'Present Warehouse 7',
    why: 'Spares go to the Workshop toy library',
    status: 'Complete',
  }) },
]

export const HOLIDAY_TEMPLATES: Template[] = [...flight, ...christmasDay, ...afterglow]
