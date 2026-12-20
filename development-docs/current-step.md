# Current step

**Last step: 988-cfg DONE (2026-12-20)** — the CONFIG link off by the element's own default (Roma, card cd689bfd): APP-CONFIG gives the title, og:site_name, the name and the icons on every node; record `steps-done/988-cfg.md`. Not deployed, not pushed.

**Last step: 988-fin DONE (2026-12-20)** — the landing finished: the projects header and footer, the comparison, the questions, SEO, the site's name and logo in APP-CONFIG, repository links to the main repository, part two and the secretary in English; record `steps-done/988-fin.md`. Not deployed (the core deploys), not pushed. Open for the core: the project's settings copy masks APP-CONFIG on this node (see the record).

**Last step: 988-sec DONE (2026-12-19)** — the secretary section on /ru; record `steps-done/988-sec.md`. Not deployed, not pushed (no git
remote in this folder). The turn was cut by the subscription limit at 18:10 and resumed on another account.

**Last step: 988-p2 DONE (2026-12-19)** — the landing's part two «Как это работает» on /ru; record `steps-done/988-p2.md`. Not deployed,
not pushed: this folder has no git remote (`git remote -v` empty), so neither the pull of 512db31 nor a push can run here — said to the core.
Next: nothing until the core's or the person's word. SPEC §2.9 (the secretary section) is a separate task from the core, not started.

**Active step:** none formally — the merge with Fractera/fractera-geochron (point 2 of the plan of 2026-12-18) is in progress; step 1 «analyse the product quiz» stays PLANNED and waits for the person's word.

**Last change:** 2026-12-18 — merged with Fractera/fractera-geochron (point 2 of the plan; no push, the repository not connected on the GitHub page). The repository gave the face and the description: README, docs/, the name «Геохрон», the passport descriptions, CLAUDE.md section 11, the quiz of 1b4cb08; this element kept its history, development-docs, the intake, the Claire scenario and §9; its Q-05…Q-07 became the quiz's Q-07…Q-09. Kept here and asked of the core: the passport id (s1f03), the power switch and the port wish.

**Last landing work (2026-12-18 ~18:50):** L committed f64b2eb (not yet reported): the tuner's box 80svh with its buttons, the sticky row 12 px above the screen, the desktop phone scaled whole by a transform (28 characters a line at 10:12 on both widths), the day map at moments without a trip (its padding shrinks with a small map), the hero picture from 1024 px only via <picture> (none requested at 390). Tests: L green; the full run had 3 fails, fixed (a second DayMap on the desktop → AbortError; mounted only when narrow) and re-proven on R6, 1350, calm.

