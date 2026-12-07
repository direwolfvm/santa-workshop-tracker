# North Pole Live

A wall display for Santa's Workshop, in the spirit of [Next Train Home](https://nexttrainhome.info): a countdown to midnight on Christmas morning, a live feed of (made-up) elf activity, the day's schedule with upcoming events, and alerts, including live North Pole weather turned into sleigh flight status.

Built for a portrait tablet on a wall (tested at 600×880, 768×1024 and 800×1280). Everything is sized in `rem` and `rem` tracks the viewport, so it scales to other screens. The board is the height of the large viewport (`100vh`), so on mobile browsers that show an address bar (Silk on a Kindle Fire, Chrome on Android) a swipe up scrolls the bar away and the board then fills the screen. Double-tap toggles full screen. The "Keep awake" button in the bottom-right corner holds a screen wake lock; the choice is remembered per device, and if the browser refuses the first request (some need a tap first), the next tap anywhere retries. The toggle in the bottom-left corner switches between the snow day (light, the default) and night (dark) themes; it ignores the browser's light/dark preference and is remembered per device.

## How it works

- **Countdown** (`lib/christmas.ts`): counts to 00:00 on December 25 in the viewer's time zone; shows "Merry Christmas!" all day on the 25th, then rolls to next year.
- **Activity feed** (`lib/feed.ts`, templates in `lib/feed-templates.ts`, word lists in `lib/feed-words.ts`): a new item every 18 seconds from about 90 templates across 13 departments, most with several wordings, for roughly 3,500 distinct lines a day. Templates are dealt from a shuffled deck every 18 minutes, so none repeats within a cycle or right across the seam; some only appear at certain times (breakfast in the morning, the night shift, Christmas Eve launch calls, thank-you notes after Christmas). The year runs in phases (`phaseOf` in `lib/feed-words.ts`): the build-up; the flight, from liftoff at 6 pm on Christmas Eve to touchdown at 9 am Christmas morning, when the feed tracks Santa (templates in `lib/feed-holiday.ts`); Christmas Day at home; and the afterglow from Dec 26 to Jan 6. Build-up chatter ("ahead of the big night") stays out of the later phases, and the alerts follow the same phases. Everything is seeded by the time slot, so every display shows the same feed with no server state.
- **Santa Tracker** (`components/SantaTracker.tsx`, route in `lib/santa-route.ts`): during the flight it takes the place of the schedule and alerts. Santa chases midnight west through about 65 cities, visiting each in the hour after its local midnight (real December UTC offsets), so he reaches your time zone right at your midnight. The map shows his trail, the midnight line he's following, a "You" marker (the route city in your time zone), presents delivered and how long until he reaches you. The world outline is a static SVG path in `lib/world-land.ts`, generated from Natural Earth data by `node scripts/build-world-map.mjs`, so there are no map tiles or map library at runtime. The feed's flight numbers come from the same route.
- **Schedule** (`lib/schedule.ts`): a daily rhythm of about 22 time slots, each with several options picked per day (some only on certain weekdays, in peak season or off-season), advent door openings, and dated events for nearly every day of December plus a handful through the year.
- **Alerts** (`lib/alerts.ts`, templates in `lib/alert-templates.ts`): about 65 alert templates across 10 categories, with varying details and some tied to the time of day or season. Three are dealt every 30 minutes from a shuffled deck, so none repeats within 2.5 hours. Plus real conditions at 90°N from [Open-Meteo](https://open-meteo.com) via `/api/weather` (no key needed).
- The header illustration (`public/workshop.jpg`) was generated with OpenAI's image API.

## Develop

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # vitest
npm run typecheck
```

No environment variables or secrets are needed.

To preview another moment, add `?at=` with a local date and time, for example `/?at=2026-12-24T22:30` for Santa's flight or `/?at=2026-12-25T11:00` for Christmas Day. The board's clock starts there and keeps ticking.

## Deploy

- **Live:** https://santa.nexttrainhome.info (Cloud Run service `santa-workshop`, project `permitting-ai-helper`, region `us-east4`).
- **How:** pushes to `main` run `.github/workflows/deploy.yml`, which authenticates with Workload Identity Federation as `santa-workshop-deployer`, runs `cloudbuild.yaml` (build, push to Artifact Registry tagged with the build ID, `gcloud run deploy` as `santa-workshop-runtime`), then curls the health URL.
- **Manual deploy:** `gcloud builds submit --config cloudbuild.yaml --project permitting-ai-helper`
- **Health:** https://santa.nexttrainhome.info/api/health
- **DNS:** `santa.nexttrainhome.info` is a CNAME to `ghs.googlehosted.com.` (DreamHost), with a Cloud Run domain mapping.
