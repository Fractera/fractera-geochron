# widget-static-geochron — the Geochron landing (the home page of this element, `/ru` and `/en`)

the architect's landing of Geochron (core step 985; spec and data: `data/services/s1f03/geochron-landing/SPEC.md, outside git`). Static on the server, islands over it,
no door of its own.

| File | What it is |
|---|---|
| `lang-data.ts` · `geo.client.tsx` | the languages (EN): each language is its own files — `words-<lang>.json` (screen one, «Сегодня · План и Дела», the artifacts section), `day-<lang>.json`, `scenes-<lang>.json`, `snippets[-<lang>].json`; the server picks them and hands them to the islands through `GeoProvider` / `useGeo()`, so one language reaches the browser. `day-en.json` and `scenes-en.json` are built by `data/services/s1f03/geochron-landing/en/build-en.mjs` from the Russian files and `ru-en-map.json` (outside git); the English pictures — `public/geochron/snippets-en/`, `maps-en/`, `today/*-en.webp` — by `snippets-en.mjs`, `maps-en.mjs`, `miniapp-en.mjs` + `today-en.mjs` there |
| `real-phone.tsx` · `artifacts*.ts(x)` | the one drawn iPhone (Rounds 7 and 8) and Round 8's section «Откуда берутся артефакты…» |
| `how*.ts(x)` · `how.module.css` · `how-ru.json` · `flow-*.ts(x)` · `flow.module.css` | part two «Как это работает» (core step 988, SPEC.md «Part 2»), /ru only: B1–B4, «Точность», B7 the live day diagram (real React Flow, frozen canvas; the pure engine `flow-engine.ts` + `flow-engine.test.mts`, Claire's Thursday and every word in `flow-ru.ts`, the drawer, the chats, the road walk, durations), B8, the finale; the straight-line maps `public/geochron/flow/`; the browser proof is part `P2` of `phone.e2e.mjs` |
| `secretary*.ts(x)` · `secretary.module.css` | the secretary section «BSec» (SPEC.md §2.9), after B8 and before the finale: part one's RealPhone with the Telegram chat of «Личный Штаб», the overdue reminder that comes again with a new lateness, the slide's clock; the still at 19.0 s, the one clock in `secretary-motion.client.tsx` (test hook «sec-seek»); the proof is part `SEC` of `phone.e2e.mjs` |
| `index.tsx` | the page: screen one (the README hero), «Сегодня · План и Дела», screen two (the day engine), screen three (the board) |
| `hero-art.client.tsx` | screen one's picture for the desktop only (L.4): a `<picture>` from 1024 px, its blur in the HTML, a preload with the same media |
| `today.tsx` · `today.module.css` · `today-motion.client.tsx` | Round 7: «Сегодня · План и Дела» — fractera-projects' two phones 1:1 (e108a75), the callouts of his 2566, the light sequence; the screens `public/geochron/today/` |
| `day-engine.client.tsx` · `day-engine.module.css` | screen two at 1280 px and wider: the scale, the clock, the icon tabs «Описание · Карта», Claire's card, the phone's frame with its tilt and glare |
| `day-tuner.client.tsx` · `day-tuner.module.css` | screen two below 1280 px (round 6): the clock with the remote and the pause, the dial under a needle, a shadcn Carousel «Описание · Телефон · Карта» |
| `pause-button.client.tsx` · `pause-button.module.css` | the one round pause right of the remotes of screens two and three (J, K), its word in aria-label and a Tooltip |
| `when-line.tsx` | the line «time · date │ 📍 address» of screens two (🕘) and three (Claire's avatar, H) |
| `day-map.client.tsx` | the whole day on one MapLibre map (loaded when the scene nears the viewport) |
| `board.client.tsx` · `board.module.css` | screen three (round 4 + round 5 A): the board of Claire's matters as tracks under a ruler of days and nights, the now line, births and chips, the remote and the effect of an event (the card; a trip's drawer); its data is `board` in `day-ru.json`; the approved reference is `timeline.ru.html` |
| `day-ru.json` · `day.ts` | ALL words of screen two (events, places, trips, interface words, the phone's words) and their types: a new version of the texts is this file swapped |
| `scenes-ru.json` | the phone's 25 scenes (round 3): reminders, matter cards with their artifacts, sessions — the one file of the phone's texts. An artifact's document is the key `parts` (the core's file names it «blocks»: here «block» means only a container's address, `check:words`) — a new version of the texts is this file with that one key |
| `feed.ts` · `feed.test.mts` | pure: the chat's history before a scene (one matter = one card) and an artifact's parts as Markdown; `node feed.test.mts` |
| `phone.tsx` · `phone.module.css` | the drawing of Telegram (iOS, light): status bar, the bot's header, the feed, the matter card of `lib/projects/feed-card.mjs`, the input bar, the keyboard, the Mini App's sheet |
| `phone-player.client.tsx` | the player: the current event's scene plays (card rises, «📄 В артефакты» glows 1 s, the sheet 0.7 s, the kit's tool «Артефакт Markdown» reads itself, ☑ tick, sessions type); loaded near the viewport |
| `phone.e2e.mjs` | the browser proof of the landing (Playwright, system Chrome): `node phone.e2e.mjs http://localhost:<port> [<folder for shots>]`; `E2E_ONLY=R6,HIJK` runs only those parts |
| `snippets.json` | matter → its snippet `public/geochron/snippets/mNN.webp` (drawn by the covers pipeline: title 60 %, cover 40 %) |
| `markdown.ts` | the page for machines, the phone's messages under each event |
| `hero-film.tsx` · `hero-film.module.css` · `words-film.ts` · `plan-scene.client.tsx` | the old live-film hero, aside and unmounted (the architect: later) |

Pictures: `public/geochron/` (hero, Claire, the 12 trip maps `maps/<HHMM>.jpg`, the 25 snippets). The page is noindex and out of the sitemap.