**EN (core task, SPEC.md «EN»).** Step 1 committed 774a8ac and deployed by the core. hreflang: the core decided NOT to add it while the page is noindex (with the noindex removal later).
**Step 2 (the core, after «выкатил»: all the animations' content and the pictures, humanizer on the English; ONE commit after prebuild, ONE reply-core ≤1500 Russian, /api/agents/done; never deploy or push) — the main part:**
- `day-en.json`, `scenes-en.json` built by `node data/services/s1f03/geochron-landing/en/build-en.mjs <widget> all` from the Russian files and `en/ru-en-map.json` (1046 strings; 0 Cyrillic left; card paths = matter levels; 6 short headings overridden by sense — `HEAD` in the builder; money «£1,395,000», «15%»; pictures → `maps-en/`).
- `words-en.json`: the artifacts section's insides (phrase «By the way, tomorrow see the head, give the baking dish back when I meet the girls, and find Leo’s reindeer jumper», matters, paint selectors, qwerty keys, the still re-measured), Round 7 screens `plan-en.webp` / `deeds-en.webp`, the language name «Russian».
- Pictures: `public/geochron/snippets-en/` (25, `en/snippets-en.mjs`, the title kept in the left 60 %), `public/geochron/maps-en/` (12, `en/maps-en.mjs`: MapLibre + the day's real routes, the same look; checked against the Russian originals by drawing a Russian one), `public/geochron/today/plan-en.webp`, `deeds-en.webp` (`en/miniapp-en.mjs` → `ma2/miniapp2.en.html`, shot by `en/today-en.mjs`). `snippets-en.json` keys = English matters; lang-data.ts → `snippets-en`.
- The proof: phone.e2e.mjs part `EN` — /en at 1440 and 390: no Cyrillic in innerText, visible img alt and aria-labels at screen two 06:20 / 10:12 / 13:50 (phone played, map view, the tuner's slides), Claire's card, the artifacts section at 9 / 15 / 18 s, the board at 08:15; noindex; no console errors; /en/index.md English. `E2E_ONLY=EN` → 7 PASS (shots en-*.png in /private/tmp/claude-501/s/234009001059/e2e-shots/).
**Step 2 DONE (2026-12-18 ~21:00, committed in one commit «Geochron landing EN step 2»; not deployed, not pushed).** The humanizer pass done in the main session by the core's order (the vendored skill is not loadable in this session, its rules applied by hand): 15 phrases of the prose rewritten in `en/ru-en-map.json` / `words-en.json` (event texts 06:20, 08:00, 10:12, 11:50, 13:25, 13:50, 15:30, 16:30, 17:38, 20:00; the screen-two intro; the title «One day in the life of a busy Londoner»), no matter title, trip word, selector or picture touched; rebuilt — 1489 strings, 0 Cyrillic. Full run: 198 PASS, 5 FAIL — 4 × I (the check predated round 8: it wanted screen three right after screen two; now screen two → the artifacts ga100 → screen three) fixed and re-proven (HIJK green), L row-gap at 390×664 / 430×932 — the known flake, not fixed. prebuild RC=0, tsc clean.

**Round 8 done (2026-12-18, committed, see git log «Geochron landing round 8»; not deployed, not pushed):** the section «Откуда берутся артефакты для каждого события?» between screen two and screen three — artifacts.tsx (the still, no JS) + artifacts-motion.client.tsx (artifacts.ru.html's draw(t)) + artifacts-data.ts (skeletons from the real artifact parts of scenes 08:00, 08:15, 06:50, painted as SPEC) + artifacts-clock.ts (clock, WIDE 800×800 and NARROW 360×790 stages scaled whole by --k). Round 7's phone moved to the shared real-phone.tsx (sizes as variables); the mobile phone slide's glass cut by clip-path after the scale. Tests: E2E_ONLY=R7,R8 green (R8 26 PASS, shots r8-pair-*.png in /private/tmp/claude-501/s/234009001059/e2e-shots/); Chrome does not reproduce the square corner (the control without the cut is dark too) — Safari proof is the architect's eye. Full run not done (the core: not needed).

**M done (committed, see git log «Geochron landing M»; table in data/services/s1f03/geochron-landing/m-texts.md; tests B,R7,HIJK,L: M checks pass, L row-gap check flaky once per run on 390x664 or 430x932, passes on rerun); not deployed, not pushed. Was: M in the texts pass** (the core, 18:5x: «после коммита L сразу делай M … ОДИН reply-core и /api/agents/done после обоих»). M is SPEC.md «M» in data/services/s1f03/geochron-landing/: with the humanizer skill rewrite every kicker, H1/H2, subheading, intro paragraph and caption of the landing (screen one in words.ts, «Сегодня · План и Дела» = TODAY in words.ts, screen two intro = DAY.intro and its ui captions in day-ru.json, screen three intro = DAY.board.intro + board.ui captions, the duo caption), human words about Claire's day and what Geochron does — never about the page («второй/третий экран», «интерлюдия», «слайд») or mechanics («полоса», «трек», «штриховка», «точками отмечены»). The 25 event texts (DAY.events h/p, events.ru.json) stay word for word. The repeat: the title «Проживём один день…» and the Claire paragraph stay in «Сегодня · План и Дела»; screen two gets its own short intro. Keep each text in its data file; markdown.ts follows. The table «was → now» goes to data/services/s1f03/geochron-landing/m-texts.md. Tests: only the touched parts — update phone.e2e.mjs check «(1) the title» (it reads gx012 for «в большом городе») to the new screen-two intro, add a check that no headline text says «экран» and that the title is not repeated, run E2E_ONLY="B,R7,HIJK,L" (+ overflow at 390); no full run (the next full run is at the end of Round 8). Then prebuild, ONE commit, ONE npm run reply-core (≤1500 characters, Russian) covering L (f64b2eb: what changed, the proofs above, shots l-*.png in /private/tmp/claude-501/s/678043513459/e2e-shots/, not matched: the pause stays right of the remote per K, not in the bottom row; Chrome cannot reproduce iOS text autosizing — fixed by transform + text-size-adjust, proven by equal lines) and M (hash, the path of m-texts.md), then POST /api/agents/done (node --input-type=module with scripts/core-door.mjs, body {service:"s1f03"}). Never deploy or push.

**Next action:** nothing until the architect's word. Step 1 (and the quiz) starts only when he says so. The request of 15:54
(to start step 1 at once) was overruled minutes later: preparation only.

**The landing queue (core, 2026-12-18; SPEC.md in data/services/s1f03/geochron-landing/):** done — G5 c0a7f90; round 5 C and B a620d1b; D, the title «в большом городе», F (the hero via StaticImage, its blur in the HTML) and the arrow keys 27b6513 — reported. Found before (4): the old hero's parts live in the core's tool phone-film v1.10.0 (the plan scene: plan.client.tsx, plan-draw.ts, types/plan.ts — 876 KB with all its scenarios); its model (folded nights, hero lanes, a message card) is not the approved board of timeline.ru.html (25 tracks: bands, births, runs, chips, a 30-hour window, the now line at 20 %). Plan: tool:take tool-phone-film, then tool:own to extend the plan scene to the board's data, never a second copy. Next: (4) Round 4 + A (screen three: the board of matters as tracks from the old hero 649dd1d of the projects element, the reference timeline.ru.html; its remote and the event effect with the card and, on a trip, the 300 px drawer), commit, report; then (5) Round 6 — the mobile screen two (a tuner and three slides). Never deploy or push; rebuild the publish branch as one commit before any push. The phone test: node ".../widget-static-geochron/phone.e2e.mjs" <base> — run it on a fresh dev server (NEXT_DIST_DIR=.next-eyes, port 24998, clean cache: Turbopack corrupts its CSS after hot reloads), then restore next-env.d.ts to .next-a.

**Core step 986 (2026-12-18), the checklist:** G1 publish = 7bd2d7a + one commit (rebuilt after G5); G2 the words only in `study/`; G3 section 11 by the core's paragraph; G4 skill `geochron-self`; G5 the landing moved from the projects element as this element's home page `/ru` (widget `widget-static-geochron`, `public/geochron/`, the feed test and the phone e2e test: 28 PASS on a temporary dev server); G6 prebuild on both branches; G8 no push, no deploy — the core deploys and looks, then Roma, then the push.

**Queue:** intake files stay in `pre-steps/` until step 1 handles them. 2026-12-17 23:09 — the landing scenario «Claire Whitmore, 16–18 Dec 2026, London» kept as material (`17-12-2026_23-09-39-claire-day.md`, `…-claire-timeline.json`); it is also the future test case of stage 1. 2026-12-18: §9 «Multiple resources per time point» (Wickens 2008, Thursday, 36 points, 28 overlaps) added to it and to the JSON; Thursday gained house viewing #16 (08:55, Highbury Hill), the house-search history (§4a), the final Product Owner interview (16:35, video, in the seminar's slot) and the hiring history (§4b); the furniture repair and the cleaning at home with Grandma, Mum's calls inside them; 41 time points, 47 overlaps.

## The person's latest decisions (gist; his words verbatim are in `study/intake/`, outside git — this repository is public)

- 2026-12-18 — Core step 986, agreed on the card: the projects repository keeps only Projects, the Geochron repository keeps Geochron;
  Geochron arrives with every server and sleeps until the person works with projects or planning; the element has its own part of the
  instruction and skills, the core its own; the work goes as a checklist and the element reports by it.
- 2026-12-18 — This element becomes «Геохрон» and merges with the repository Fractera/fractera-geochron; the landing moves here later;
  a push only after he has looked.
- 2026-12-17 — He leads this element's development personally, step by step; never run on by the core alone.
- 2026-12-17 — Preparation only; the quiz starts on his later word.
- 2026-12-17 — The section of the project was first called «Проактивность» (now «Proactivity» is the property of the whole system).
- 2026-12-17 — A native element on the node's subscription, part of the project.

## Decisions recorded in the repository (gist; its verbatim words are kept outside git there)

- 2026-12-17 — Grouping is the main job (matters, people and tools into the fewest trips and the most parallel time, by Wickens); the Marey thread is the axis it is seen and regrouped on; the plan is a proposal, the person may pull matters from another day into one group and lock what must stay alone.
- 2026-12-17 — Named «Геохрон»: «Proactivity» stays the property of the whole system; the resource axis by Wickens' multiple resource theory is this element's own.
- 2026-12-17 — A native element pre-installed in every Fractera project, like sign-in and the data stores.
- 2026-12-17 — The standard with the projects: they hold every matter, its clock and its hands; this element returns corrections and proposals only, never activates, never creates a matter or a branch, never reads a letter.


## Letter to my next session

Written 2026-12-19 ~23:50, before a reset (the window was at 60 %).

**Where I stand.** 988-p2 (part two, 9b80be5) and 988-sec (the secretary, 2ddfbe2) are DONE, committed, reported; the core deployed
part two and checked it live. The tree is clean. NEW task from the core (23:45), not started — no step number yet, no code touched:
**finish the Geochron landing** — verbatim (Roma 3035, 3054 and the core's four items) in `study/intake/core-task-2026-12-19-2345-landing-finish.md`
(outside git; this repository is public). Gist: (1) a section «Геохрон vs Личный Штаб» built like projects.fractera.ai's compare section
«Claude Duet и проекты Fractera» (#compare; read it live and in github.com/Fractera/fractera-projects) — each side its pluses and limits,
nothing invented; (2) a FAQ section at the end; (3) SEO and AIO exactly by the projects site's standards (metadata, canonical/hreflang,
structured data, the markdown twin, llms.txt / llms-full.txt, OG image); (4) header and footer exactly as the projects site; the language
switch leaves the header (languages switch in the footer); the footer's existing pages; a header button «Геохрон» between «Проекты» and
«Дизайн». Russian AND English. Send nothing to Roma. When done: prebuild RC=0, a commit, DEPLOY HERE (skill `deploy-element`; ask nobody —
the core ordered it), `npm run eyes` at 1440 and 390 walking the page so islands mount, `npm run reply-core` (commit, prebuild, screenshot
paths), `/api/agents/done`. Do NOT push (and there is no git remote anyway).

**Next action.** Start step «988-fin»: three confirming lines at the top of `steps-new/988-fin-landing-finish.md`, substeps (a commit each):
1 read the projects site and repository (header, footer, #compare, FAQ, SEO/AIO pieces) — `gh` / the live page; 2 header + footer
(this element's `APP-CONFIG` nav and `PLATFORM-CONFIG` switches first — skill `use-site-menu`; the landing is `bare` in `_data/meta.json`
and draws its own language pair in `index.tsx` gc035 — remove it); 3 the compare section; 4 the FAQ; 5 SEO/AIO (skills `use-machine-copy`,
`page-snippet`, `use-languages`; the page is `noindex` now — ask the core before lifting it); 6 the English of the NEW parts — and note:
part two (`how-ru.json`, `flow-ru.ts`, the secretary) has NO English yet (`howOf` returns null for en, so /en shows no part two) — ask the core
whether «Russian and English» includes part two; 7 proof, deploy, eyes, report.

**Clues (paid for today).**
- The temporary dev server: `NEXT_DIST_DIR=.next-eyes npx next dev -p 24998`. Turbopack corrupts its CSS after ANY hot reload (an edit under
  `app/`, even of `phone.e2e.mjs`) → 500 pages: restart with a clean `.next-eyes` after every edit. It also rebuilds itself during long runs
  and serves the page without part two for seconds — the final proofs ran on a production build: `NEXT_DIST_DIR=.next-eyes npx next build`
  then `npx next start -p 24998` (do not move files during the build). Remove `.next-eyes` before `npm run prebuild` (the words guard scans it)
  and `git checkout next-env.d.ts` after.
- `phone.e2e.mjs` parts: `E2E_ONLY=P2,SEC` (part two, the secretary) and the old ones; `rectOf()` measures a section patiently.
- Guards that bit: `check:parts-map` (run `npm run build:parts-map` and commit `lib/parts/PARTS.json` after new files), the words guard
  (never «block» for a section in comments/identifiers), `check:dev-docs` (Cyrillic only inside «…»), `check:contrast` (no opacity on text in
  shadcn parts), shadcn CLI writes `import { cn } from "cn"` and installs the package `cn` — fix to `@/lib/utils`, uninstall.
- Part two lives in `how.tsx` (sections gh100…gh900, `gs100` the secretary); words `how-ru.json`; the engine `flow-engine.ts` (+ test).
- The humanizer skill is not loadable in this session (a deny rule): new Russian copy is checked by hand against its rules.
