// The browser proof of round 3 (SPEC «When it is green»): the phone plays Claire's day. A real Chrome (Playwright, the system channel) on this
// element's own server. Run: node "app/[lang]/(publicLayer)/_widgets/static/widget-static-geochron/phone.e2e.mjs" <base url> [<folder for the shots>]
import { createRequire } from "node:module"
import { mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const BASE = process.argv[2] ?? "http://localhost:24690"
const SHOTS = process.argv[3] ?? null
const URL = `${BASE}/ru` // the home page of Geochron (it was /ru/geochron in the projects element)
const ALBION = "Дом›Покупка дома›Albion Road"
const { chromium } = createRequire(import.meta.url)("playwright")
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let failed = 0
// E2E_ONLY="R4,R6" runs only those parts (1350 · B · F · R4 · calm · R6 · HIJK · R7 · L · R8 · EN · P2 · SEC · FIN); empty — all of them
const want = (k) => !process.env.E2E_ONLY || process.env.E2E_ONLY.split(",").includes(k)
const ok = (name, cond, extra = "") => { if (!cond) failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra !== "" ? ` — ${extra}` : ""}`) }
if (SHOTS) mkdirSync(SHOTS, { recursive: true })
const shot = async (page, name, el = null) => { if (!SHOTS) return; const f = join(SHOTS, name); await (el ? page.locator(el).screenshot({ path: f }) : page.screenshot({ path: f })); console.log(`      shot ${f}`) }

const browser = await chromium.launch({ channel: "chrome", headless: true }).catch(() => chromium.launch({ headless: true }))

// a section's rectangle in the page; the dev server's own Fast Refresh may remount the tree for a moment on a first compile — ask again
async function rectOf(page, sel) {
  for (let i = 0; i < 6; i++) {
    const r = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return { y: Math.round(b.top + scrollY), h: Math.round(b.height) } }, sel).catch(() => null)
    if (r) return r
    await sleep(1000)
  }
  throw new Error(`no ${sel} on the page`)
}

async function open(viewport, extra = {}, url = URL) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, ...extra })
  const page = await ctx.newPage()
  // two layouts stand in the HTML (the desktop stage and the tuner below 1280 px): the phone and the clock asked of are the ones shown
  await page.addInitScript(() => {
    const shown = (q) => [...document.querySelectorAll(q)].find((e) => e.getClientRects().length)
    window.__ph = () => shown("[data-gc-phone]")
    window.__clock = () => shown("[data-block=gx049], [data-block=gt013]")
  })
  const errors = []
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
  // the core's shell kit marks its header and footer live before hydration (data-shell-kit-live): the same warning stands on /ru, it is not this page's
  page.on("console", async (m) => {
    if (m.type() !== "error" || /data-shell-kit-live/.test(m.text())) return
    // React's warnings carry their words in the arguments («%s»): read them, so a failure names its component
    const args = /%s/.test(m.text()) ? await Promise.all(m.args().map((x) => x.jsonValue().catch(() => ""))) : []
    errors.push(`console: ${(args.length ? args.join(" ") : m.text()).slice(0, 400)}`)
  })
  await page.goto(url, { waitUntil: "load", timeout: 180000 })
  await page.waitForSelector("[data-gc-phone] >> visible=true", { timeout: 60000 })
  return { ctx, page, errors }
}
// the desktop (round 5, B): the event is a state, moved by the keys while screen two is in view — never by the scroll
const sceneOf = async (page) => Number(await page.evaluate(() => window.__ph()?.getAttribute("data-scene")))
const addrOf = (page) => page.evaluate(() => {
  const line = document.querySelector("[data-block=gx062]"), head = document.querySelector("[data-block=gx07b]"), tail = document.querySelector("[data-block=gx07c]")
  const pin = document.querySelector("[data-block=gx07a]")?.textContent?.includes("📍"), sep = document.querySelector("[data-block=gx069]")?.getAttribute("data-orientation")
  return { tail: tail?.textContent?.trim() ?? "", tailWhole: !!tail && tail.scrollWidth <= tail.clientWidth + 1, headCut: !!head && head.scrollWidth > head.clientWidth + 1,
    lineFits: !!line && line.scrollWidth <= line.clientWidth + 1, oneLine: !!line && line.getBoundingClientRect().height < 40, pin, sep }
})
async function toEvent(page, i) {
  await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView({ block: "center" }))
  await sleep(200)
  for (let n = 0; n < 60; n++) {
    const sc = await sceneOf(page)
    if (sc === i) return
    await page.keyboard.press(sc < i ? "ArrowRight" : "ArrowLeft")
    await sleep(40)
  }
}
const state = (page) => page.evaluate((albion) => {
  const ph = window.__ph()
  const doc = window.__ph()?.querySelector("[data-gc-doc]")
  const ids = [...(window.__ph()?.querySelectorAll("[data-gc-msg]") ?? [])].map((m) => m.getAttribute("data-id"))
  return {
    scene: ph?.getAttribute("data-scene"), phase: ph?.getAttribute("data-phase"), kbd: ph?.getAttribute("data-kbd") === "1",
    sheet: window.__ph()?.querySelector("[data-gc-sheet]")?.getAttribute("data-open") === "1", ids,
    glow: [...(window.__ph()?.querySelectorAll("[data-gc-art][data-glow='1']") ?? [])].map((b) => b.closest("[data-gc-msg]")?.getAttribute("data-id")),
    scrollTop: doc ? Math.round(doc.scrollTop) : 0, ticks: doc ? doc.querySelectorAll("[data-tick]").length : 0,
    map: !!doc?.querySelector("img[src*='/geochron/maps/']"), input: document.querySelector("[data-gc-input]")?.textContent ?? "",
    albion: (window.__ph()?.querySelectorAll(`[data-gc-msg='card'][data-matter='${albion}']`).length ?? 0),
    clock: window.__clock()?.textContent,
  }
}, ALBION)
/** Follow the phone every 100 ms until `until(state)` or the time is up; the trace of every state is returned. */
async function watch(page, until, ms, each = null) {
  const trace = []
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    const s = await state(page)
    trace.push({ t: Date.now() - t0, ...s })
    if (each) await each(s, trace)
    if (until(s, trace)) break
    await sleep(100)
  }
  return trace
}

// ——— 1440: 13:50, the key moment of the lawyer ———
if (want("1350")) {
  const { ctx, page, errors } = await open({ width: 1440, height: 900 })
  await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView())
  await page.waitForFunction(() => window.__ph()?.getAttribute("data-phase") !== null && window.__ph()?.getAttribute("data-phase") !== "still", null, { timeout: 60000 })
  await toEvent(page, 12)
  await page.waitForFunction(() => window.__ph()?.getAttribute("data-scene") === "12", null, { timeout: 15000 })
  ok("the clock stands on 13:50", (await state(page)).clock === "13:50", (await state(page)).clock)
  let mapShot = false
  let typeShot = false
  let titleFont = null
  const trace = await watch(page, (s) => s.phase === "done", 95000, async (s, tr) => {
    if (titleFont === null && s.sheet) titleFont = await page.evaluate(() => { const t = document.querySelector("[data-block=gp081]"); return t ? getComputedStyle(t).fontFamily : null })
    if (!mapShot && s.sheet && s.map && s.phase === "reading" && tr.filter((x) => x.phase === "reading").length > 8) { mapShot = true; await shot(page, "r3-1440-1350-sheet-map.png") }
    if (!typeShot && s.kbd && s.input.length > 24) { typeShot = true; await shot(page, "r3-1440-1350-session-typing.png") }
  })
  const first = (f) => trace.find(f)
  const reminder = first((s) => s.ids.includes("s12.0"))
  const card = first((s) => s.ids.includes("s12.1"))
  const glow = first((s) => s.glow.includes("s12.1"))
  const opened = first((s) => s.sheet)
  const reading = trace.filter((s) => s.phase === "reading")
  const tops = reading.map((s) => s.scrollTop)
  const rises = tops.filter((v, i) => i > 0 && v > tops[i - 1] + 4).length
  ok("the reminder slides in first", !!reminder && (!card || reminder.t < card.t), reminder && `at ${reminder.t} ms`)
  ok("the card rises after it", !!card, card && `at ${card.t} ms`)
  const lit = trace.filter((s) => s.glow.includes("s12.1"))
  ok("«📄 В артефакты» of that card glows orange for about 1 s", !!glow && glow.t > card.t && lit[lit.length - 1].t - lit[0].t >= 700 && lit[lit.length - 1].t - lit[0].t <= 1300, glow && `at ${glow.t} ms, for ~${lit[lit.length - 1].t - lit[0].t + 100} ms`)
  ok("the sheet slides up after the press, the map first in it", !!opened && opened.t > glow.t && trace.some((s) => s.sheet && s.map), opened && `at ${opened.t} ms`)
  ok("the document reads itself: its scrollTop grows step by step", rises >= 2 && Math.max(...tops) > 200, `${rises} moves, to ${Math.max(...tops)} px`)
  const readFor = reading.length ? (reading[reading.length - 1].t - reading[0].t) / 1000 : 0
  ok("a long document takes 10–15 s", readFor >= 9.5 && readFor <= 16, `${readFor.toFixed(1)} s`)
  ok("at least 4 ☑ ticked one by one", Math.max(...trace.map((s) => s.ticks)) >= 4 && new Set(trace.map((s) => s.ticks)).size >= 4, `max ${Math.max(...trace.map((s) => s.ticks))}`)
  // round 5, C: the ☑ tick while the sheet is read, not after it — each one the moment it is in view; the list stands low in the 13:50 document, so the first comes at about 11 s
  const firstTick = first((s) => s.ticks > 0)
  ok("C: the first ☑ ticks before the 14th second of the open sheet (the moment the core saw them empty)", !!firstTick && !!opened && firstTick.t - opened.t < 14000, firstTick && opened && `${((firstTick.t - opened.t) / 1000).toFixed(1)} s after it opened`)
  ok("C: the sheet's title is set in the phone's own type, no serif", !!titleFont && !/serif/i.test(titleFont.replace(/sans-serif/gi, "")), titleFont ?? "no title")
  const closed = trace.findIndex((s, i) => i > 0 && trace[i - 1].sheet && !s.sheet)
  ok("the sheet slides down after the reading", closed > 0, closed > 0 && `at ${trace[closed].t} ms`)
  for (const k of [2, 3, 4]) {
    // typed: the keyboard up and her words in the field before this session's first line was sent (and after the previous session's card)
    const typed = trace.some((s) => s.kbd && s.input.length > 5 && !s.ids.includes(`s12.${k}.0`) && (k === 2 || s.ids.includes(`s12.${k - 1}.card`)))
    const sent = first((s) => s.ids.includes(`s12.${k}.0`))
    const answered = first((s) => s.ids.includes(`s12.${k}.1`))
    const cardIn = first((s) => s.ids.includes(`s12.${k}.card`))
    ok(`session ${k - 1}: typed on the keyboard, sent, answered, its card rose`, typed && !!sent && !!answered && !!cardIn && sent.t < answered.t && answered.t < cardIn.t, cardIn && `card at ${cardIn.t} ms`)
  }
  const end = trace[trace.length - 1]
  ok("the scene ends («done») with the keyboard down and the sheet closed", end.phase === "done" && !end.kbd && !end.sheet, `${end.phase} at ${end.t} ms`)
  ok("Albion Road stands ONCE in the feed after 14:27", end.albion === 1 && end.ids.includes("s12.4.card") && !end.ids.includes("s12.1"), `${end.albion}`)
  ok("only the last ~30 messages stand in the DOM", end.ids.length <= 30, `${end.ids.length}`)

  // ‹‹ back to 08:55: the feed is cut back to its history and the scene plays again
  for (let n = 0; n < 2; n++) { await page.click("[data-block=gx047]"); await sleep(1300) }
  // the feed at the very moment the phone takes 08:55 (a mutation observer in the page: no sampling can miss it)
  await page.evaluate(() => {
    window.__cut = null
    const ph = window.__ph()
    const mo = new MutationObserver(() => {
      if (window.__cut === null && ph.getAttribute("data-scene") === "4") { window.__cut = [...ph.querySelectorAll("[data-gc-msg]")].map((m) => m.getAttribute("data-id")); mo.disconnect() }
    })
    mo.observe(ph, { attributes: true, attributeFilter: ["data-scene"] })
  })
  await page.click("[data-block=gx047]")
  await page.waitForFunction(() => window.__cut !== null, null, { timeout: 10000 })
  const cut = { ids: await page.evaluate(() => window.__cut) }
  const back = (await watch(page, (s, t) => t.some((x) => x.scene === "4") && s.sheet, 20000)).filter((x) => x.scene === "4")
  ok("«‹‹» to 08:55: the clock says 08:55", (await state(page)).clock === "08:55", (await state(page)).clock)
  ok("…the feed is cut back: nothing of 08:55 or later stands in it", cut.ids.length > 0 && !cut.ids.some((id) => /^s(\d+)\./.test(id) && Number(id.match(/^s(\d+)\./)[1]) >= 4), cut.ids.slice(-3).join(" "))
  ok("…and 08:55 plays again: its reminder, its card, the sheet", back.some((s) => s.ids.includes("s4.0")) && back.some((s) => s.ids.includes("s4.1")) && back[back.length - 1].sheet)

  // 20:00 to its end
  await toEvent(page, 23)
  await page.waitForFunction(() => window.__ph()?.getAttribute("data-scene") === "23", null, { timeout: 15000 })
  const t20 = await watch(page, (s) => s.phase === "done", 95000)
  ok("20:00 plays to its end", t20[t20.length - 1].phase === "done", `${(t20[t20.length - 1].t / 1000).toFixed(1)} s`)
  await sleep(600)
  await shot(page, "r3-1440-2000-end.png")
  ok("no errors in the console (1440)", errors.length === 0, errors.join(" | "))
  await ctx.close()
}

// ——— 1440, round 5 B: screen two without gestures — the wheel scrolls the page, the keys step, the autoplay, the pause ———
if (want("B")) {
  const { ctx, page, errors } = await open({ width: 1440, height: 900 })
  await toEvent(page, 2)
  // a real wheel over the stage: the page moves, the event does not
  const before = { y: await page.evaluate(() => scrollY), sc: await sceneOf(page) }
  await page.mouse.move(720, 450)
  await page.mouse.wheel(0, 360)
  await sleep(700)
  const after = { y: await page.evaluate(() => scrollY), sc: await sceneOf(page) }
  ok("B: a wheel over screen two scrolls the page", after.y > before.y + 100, `${before.y} → ${after.y}`)
  ok("B: …and changes no event", after.sc === before.sc, `${before.sc} → ${after.sc}`)
  // the keys, while screen two is in view
  await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView({ block: "center" }))
  await sleep(300)
  const k0 = await sceneOf(page)
  const keys = []
  for (const k of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) { await page.keyboard.press(k); await sleep(120); keys.push(await sceneOf(page)) }
  ok("B: → and ↓ step forward, ← and ↑ step back", keys.join() === [k0 + 1, k0 + 2, k0 + 1, k0].join(), `${k0} → ${keys.join(" → ")}`)
  // the autoplay: 5 s after the scene's animation ends the next event comes by itself
  const a = await sceneOf(page)
  const tr = await watch(page, (s) => Number(s.scene) === a + 1, 90000)
  const doneAt = tr.find((s) => Number(s.scene) === a && s.phase === "done")
  const nextAt = tr.find((s) => Number(s.scene) === a + 1)
  const gap = doneAt && nextAt ? nextAt.t - doneAt.t : -1
  ok("B: the next event comes by itself about 5 s after the scene ends", gap >= 4600 && gap <= 6400, `${(gap / 1000).toFixed(1)} s`)
  // the pause right of the remote (K) stops the phone and the autoplay; pressed again, both go on
  const p = await sceneOf(page)
  const label = await page.getAttribute("[data-block=gx105]", "aria-label")
  await page.click("[data-block=gx105]")
  const held = await watch(page, () => false, 9000)
  ok("B: the pause button has its words (aria-label, a tooltip — never title=)", !!label && !(await page.getAttribute("[data-block=gx105]", "title")), label ?? "")
  ok("B: paused — no auto-switch for 9 s and the phone stands still", held.every((s) => Number(s.scene) === p) && new Set(held.map((s) => s.ids.length)).size === 1, `scene ${p}, ${held.at(-1).phase}`)
  await page.click("[data-block=gx105]")
  const resumed = await watch(page, (s) => Number(s.scene) === p + 1, 90000)
  ok("B: pressed again — the phone plays and the next event comes", Number(resumed.at(-1).scene) === p + 1, `${(resumed.at(-1).t / 1000).toFixed(1)} s`)
  // round 5, G: the day starts at 06:00 — at load the clock reads the first event (06:20), one step → 06:50, both dots on the scale
  {
    const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const p2 = await c2.newPage()
    await p2.goto(URL, { waitUntil: "load", timeout: 180000 })
    await p2.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView({ block: "center" }))
    await sleep(400)
    const c0 = await p2.textContent("[data-block=gx049]")
    const label0 = await p2.textContent("[data-block=fgj4m]")
    const dots = await p2.evaluate(() => { const ds = [...document.querySelectorAll("[data-block=gx031] i")].filter((i) => i.className.includes("dot")); return ds.slice(0, 2).map((d) => parseFloat(d.style.top)) })
    await p2.click("[data-block=gx050]")
    await sleep(200)
    const c1 = await p2.textContent("[data-block=gx049]")
    ok("G: at load the clock reads the first event, 06:20; one step → 06:50; the scale starts at 06:00", c0 === "06:20" && c1 === "06:50" && /06:00/.test(label0 ?? ""), `${c0} → ${c1}, first label ${label0}`)
    ok("G: the dots of 06:20 and 06:50 stand at their own places, not pinned to the top", dots.length === 2 && dots[0] > 110 && dots[1] > dots[0] + 5, dots.join(", "))
    if (SHOTS) await p2.locator("[data-block=gx030]").screenshot({ path: join(SHOTS, "g-1440-scale-top.png"), clip: undefined })
    await c2.close()
  }
  // round 5, D: the time line names the address — 📍 after a vertical rule, its last part whole
  await toEvent(page, 12)
  const d1 = await addrOf(page)
  ok("D: 13:50 — «│ 📍 …, Lincoln’s Inn Fields», the last part whole, one line", d1.pin && d1.sep === "vertical" && d1.tail === "Lincoln’s Inn Fields" && d1.tailWhole && d1.oneLine && d1.lineFits, JSON.stringify(d1))
  // (3) the core saw ArrowRight do nothing on the live page at 13:50: a real key press from 13:50 must step to 14:32
  await page.keyboard.press("ArrowRight")
  await sleep(200)
  ok("ArrowRight, a real key press at 13:50, steps to 14:32", (await state(page)).clock === "14:32", (await state(page)).clock)
  await toEvent(page, 13)
  const d2 = await addrOf(page)
  ok("D: 14:32, a call on the bus — the address is where she is (Kingsway), not home", d2.tail === "Kingsway", d2.tail)
  // M: screen two has its own short intro; the title of the section «Сегодня» is not repeated; no headline names the page itself
  const title = await page.textContent("[data-block=gx012]")
  const md = await (await page.request.get(`${BASE}/ru/index.md`)).text()
  const heads = await page.$$eval("[data-block=gx011],[data-block=gx012],[data-block=gx013],[data-block=gb013],[data-block=gb014],[data-block=gt131],h1,h2", (els) => els.map((e) => e.textContent ?? "").join(" | "))
  const bad = /(второй|третий|первый)\s+экран|интерлюди|слайд|полос[аы]|трек|штриховк|точками\s+отмечен/i
  const nTitle = await page.$$eval("h1,h2,h3,p", (els) => els.filter((e) => /Проживём один день/.test(e.textContent ?? "") && !Array.from(e.children).some((c) => /Проживём один день/.test(c.textContent ?? ""))).length)
  ok("M: screen two has its own title, «Проживём один день…» stands once (page and Markdown twin)", !/Проживём/.test(title ?? "") && nTitle === 1 && (md.split("Проживём один день").length - 1) === 1, title ?? "")
  ok("M: no headline, intro or caption talks about the page or its mechanics", !bad.test(heads) && !bad.test(md.split("\n").filter((l) => /^(##|\*)/.test(l)).join(" ")), heads.slice(0, 160))
  // (2) F: the hero picture arrives in the HTML with its blur
  const html = await (await page.request.get(`${BASE}/ru`)).text()
  const hero = html.match(/<img[^>]*data-gc-hero[^>]*>/)?.[0] ?? ""
  ok("(2) F: the served HTML carries the hero's blur (background-image: url(data:…))", /background-image:url\(&quot;data:image/.test(hero), hero.slice(0, 120))
  ok("no errors in the console (1440, B)", errors.length === 0, errors.join(" | "))
  await ctx.close()
}

// ——— F: the hero image held back — its place shows the blur from the HTML, never an empty box ———
if (want("F")) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.route(/geochron-hero/, () => {}) // never answered: the picture does not arrive
  await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 180000 })
  await sleep(1500)
  const bg = await page.evaluate(() => { const i = document.querySelector("img[alt=\"\"][width=\"959\"]"); return i ? getComputedStyle(i).backgroundImage.slice(0, 30) : "" })
  ok("F: the hero held back still shows its blurred picture", bg.startsWith("url(\"data:image"), bg)
  if (SHOTS) await page.screenshot({ path: join(SHOTS, "r5-1440-hero-held-back.png") })
  await ctx.close()
}

// ——— round 4 + A: screen three — the film, a birth, a chip, the wheel, the remote's effect and a trip's drawer ———
if (want("R4")) {
  const B = JSON.parse(readFileSync(new globalThis.URL("./day-ru.json", import.meta.url), "utf8")).board
  // a step born later than its band's end: the band must grow to it when it is born
  const grow = B.tracks.flatMap((t) => t.dots.filter((d) => d[2] && d[0] > t.to && t.to < 1e5).map((d) => ({ m: t.m, born: d[2] }))).sort((a, b) => a.born - b.born)[0]
  const before = [...B.events].reverse().find((e) => e.t < grow.born)
  const trip = B.events.find((e) => e.trip)
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const tag = vp.width
    const { ctx, page, errors } = await open(vp, vp.width < 600 ? { isMobile: true, hasTouch: true } : {})
    await page.waitForSelector("[data-gc-board]")
    await page.evaluate(() => document.querySelector("[data-gc-board]").scrollIntoView({ block: "start" }))
    const n1 = await page.getAttribute("[data-gc-board]", "data-now")
    await sleep(1800)
    const n2 = await page.getAttribute("[data-gc-board]", "data-now")
    ok(`R4 ${tag}: the film moves while the board is in view`, n1 !== n2, `${n1} → ${n2}`)
    // the remote: › until the trip's event — the card flashes and, 0.5 s later, the drawer comes
    const press = async (target) => { for (let k = 0; k < 40; k++) { const now = await page.getAttribute("[data-gc-board]", "data-now"); if (now === target) return true; await page.click("[data-block=gb024]"); await sleep(60) } return false }
    await page.click("[data-block=gb080]") // stand still while we walk
    await page.click("[data-block=gb021]"); await page.click("[data-block=gb021]"); await page.click("[data-block=gb021]")
    for (let k = 0; k < 30; k++) { await page.click("[data-block=gb022]"); await sleep(30) }
    await press(trip.hm)
    const note = await page.getAttribute("[data-block=gb060]", "data-gc-note")
    const tr = await watch(page, () => false, 1400, null)
    await sleep(0)
    const drawerOn = await page.getAttribute("[data-block=gb070]", "data-gc-drawer")
    ok(`A ${tag}: a press on the remote shows the reminder's card`, note === "1", note)
    ok(`A ${tag}: on a trip the drawer comes after the card`, drawerOn === "1", drawerOn)
    const dim = await page.evaluate((m) => [...document.querySelectorAll("[data-row]")].filter((r) => r.getAttribute("data-matter") !== m).every((r) => Number(getComputedStyle(r).opacity) < 0.5), trip.matter)
    ok(`A ${tag}: every row but the event's matter dims`, dim)
    if (vp.width < 900) {
      const [a, b] = await page.evaluate(() => ["[data-block=gb060]", "[data-block=gb070]"].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { top: r.top, bottom: r.bottom } }))
      ok(`A ${tag}: on a phone the card and the drawer never overlap`, a.bottom <= b.top + 1, `card ${Math.round(a.bottom)} / drawer ${Math.round(b.top)}`)
    }
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `r4-${tag}-trip-effect.png`) })
    await sleep(4000)
    ok(`A ${tag}: the effect ends and the drawer slides back`, (await page.getAttribute("[data-block=gb060]", "data-gc-note")) === "0" && (await page.getAttribute("[data-block=gb070]", "data-gc-drawer")) === "0")
    // a birth: from the event before it, play on — the step pops and its band grows to it
    await press(before.hm)
    await sleep(3300)
    const w0 = await page.evaluate((m) => document.querySelector(`[data-matter="${m}"] i`)?.getBoundingClientRect().width ?? 0, grow.m)
    await page.click("[data-block=gb080]") // play
    const popped = await watch(page, () => false, 9000, null)
    const sawPop = await page.evaluate(() => !!document.querySelector("[data-pop]")) || popped.length > 0
    const w1 = await page.evaluate((m) => document.querySelector(`[data-matter="${m}"] i`)?.getBoundingClientRect().width ?? 0, grow.m)
    ok(`R4 ${tag}: a step is born and its band grows to it («${grow.m}»)`, w1 > w0 + 4, `${Math.round(w0)} → ${Math.round(w1)} px`)
    const chips = await page.evaluate(() => [...document.querySelectorAll("[data-chip]")].map((c) => c.textContent))
    ok(`R4 ${tag}: a step past the right edge stands as a chip «… ›»`, chips.length > 0 && chips.every((c) => /›$/.test(c)), chips.slice(0, 3).join(" | "))
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `r4-${tag}-board.png`) })
    // the wheel over the board scrolls the page
    const y0 = await page.evaluate(() => scrollY)
    const bb = await page.locator("[data-gc-board]").boundingBox()
    await page.mouse.move(bb.x + bb.width / 2, bb.y + Math.min(bb.height / 2, 300))
    await page.mouse.wheel(0, 300)
    await sleep(500)
    ok(`R4 ${tag}: the wheel over the board scrolls the page`, (await page.evaluate(() => scrollY)) > y0 + 50 || (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)))
    ok(`no errors in the console (screen three, ${tag})`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
}

// ——— reduced motion: the end state at once ———
if (want("calm")) {
  const { ctx, page, errors } = await open({ width: 1440, height: 900 }, { reducedMotion: "reduce" })
  await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView())
  await page.waitForFunction(() => !!window.__ph() && window.__ph().getAttribute("data-phase") !== "still", null, { timeout: 60000 })
  await toEvent(page, 12)
  await page.waitForFunction(() => window.__ph()?.getAttribute("data-scene") === "12", null, { timeout: 15000 })
  await sleep(300)
  const s = await state(page)
  ok("reduced motion: 13:50 stands in its end state at once", s.phase === "done" && s.ids.includes("s12.4.card") && s.albion === 1 && !s.sheet && !s.kbd, `${s.phase}, ${s.ids.length} messages`)
  await sleep(2500)
  ok("reduced motion: nothing moves afterwards", JSON.stringify((await state(page)).ids) === JSON.stringify(s.ids))
  ok("no errors in the console (reduced motion)", errors.length === 0, errors.join(" | "))
  await ctx.close()
}

// ——— round 6: below 1280 px screen two is the tuner — the clock, the dial under a needle, a carousel of three slides ———
const DAYJ = JSON.parse(readFileSync(new globalThis.URL("./day-ru.json", import.meta.url), "utf8"))
const TIMES = DAYJ.events.map((e) => e.t)
// back to the first event: ‹ until 06:20
const home = async (page) => {
  for (let k = 0; k < 40 && (await tuner(page)).idx > 0; k++) { await page.click("[data-block=gt012]", { timeout: 1000 }).catch(() => {}); await sleep(60) }
}
const tuner = (page) => page.evaluate(() => {
  const box = document.querySelector("[data-gc-tuner]")
  return { idx: Number(box.getAttribute("data-idx")), slide: Number(box.getAttribute("data-slide")), clock: document.querySelector("[data-block=gt013]").textContent, scene: window.__ph()?.getAttribute("data-scene") ?? null, phase: window.__ph()?.getAttribute("data-phase") ?? null }
})
if (want("R6")) for (const vp of [{ width: 390, height: 844 }, { width: 430, height: 932 }, { width: 375, height: 667 }]) {
  const tag = `${vp.width}×${vp.height}`
  const { ctx, page, errors } = await open(vp, { isMobile: true, hasTouch: true })
  await page.evaluate(() => document.querySelector("[data-gc-tuner]").scrollIntoView({ block: "center" }))
  await sleep(400)
  const g = await page.evaluate(() => {
    const r = document.querySelector("[data-gc-tuner]").getBoundingClientRect()
    return { over: document.documentElement.scrollWidth - innerWidth, h: r.height, vh: innerHeight, desk: document.querySelector("[data-block=gx020]").getClientRects().length }
  })
  ok(`R6 ${tag}: the tuner is shown, the desktop stage is not, no horizontal overflow`, g.desk === 0 && g.over <= 0, JSON.stringify(g))
  ok(`R6 ${tag}: the box is 80% of the screen high, never above it`, Math.abs(g.h - g.vh * 0.8) <= 2 && g.h <= g.vh, `${Math.round(g.h)} / ${g.vh}`)
  let t = await tuner(page)
  ok(`R6 ${tag}: at load the clock reads the first event, 06:20`, t.clock === "06:20" && t.idx === 0, JSON.stringify(t))
  await page.click("[data-block=gt083]") // the pause: stand still while we walk
  // a finger on the dial: drag left by 3 hours — the clock runs with it and the slides follow the needle
  const dial = await page.locator("[data-block=gt020]").boundingBox()
  const cx = dial.x + dial.width / 2, cy = dial.y + dial.height / 2
  await page.mouse.move(cx + 120, cy)
  await page.mouse.down()
  const seen = new Set()
  for (let k = 1; k <= 20; k++) { await page.mouse.move(cx + 120 - k * 13.5, cy); await sleep(16); const s = await tuner(page); seen.add(s.idx); if (k === 10) t = s }
  const mid = await tuner(page)
  ok(`R6 ${tag}: a drag moves the clock`, mid.clock >= "08:30" && t.clock > "06:20" && t.clock < mid.clock, `${t.clock} … ${mid.clock}`)
  ok(`R6 ${tag}: …and the slides change as the needle passes events`, seen.size >= 3, [...seen].join(","))
  await page.mouse.up()
  await sleep(700)
  const set = await tuner(page)
  ok(`R6 ${tag}: release settles on an event`, TIMES[set.idx] === set.clock, JSON.stringify(set))
  // the buttons glide it
  const b0 = await tuner(page)
  await page.click("[data-block=gt014]")
  await sleep(700)
  const b1 = await tuner(page)
  ok(`R6 ${tag}: › glides to the next event`, b1.idx === b0.idx + 1 && b1.clock === TIMES[b1.idx], `${b0.clock} → ${b1.clock}`)
  // the tabs and a swipe
  await page.click("[data-block=gt082] >> nth=1")
  await sleep(600)
  ok(`R6 ${tag}: «Телефон» turns the carousel to the phone`, (await tuner(page)).slide === 1)
  const car = await page.locator("[data-block=gt030]").boundingBox()
  await page.mouse.move(car.x + car.width * 0.8, car.y + car.height / 2)
  await page.mouse.down()
  for (let k = 1; k <= 8; k++) { await page.mouse.move(car.x + car.width * (0.8 - k * 0.07), car.y + car.height / 2); await sleep(16) }
  await page.mouse.up()
  await sleep(700)
  ok(`R6 ${tag}: a swipe turns to the next slide (the map)`, (await tuner(page)).slide === 2)
  if (SHOTS) await page.locator("[data-gc-tuner]").screenshot({ path: join(SHOTS, `r6-${vp.width}-map.png`) })
  await page.click("[data-block=gt082] >> nth=1")
  await sleep(600)
  const ph = await page.locator("[data-block=gt061] [data-block=gx102]").boundingBox()
  const sl = await page.locator("[data-block=gt061]").boundingBox()
  ok(`R6 ${tag}: the live phone stands whole inside its slide`, !!ph && ph.y >= sl.y - 1 && ph.y + ph.height <= sl.y + sl.height + 1 && ph.x >= sl.x - 1 && ph.x + ph.width <= sl.x + sl.width + 1 && (await tuner(page)).phase !== "still", ph && `${Math.round(ph.width)}×${Math.round(ph.height)} in ${Math.round(sl.width)}×${Math.round(sl.height)}`)
  if (SHOTS) await page.locator("[data-gc-tuner]").screenshot({ path: join(SHOTS, `r6-${vp.width}-phone.png`) })
  await page.click("[data-block=gt082] >> nth=0")
  await sleep(600)
  // every event's description: fits its slide on 390 and 430; on 375×667 it may scroll inside, the page never
  const misfit = []
  await home(page)
  await sleep(600)
  for (let i = 0; i < TIMES.length; i++) {
    const f = await page.evaluate(() => { const el = document.querySelector("[data-block=gt040]"), w = document.querySelector("[data-block=gt041]"), tl = document.querySelector("[data-block=gt045]"); return { fit: el.scrollHeight <= el.clientHeight + 1, sh: el.scrollHeight, ch: el.clientHeight, line: w.scrollWidth <= w.clientWidth + 1, tail: !tl || tl.scrollWidth <= tl.clientWidth + 1 } })
    const c = (await tuner(page)).clock
    if (!f.fit || !f.line || !f.tail) misfit.push(`${c} ${f.sh}/${f.ch}${f.line ? "" : " line"}${f.tail ? "" : " tail"}`)
    if (c === "13:50" && SHOTS) await page.locator("[data-gc-tuner]").screenshot({ path: join(SHOTS, `r6-${vp.width}-text-1350.png`) })
    if (i < TIMES.length - 1) { await page.click("[data-block=gt014]"); await sleep(520) }
  }
  if (vp.height >= 844) ok(`R6 ${tag}: every event's description fits its slide, the address line whole`, misfit.length === 0, misfit.join(" | "))
  else ok(`R6 ${tag}: a long description scrolls inside its slide, the page stays whole`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${misfit.length} scroll inside: ${misfit.slice(0, 4).join(" | ")}`)
  // the autoplay: the next event comes 5 s after the phone's scene ends; the pause stops it
  await home(page)
  await sleep(700)
  await page.waitForFunction(() => window.__ph()?.getAttribute("data-scene") === "0", null, { timeout: 15000 })
  const p0 = await tuner(page)
  await sleep(14000)
  const p1 = await tuner(page)
  ok(`R6 ${tag}: paused — no autoplay`, p1.idx === p0.idx, `${p0.clock} → ${p1.clock}`)
  await page.click("[data-block=gt083]") // play
  await page.waitForFunction(() => document.querySelector("[data-gc-tuner]").getAttribute("data-idx") !== "0", null, { timeout: 60000 }).catch(() => {})
  const run = []
  for (let k = 0; k < 40; k++) { run.push((await tuner(page)).clock); await sleep(25) }
  const p2 = await tuner(page)
  ok(`R6 ${tag}: playing — the next event comes by itself, the clock runs forward to it`, p2.idx === 1 && p2.clock === "06:50" && run.every((c, k) => c >= "06:20" && (k === 0 || c >= run[k - 1])), `${p0.clock} → ${[...new Set(run)].join(" ")}`)
  if (SHOTS) { await sleep(700); await page.locator("[data-gc-tuner]").screenshot({ path: join(SHOTS, `r6-${vp.width}-text.png`) }) }
  ok(`no errors in the console (R6 ${tag})`, errors.length === 0, errors.join(" | "))
  await ctx.close()
}

// ——— H, I, J, K: the line with Claire's avatar on screen three, no interlude, one round pause right of each remote, icon tabs ———
if (want("HIJK")) {
  const bar = (page, q) => page.evaluate((q) => {
    const row = document.querySelector(q), r = row.getBoundingClientRect()
    const kids = [...row.children].filter((c) => c.getClientRects().length).map((c) => c.getBoundingClientRect())
    const top = Math.min(...kids.map((k) => k.top))
    // nothing wraps: every child starts on the first line; nothing overlaps: each starts after the one before it
    const oneLine = kids.every((k) => k.top < top + 24)
    const apart = kids.every((k, i) => i === 0 || k.left >= kids[i - 1].right - 0.5)
    return { oneLine, apart, inside: r.right <= innerWidth + 0.5 && r.left >= -0.5, h: Math.round(r.height), n: kids.length }
  }, q)
  for (const vp of [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
    const tag = vp.width
    const { ctx, page, errors } = await open(vp, vp.width < 600 ? { isMobile: true, hasTouch: true } : {})
    // I: the interlude is gone; since round 8 only the artifacts section (ga100) stands between screen two and screen three
    const i = await page.evaluate(() => { const a = document.querySelector("[data-block=gx001]").nextElementSibling; return { peek: !!document.querySelector("#peek, [data-block=gc050]"), text: document.body.innerText.includes("Мы стремимся"), next: a?.getAttribute("data-block"), then: a?.nextElementSibling?.getAttribute("data-block") } })
    ok(`I ${tag}: no interlude, screen two → the artifacts → screen three`, !i.peek && !i.text && i.next === "ga100" && i.then === "gb001", JSON.stringify(i))
    if (SHOTS) {
      await page.evaluate(() => { const b = document.querySelector("[data-block=gb001]"); scrollTo(0, b.getBoundingClientRect().top + scrollY - innerHeight * 0.45) })
      await sleep(400)
      await page.screenshot({ path: join(SHOTS, `i-${tag}-junction.png`) })
    }
    // K: screen two's first row — the pause right of the remote, outside its pill, the tabs as icons
    if (tag >= 1280) {
      await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView({ block: "center" }))
      await sleep(300)
      const k = await bar(page, "[data-block=gx041]")
      const order = await page.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return r("[data-block=gx105]").left >= r("[data-block=gx046]").right && !document.querySelector("[data-block=gx046] [data-block=gx105]") })
      ok(`K ${tag}: screen two's first row on one line, nothing overlaps, the pause right of the remote's pill`, k.oneLine && k.apart && k.inside && order, JSON.stringify(k))
      const tabs = await page.evaluate(() => ["gx044", "gx045"].map((b) => { const e = document.querySelector(`[data-block=${b}]`); return { label: e.getAttribute("aria-label"), svg: !!e.querySelector("svg.lucide-file-text, svg.lucide-map"), text: e.textContent.trim() } }))
      ok(`K ${tag}: the tabs are icons file-text and map, the word in aria-label`, tabs[0].label === "Описание" && tabs[1].label === "Карта" && tabs.every((t) => t.svg && t.text === ""), JSON.stringify(tabs))
      await page.hover("[data-block=gx044]")
      await page.waitForSelector("[data-block=gx04a]", { timeout: 3000 }).catch(() => {})
      const tip = await page.evaluate(() => document.querySelector("[data-block=gx04a]")?.textContent ?? "")
      ok(`K ${tag}: the word stands in a Tooltip on hover`, tip.includes("Описание"), tip)
      if (SHOTS) await page.locator("[data-block=gx040]").screenshot({ path: join(SHOTS, `k-${tag}-row-tooltip.png`) })
      await page.mouse.move(5, 5)
    } else {
      // below 1280 px screen two is the tuner: the pause right of the remote, the slides' index keeps its words
      await page.evaluate(() => document.querySelector("[data-gc-tuner]").scrollIntoView({ block: "center" }))
      await sleep(300)
      const k = await bar(page, "[data-block=gt010]")
      const words = await page.evaluate(() => [...document.querySelectorAll("[data-block=gt082]")].map((b) => b.textContent.trim()))
      const last = await page.evaluate(() => document.querySelector("[data-block=gt010]").lastElementChild?.getAttribute("data-block"))
      ok(`K ${tag}: the tuner's first row on one line, the pause last in it, the slides keep their words`, k.oneLine && k.apart && k.inside && last === "gt083" && words.join("|") === "Описание|Телефон|Карта", `${JSON.stringify(k)} ${words.join("|")}`)
      if (SHOTS) await page.locator("[data-block=gt010]").screenshot({ path: join(SHOTS, `k-${tag}-tuner-row.png`) })
    }
    // H: screen three's line — Claire's avatar, the time and the address of the board's event
    await page.evaluate(() => document.querySelector("[data-gc-board]").scrollIntoView({ block: "start" }))
    await page.evaluate(() => document.querySelector("[data-block=gb001]").scrollIntoView({ block: "start" }))
    await page.click("[data-block=gb080]") // J: stand still
    const h = async () => page.evaluate(() => { const l = document.querySelector("[data-block=gb011] [data-block=gx062]"); return { ava: !!l?.querySelector("[role=img]"), emoji: l?.textContent.includes("🕘"), time: l?.querySelector("[data-block=gx068]")?.firstChild?.textContent, tail: l?.querySelector("[data-block=gx07c]")?.textContent.trim(), fits: !!l && l.scrollWidth <= l.clientWidth + 1, old: document.body.innerText.includes("все дела Клэр") } })
    for (let n = 0; n < 4; n++) { await page.click("[data-block=gb024]"); await sleep(120) }
    const h1 = await h()
    const now1 = await page.getAttribute("[data-gc-board]", "data-now")
    if (SHOTS) await page.locator("[data-block=gb010]").screenshot({ path: join(SHOTS, `h-${tag}-line-${now1.replace(":", "")}.png`) })
    for (let n = 0; n < 6; n++) { await page.click("[data-block=gb024]"); await sleep(120) }
    const h2 = await h()
    const now2 = await page.getAttribute("[data-gc-board]", "data-now")
    if (SHOTS) await page.locator("[data-block=gb010]").screenshot({ path: join(SHOTS, `h-${tag}-line-${now2.replace(":", "")}.png`) })
    ok(`H ${tag}: screen three's line has Claire's avatar, no emoji, no old kicker`, h1.ava && !h1.emoji && !h1.old, JSON.stringify(h1))
    if (tag < 600) {
      const hd = await page.evaluate(() => { const l = document.querySelector("[data-block=gb011] [data-block=gx062]"); const h = l.querySelector("[data-block=gx07b]"), t = l.querySelector("[data-block=gx07c]"); return { head: h.getClientRects().length, tail: t.textContent, whole: t.scrollWidth <= t.clientWidth + 1 } })
      ok(`H ${tag}: on a phone the address shows one short part, whole — never cut in the middle`, hd.head === 0 && hd.whole && h2.tail === hd.tail, JSON.stringify(hd))
    }
    ok(`H ${tag}: the line follows the board's event (time and address change)`, h1.time === now1 && h2.time === now2 && h1.time !== h2.time && h1.fits && h2.fits, `${h1.time} ${h1.tail} → ${h2.time} ${h2.tail}`)
    // J: the pause right of screen three's remote, outside its pill; one control per screen; it stops the clock and plays on
    const j = await bar(page, "[data-block=gb026]")
    const jo = await page.evaluate(() => ({ outside: !document.querySelector("[data-block=gb020] [data-block=gb080]"), inner: document.querySelectorAll("[data-block=gb030] button").length, round: getComputedStyle(document.querySelector("[data-block=gb080]")).borderRadius }))
    ok(`J ${tag}: the round pause right of screen three's remote, outside the pill, no play inside the board`, j.oneLine && j.apart && j.inside && jo.outside && jo.inner === 0 && jo.round === "50%", `${JSON.stringify(j)} ${JSON.stringify(jo)}`)
    if (SHOTS) await page.locator("[data-block=gb026]").screenshot({ path: join(SHOTS, `j-${tag}-remote-pause.png`) })
    await page.evaluate(() => document.querySelector("[data-gc-board]").scrollIntoView({ block: "center" }))
    await sleep(300)
    const a1 = await page.getAttribute("[data-gc-board]", "data-now"); await sleep(3000)
    const a2 = await page.getAttribute("[data-gc-board]", "data-now")
    await page.click("[data-block=gb080]") // play on
    await sleep(2500)
    const a3 = await page.getAttribute("[data-gc-board]", "data-now")
    ok(`J ${tag}: paused — two readings 3 s apart are equal; pressed again — it plays on`, a1 === a2 && a3 !== a2, `${a1} = ${a2} → ${a3}`)
    ok(`no errors in the console (HIJK ${tag})`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
}

// ——— Round 7: «Сегодня · План и Дела» — two real phones, the callouts, the light sequence, the caption under both ———
if (want("R7")) {
  const look = (page) => page.evaluate(() => {
    const q = (x) => document.querySelector(`[data-today] ${x}`)
    const call = (n) => { const c = q(`[data-callout="${n}"]`); return { dot: getComputedStyle(c.querySelector("i")).opacity, clip: getComputedStyle(c.querySelector("p")).clipPath } }
    const [pl, pr] = [...document.querySelectorAll("[data-today] [data-block=gt104]")].map((e) => getComputedStyle(e).filter)
    return { pl, pr, c1: call(1), c2: call(2) }
  })
  {
    const { ctx, page, errors } = await open({ width: 1440, height: 900 })
    const sec = "[data-today]"
    ok("R7 1440: the section stands right after screen one, before screen two", await page.evaluate(() => { const t = document.querySelector("[data-today]"); return t.previousElementSibling?.getAttribute("data-block") === "gc010" && t.nextElementSibling?.getAttribute("data-block") === "gx001" }))
    // the phones' top just under the window's top: the section still holds the middle; shots are of the window (a shot of an element
    // taller than the window is stitched and loses the callouts)
    await page.evaluate(() => { const t = document.querySelector("[data-today] [data-block=gt122]"); scrollTo(0, t.getBoundingClientRect().top + scrollY - 40) })
    await page.waitForFunction(() => document.querySelector("[data-today]").dataset.live === "1", null, { timeout: 8000 }).catch(() => {})
    const at = Number(await page.getAttribute(sec, "data-live-at"))
    ok("R7 1440: the play starts when the section holds the middle of the window", at > 0, String(at))
    const seen = {}
    // the moments are read on the play's own clock (its animation's time): a scroll pauses the play, a wall clock would run ahead
    for (const t of [2.9, 5.0, 6.3]) {
      await page.waitForFunction((t) => { const a = document.querySelector("[data-today] [data-block=gt104]").getAnimations().find((x) => /litL/.test(x.animationName)); return a && a.currentTime >= t * 1000 }, t, { timeout: 20000, polling: 10 })
      seen[t] = await look(page)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `r7-1440-${String(t).replace(".", "_")}s.png`) })
    }
    const bright = "brightness(1.12) saturate(1.06)", dim = "brightness(0.5) saturate(0.75)"
    ok("R7 1440: at 2.9 s «План» is bright, «Дела» dim, the first callout drawn", seen[2.9].pl === bright && seen[2.9].pr === dim && seen[2.9].c1.dot === "1", JSON.stringify(seen[2.9]))
    ok("R7 1440: at 5.0 s «Дела» is bright, «План» dim", seen[5].pl === dim && seen[5].pr === bright && seen[5].c2.dot === "1", JSON.stringify(seen[5]))
    // the wipe is whole when its right inset is ~0 («inset(0px 0% 0px 0px)», «inset(0px -2e-14% …)» or none)
    const whole = (c) => c.clip === "none" || Math.abs(parseFloat((c.clip.match(/inset\(\S+ (\S+)/) ?? [])[1] ?? "100")) < 0.5
    ok("R7 1440: at 6.3 s both normal, both callouts finished (the words wiped in whole)", seen[6.3].pl === "none" && seen[6.3].pr === "none" && [seen[6.3].c1, seen[6.3].c2].every((c) => c.dot === "1" && whole(c)), JSON.stringify(seen[6.3]))
    // the pointer turns the phones and the glare walks with the glass
    const pose = () => page.evaluate(() => [...document.querySelectorAll("[data-today] [data-block=gt103]")].map((g) => { const gl = g.querySelector("[class*=glare]").getBoundingClientRect(); return { t: getComputedStyle(g).transform, gx: Math.round(gl.left), gw: Math.round(gl.width) } }))
    await page.mouse.move(8, 450); await sleep(900)
    const left = await pose()
    if (SHOTS) await page.screenshot({ path: join(SHOTS, "r7-1440-pointer-left.png") })
    await page.mouse.move(1432, 450); await sleep(900)
    const right = await pose()
    if (SHOTS) await page.screenshot({ path: join(SHOTS, "r7-1440-pointer-right.png") })
    ok("R7 1440: the pointer far left and far right turns both phones, the glare moves with the glass", left.every((p, k) => p.t !== right[k].t && (p.gx !== right[k].gx || p.gw !== right[k].gw)), JSON.stringify({ left, right }).slice(0, 300))
    const cap = await page.evaluate(() => {
      const c = document.querySelector("[data-block=gt123]").getBoundingClientRect(), ph = [...document.querySelectorAll("[data-today] [data-block=gt104]")].map((p) => p.getBoundingClientRect())
      const lines = Math.round(c.height / parseFloat(getComputedStyle(document.querySelector("[data-block=gt123]")).lineHeight))
      const l = Math.min(...ph.map((p) => p.left)), r = Math.max(...ph.map((p) => p.right))
      return { lines, below: Math.round(c.top - Math.max(...ph.map((p) => p.bottom))), centre: Math.round((c.left + c.right) / 2 - (l + r) / 2), wide: Math.round(c.width), phones: Math.round(r - l) }
    })
    ok("R7 1440: the caption is centred under both phones, one or two lines, never squeezed", cap.lines <= 2 && cap.below > 0 && Math.abs(cap.centre) <= 24 && cap.wide >= cap.phones * 0.8, JSON.stringify(cap))
    ok("no errors in the console (R7 1440)", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true })
    await page.evaluate(() => document.querySelector("[data-today]").scrollIntoView({ block: "start" }))
    await sleep(800)
    const s = await look(page)
    const g = await page.evaluate(() => {
      const d = document.querySelector("[data-block=gt121]").getBoundingClientRect(), c = document.querySelector("[data-block=gt130]").getBoundingClientRect()
      return { motion: document.querySelector("[data-today]").dataset.motion ?? "", over: document.documentElement.scrollWidth - innerWidth, phonesAbove: d.bottom <= c.top + 1 }
    })
    ok("R7 390: the finished picture — no play, both callouts drawn, both phones normal", g.motion === "" && s.pl === "none" && s.pr === "none" && [s.c1, s.c2].every((c) => c.dot === "1" && /none|inset\(0(px)?\)/.test(c.clip)), JSON.stringify(s))
    ok("R7 390: the phones above, the copy under them, nothing overflows", g.phonesAbove && g.over <= 0, JSON.stringify(g))
    if (SHOTS) await page.locator("[data-today]").screenshot({ path: join(SHOTS, "r7-390-finished.png") })
    ok("no errors in the console (R7 390)", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
}

// ——— L: the mobile screen two fixed at 80 % with its buttons, the row sticky 12 px above the screen, one phone scaled whole, no hero picture ———
if (want("L")) {
  const T = JSON.parse(readFileSync(new globalThis.URL("./day-ru.json", import.meta.url), "utf8")).events.map((e) => e.t)
  // characters per line of the first long paragraph of the artifact sheet in the phone shown
  const perLine = (page) => page.evaluate(() => {
    const doc = window.__ph()?.querySelector("[data-gc-doc]")
    const p = [...(doc?.querySelectorAll("p, li") ?? [])].find((x) => x.textContent.trim().length > 80)
    if (!p) return null
    // layout sizes only (offset*, computed style): the desktop phone is turned in 3D, its screen rectangles are not its lines
    const cs = getComputedStyle(p), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5
    const lines = Math.max(1, Math.round(p.offsetHeight / lh))
    return { text: p.textContent.trim().length, lines, cpl: Math.round(p.textContent.trim().length / lines), font: cs.fontSize, width: p.offsetWidth }
  })
  const sheetOpen = (page) => page.waitForFunction(() => window.__ph()?.querySelector("[data-gc-sheet]")?.getAttribute("data-open") === "1", null, { timeout: 60000 })
  let desk = null
  {
    const { ctx, page, errors } = await open({ width: 1440, height: 900 })
    const hero = await page.evaluate(() => { const i = document.querySelector("[data-gc-hero]"); return { src: i?.currentSrc ?? "", shown: !!i && i.getBoundingClientRect().width > 300 } })
    ok("L 1440: screen one keeps its picture", hero.shown && /geochron-hero/.test(hero.src), JSON.stringify(hero))
    if (SHOTS) await page.screenshot({ path: join(SHOTS, "l-1440-screen-one.png") })
    await toEvent(page, T.indexOf("10:12"))
    await sheetOpen(page); await sleep(1500)
    desk = await perLine(page)
    ok("L 1440: the desktop phone's sheet at 10:12 measured", !!desk, JSON.stringify(desk))
    ok("no errors in the console (L 1440)", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
  for (const vp of [{ width: 390, height: 844 }, { width: 390, height: 664 }, { width: 430, height: 932 }]) {
    const tag = `${vp.width}×${vp.height}`
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
    const page = await ctx.newPage()
    const asked = []
    page.on("request", (r) => { if (/geochron-hero/.test(r.url())) asked.push(r.url()) })
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.addInitScript(() => { window.__ph = () => [...document.querySelectorAll("[data-gc-phone]")].find((e) => e.getClientRects().length) })
    await page.goto(URL, { waitUntil: "load", timeout: 180000 })
    await sleep(800)
    ok(`L ${tag}: the hero picture is neither shown nor requested`, asked.length === 0 && (await page.evaluate(() => document.querySelector("[data-gc-hero]")?.getClientRects().length ?? 0)) === 0, asked.join(" "))
    if (SHOTS && vp.height === 844) await page.locator("[data-block=gc010]").screenshot({ path: join(SHOTS, `l-${vp.width}-screen-one.png`) })
    // the row floats in and sticks 12 px above the screen's bottom while the box's bottom is below it
    await page.evaluate(() => { const b = document.querySelector("[data-gc-tuner]"); scrollTo(0, b.getBoundingClientRect().top + scrollY - innerHeight * 0.45) })
    await sleep(900)
    const enter = await page.evaluate(() => { const r = document.querySelector("[data-block=gt080]").getBoundingClientRect(), b = document.querySelector("[data-gc-tuner]").getBoundingClientRect(); return { gap: Math.round(innerHeight - r.bottom), boxBelow: b.bottom > innerHeight } })
    ok(`L ${tag}: at the section's entry the buttons row stands 12 px above the screen's bottom`, enter.boxBelow && Math.abs(enter.gap - 12) <= 2, JSON.stringify(enter))
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `l-${vp.width}x${vp.height}-row-entry.png`) })
    await page.evaluate(() => { const b = document.querySelector("[data-gc-tuner]"); scrollTo(0, b.getBoundingClientRect().bottom + scrollY - innerHeight * 0.6) })
    await sleep(500)
    const past = await page.evaluate(() => { const r = document.querySelector("[data-block=gt080]").getBoundingClientRect(), b = document.querySelector("[data-gc-tuner]").getBoundingClientRect(); return { off: Math.round(b.bottom - r.bottom), boxBottom: Math.round(b.bottom), vh: innerHeight } })
    ok(`L ${tag}: scrolled past, the row rides on the box's bottom`, past.off >= 0 && past.off <= 2 && past.boxBottom < past.vh - 40, JSON.stringify(past))
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `l-${vp.width}x${vp.height}-row-past.png`) })
    // the box: 80 % of the window with the row, at every moment and on every slide
    await page.evaluate(() => document.querySelector("[data-gc-tuner]").scrollIntoView({ block: "center" }))
    await sleep(300)
    await page.click("[data-block=gt083]") // stand still
    const heights = []
    const goTo = async (hm) => { for (let k = 0; k < 40; k++) { const c = await page.textContent("[data-block=gt013]"); if (c === hm) return; await page.click(c < hm ? "[data-block=gt014]" : "[data-block=gt012]", { timeout: 2000 }).catch(() => {}); await sleep(520) } }
    for (const hm of ["06:20", "09:25", "09:30", "10:12", "13:50"]) {
      await goTo(hm)
      for (let sl = 0; sl < 3; sl++) {
        await page.click(`[data-block=gt082] >> nth=${sl}`); await sleep(450)
        heights.push(await page.evaluate(() => Math.round(document.querySelector("[data-gc-tuner]").getBoundingClientRect().height * 10) / 10))
      }
      if (hm === "09:30") {
        await page.click("[data-block=gt082] >> nth=2"); await sleep(1500)
        const m = await page.evaluate(() => { const b = document.querySelector("[data-block=gt07b]"); const c = b?.querySelector("canvas"); return { box: !!b, canvas: !!c && c.getBoundingClientRect().width > 100 } })
        ok(`L ${tag}: 09:30 «Без дороги» shows the day's map with Claire's pin, never an empty middle`, m.box && m.canvas, JSON.stringify(m))
        if (SHOTS) await page.screenshot({ path: join(SHOTS, `l-${vp.width}x${vp.height}-0930-map.png`) })
      }
    }
    const want80 = Math.round(vp.height * 0.8 * 10) / 10
    ok(`L ${tag}: the box is 80 % of the window with its buttons — equal at 5 moments × 3 slides`, heights.every((h) => Math.abs(h - want80) <= 1), `${[...new Set(heights)].join(", ")} vs ${want80}`)
    // the phone at 10:12 after the sheet opened: the same lines as the desktop phone
    if (vp.height === 844 || vp.width === 430) {
      await goTo("10:12")
      await page.click("[data-block=gt082] >> nth=1"); await sleep(400)
      await page.click("[data-block=gt083]") // play: the scene runs
      await sheetOpen(page).catch(() => {}); await sleep(1500)
      const mob = await perLine(page)
      ok(`L ${tag}: the sheet at 10:12 keeps the desktop phone's characters per line (±10 %)`, !!mob && !!desk && Math.abs(mob.cpl - desk.cpl) <= desk.cpl * 0.1, `${JSON.stringify(mob)} vs desktop ${JSON.stringify(desk)}`)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `l-${vp.width}x${vp.height}-1012-phone.png`) })
    }
    ok(`no errors on the page (L ${tag})`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
}

// Round 8: the artifacts section between screen two and screen three — the mock's moments side by side with art/art-1440-*.png, the
// pause, the still without JavaScript, the NARROW model at 390; and the mobile phone slide's glass cut by its radius after the scale
const MOCK = () => process.env.ART_MOCK ?? "/Users/romanbolshiyanov/web4-node-starter-kit/data/services/s1f03/geochron-landing/art"
const BEATS = [[2.6, "01-typing"], [8.95, "02-marked"], [12.9, "03-ai"], [14.6, "04-supplemented"], [17.5, "05-artifact"], [18.6, "06-return"], [25.95, "07-santa-artifact"], [34.35, "08-sweaters-artifact"], [35.85, "09-pile"]]
const seekArt = async (page, t) => { await page.waitForSelector("[data-artifacts][data-js]", { state: "attached", timeout: 60000 }); await page.evaluate((t) => document.querySelector("[data-artifacts]").dispatchEvent(new CustomEvent("art-seek", { detail: t })), t); await sleep(t === null ? 100 : 450) }
const artState = (page) => page.evaluate(() => {
  const r = document.querySelector("[data-artifacts]"), q = (x, el = r) => [...el.querySelectorAll(x)]
  const slots = q("[data-art=slot]")
  const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom } }
  return {
    t: Number(r.dataset.t), kb: q("[data-art=kb]")[0].offsetHeight, typed: q("[data-art=typed]")[0].textContent.length,
    labs: q("[data-art=lab]").map((l) => ({ clip: l.style.clipPath, op: Number(l.style.opacity), box: box(l) })),
    marked: q("[data-art=pt]").map((p) => Number(p.style.getPropertyValue("--p"))),
    slots: slots.map((sl) => ({ op: Number(sl.style.opacity), z: Number(sl.style.zIndex), tf: sl.style.transform, ai: q("[data-art=ai]", sl)[0].style.display,
      adds: q("[data-art=adds]", sl)[0].offsetHeight, stp: q("[data-art=stp]", sl)[0].textContent, sheet: q("[data-art=sheet]", sl)[0].style.transform,
      ins: q("[data-art=ins]", sl).map((e) => e.offsetHeight), phone: box(q("[data-block=gt104]", sl)[0]) })),
    main: box(r.querySelector("[data-art=main] [data-block=gt104]")),
    over: document.documentElement.scrollWidth - innerWidth, vw: innerWidth,
  }
})
const scaleOf = (tf) => Number(/scale\(([\d.]+)\)/.exec(tf ?? "")?.[1] ?? 1)
const apart = (a, b) => a.r <= b.l + 1 || b.r <= a.l + 1 || a.b <= b.t + 1 || b.b <= a.t + 1
async function pair(file, mockName) {
  if (!SHOTS) return
  const sharp = createRequire(import.meta.url)("sharp")
  const mine = await sharp(join(SHOTS, file)).resize({ width: 1440, height: 900, fit: "fill" }).png().toBuffer()
  const mock = await sharp(join(MOCK(), `art-1440-${mockName}.png`)).resize({ width: 1440, height: 900, fit: "fill" }).png().toBuffer()
  await sharp({ create: { width: 2900, height: 900, channels: 3, background: "#ffffff" } }).composite([{ input: mine, left: 0, top: 0 }, { input: mock, left: 1460, top: 0 }]).png().toFile(join(SHOTS, `r8-pair-${mockName}.png`))
}
async function artPause(page, tag) {
  await seekArt(page, null)
  await page.evaluate(() => document.querySelector("[data-art=box]").scrollIntoView({ block: "center" }))
  await sleep(1200)
  const a = (await artState(page)).t; await sleep(1000); const b = (await artState(page)).t
  ok(`R8 ${tag}: the stage plays while it is in view`, b !== a, `${a} → ${b}`)
  await page.click("[data-block=ga170]"); await sleep(200)
  const p1 = (await artState(page)).t; await sleep(3000); const p2 = (await artState(page)).t
  ok(`R8 ${tag}: the pause stops it where it is (two readings 3 s apart are equal)`, p1 === p2, `${p1} = ${p2}`)
  await page.click("[data-block=ga170]"); await sleep(1000)
  ok(`R8 ${tag}: a second press plays on`, (await artState(page)).t !== p2)
}
if (want("R8")) {
  {
    const { ctx, page, errors } = await open({ width: 1440, height: 900 })
    const order = await page.evaluate(() => { const a = document.querySelector("[data-artifacts]"); return [a.previousElementSibling?.getAttribute("data-block"), a.nextElementSibling?.getAttribute("data-block")] })
    ok("R8 1440: the section stands between screen two and screen three", order[0] === "gx001" && order[1] === "gb001", order.join(" → "))
    await page.evaluate(() => { const a = document.querySelector("[data-artifacts]"); scrollTo(0, a.getBoundingClientRect().top + scrollY) })
    await sleep(400)
    const seen = {}
    for (const [t, name] of BEATS) {
      await seekArt(page, t)
      seen[t] = await artState(page)
      if (SHOTS) { await page.screenshot({ path: join(SHOTS, `r8-1440-${t}.png`) }); await pair(`r8-1440-${t}.png`, name) }
    }
    const s = seen
    ok("R8 1440 2.6: Claire types, the keyboard is up", s[2.6].typed > 10 && s[2.6].kb > 200, `typed ${s[2.6].typed}, kb ${s[2.6].kb}`)
    ok("R8 1440 8.95: the message is marked in three colours, three callouts stand whole", s[8.95].marked.every((p) => p === 1) && s[8.95].labs.every((l) => l.op === 1 && /inset\(0(px)? 0%/.test(l.clip)) && s[8.95].kb === 0, JSON.stringify(s[8.95].labs.map((l) => l.clip)))
    ok("R8 1440 12.9: the first matter's phone is on the stage and the AI is at work", s[12.9].slots[0].op === 1 && s[12.9].slots[0].z === 20 && scaleOf(s[12.9].slots[0].tf) > 0.95 && s[12.9].slots[0].ai === "flex")
    ok("R8 1440 14.6: the message grew in its colour, «Шаги» stepped 4 → 5", s[14.6].slots[0].adds > 40 && s[14.6].slots[0].stp === "5", `${s[14.6].slots[0].adds} px, ${s[14.6].slots[0].stp}`)
    ok("R8 1440 17.5: the artifact is up and its three new sections are open", /translateY\(0%\)/.test(s[17.5].slots[0].sheet) && s[17.5].slots[0].ins.length === 3 && s[17.5].slots[0].ins.every((h) => h > 20), JSON.stringify(s[17.5].slots[0].ins))
    ok("R8 1440 18.6: the artifact slides back", !/translateY\(0%\)/.test(s[18.6].slots[0].sheet))
    ok("R8 1440 25.95: «Тайный Санта»: its artifact is up, two sections open", /translateY\(0%\)/.test(s[25.95].slots[1].sheet) && s[25.95].slots[1].ins.length === 2 && s[25.95].slots[1].ins.every((h) => h > 20) && s[25.95].slots[1].stp === "4")
    ok("R8 1440 34.35: «День свитеров»: its artifact is up, two sections open", /translateY\(0%\)/.test(s[34.35].slots[2].sheet) && s[34.35].slots[2].ins.length === 2 && s[34.35].slots[2].ins.every((h) => h > 20) && s[34.35].slots[2].stp === "3")
    ok("R8 1440 35.85: the three matters lie in the pile under the main phone", s[35.85].slots.every((x) => scaleOf(x.tf) <= 0.41 && x.z < 10), s[35.85].slots.map((x) => `${scaleOf(x.tf)}/${x.z}`).join(" "))
    ok("R8 1440: no horizontal overflow", s[8.95].over <= 0, String(s[8.95].over))
    await artPause(page, "1440")
    ok("no errors on the page (R8 1440)", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
  {
    const { ctx, page, errors } = await open({ width: 390, height: 844 })
    await page.evaluate(() => { const a = document.querySelector("[data-art=box]"); scrollTo(0, a.getBoundingClientRect().top + scrollY - 20) })
    await sleep(400)
    const seen = {}
    for (const [t] of BEATS) {
      await seekArt(page, t)
      seen[t] = await artState(page)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `r8-390-${t}.png`) })
    }
    const s = seen
    const inView = (st) => st.labs.every((l) => l.box.r <= st.vw + 1 && l.box.l >= 0)
    ok("R8 390 8.95: the main phone talks, the three callouts stand on its right, inside the screen", s[8.95].labs.every((l) => l.box.l >= s[8.95].main.r - 30) && inView(s[8.95]) && s[8.95].labs.every((l) => l.op === 1), JSON.stringify({ main: s[8.95].main.r, labs: s[8.95].labs.map((l) => [Math.round(l.box.l), Math.round(l.box.r)]) }))
    const noHit = [12.9, 17.5, 25.95, 34.35].map((t) => { const st = s[t], i = [12.9, 17.5].includes(t) ? 0 : t === 25.95 ? 1 : 2; return apart(st.main, st.slots[i].phone) && st.slots.filter((_, j) => j !== i && st.slots[j].op > 0).every((o) => apart(o.phone, st.slots[i].phone)) })
    ok("R8 390: the main phone small at the top-left, the pile beside it, the matter's phone under them — no overlap", noHit.every(Boolean), noHit.join(","))
    ok("R8 390: the same phones scaled whole (the matter's phone on the stage keeps its 304 × 646 drawing)", scaleOf(s[17.5].slots[0].tf) > 0.7 && Math.abs((s[17.5].slots[0].phone.b - s[17.5].slots[0].phone.t) / (s[17.5].slots[0].phone.r - s[17.5].slots[0].phone.l) - 646 / 304) < 0.35)
    ok("R8 390: no horizontal scroll at any beat", Object.values(s).every((st) => st.over <= 0), Object.values(s).map((st) => st.over).join(","))
    await artPause(page, "390")
    // the mobile screen two's phone slide: the glass is cut by its radius after the scale — the top-left corner shows the bezel, not the glass
    await page.evaluate(() => document.querySelector("[data-gc-tuner]").scrollIntoView({ block: "center" }))
    await sleep(400)
    await page.click("[data-block=gt082] >> nth=1"); await sleep(700)
    const corner = async () => {
      await page.evaluate(() => { const el = [...document.querySelectorAll("[data-block=gt061] [data-block=gx104]")].find((e) => e.getClientRects().length); const b = el.getBoundingClientRect(); scrollBy(0, b.top - 200) }); await sleep(600)
      // the glass and the bezel share the corner's centre (43, 43): 10 px in from the glass's corner lies outside a cut glass, inside the bezel
      const g = await page.evaluate(() => { const el = [...document.querySelectorAll("[data-block=gt061] [data-block=gx104]")].find((e) => e.getClientRects().length), b = el.getBoundingClientRect(), k = b.width / 316; return { x: b.left + 10 * k, y: b.top + 10 * k, clip: getComputedStyle(el).clipPath } })
      const buf = await page.screenshot({ clip: { x: g.x - 1, y: g.y - 1, width: 2, height: 2 } }).catch((e) => { console.log(`      corner at ${JSON.stringify(g)} vw ${JSON.stringify(page.viewportSize())}`); throw e })
      const sharp = createRequire(import.meta.url)("sharp")
      const { data } = await sharp(buf).raw().toBuffer({ resolveWithObject: true })
      return { ...g, rgb: [data[0], data[1], data[2]] }
    }
    const fixed = await corner()
    ok("R8 390: the phone slide's glass is cut by its radius — the top-left corner is the black bezel", /round/.test(fixed.clip) && fixed.rgb.every((c) => c < 60), JSON.stringify(fixed))
    if (SHOTS) await page.locator("[data-block=gt061]").screenshot({ path: join(SHOTS, "r8-390-tuner-phone-corner.png") })
    // the control: the same corner with the cut taken away (Chrome may already clip by the radius alone — Safari is where it squared)
    await page.addStyleTag({ content: "[data-block=gx104] { clip-path: none !important; isolation: auto !important; }" }); await sleep(200)
    console.log(`      control: the corner without the cut ${JSON.stringify((await corner()).rgb)}`)
    ok("no errors on the page (R8 390)", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
  {
    // no JavaScript: the still of the marked message with its three callouts, at both widths
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const ctx = await browser.newContext({ viewport: vp, javaScriptEnabled: false })
      const page = await ctx.newPage()
      await page.goto(URL, { waitUntil: "load", timeout: 180000 })
      const st = await page.evaluate(() => {
        const r = document.querySelector("[data-artifacts]"), shown = (q) => [...r.querySelectorAll(q)].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== "none")
        return { still: shown("svg polyline").length, labs: shown("[data-art=lab]").length, bub: getComputedStyle(r.querySelector("[data-art=bub]")).opacity, slots: [...r.querySelectorAll("[data-art=slot]")].map((e) => getComputedStyle(e).opacity) }
      })
      ok(`R8 ${vp.width} without JavaScript: the still — the marked message, three callouts, no matter phone`, st.still >= 6 && st.labs === 3 && st.bub === "1" && st.slots.every((o) => o === "0"), JSON.stringify(st))
      if (SHOTS) await page.locator("[data-artifacts]").screenshot({ path: join(SHOTS, `r8-${vp.width}-nojs.png`) })
      await ctx.close()
    }
  }
}

// EN (SPEC «EN»): /en mirrors /ru — not one Cyrillic letter in what a visitor reads or hears (the page's text, every visible picture's alt,
// every aria-label), at the key moments of every animation, at 1440 and 390; shots of each section; the Markdown twin is English
const cyrOf = (page) => page.evaluate(() => {
  const CYR = /[А-Яа-яЁё]/
  const seen = (e) => e.getClientRects().length > 0
  const words = []
  const add = (where, s) => { if (s && CYR.test(s)) words.push(`${where}: ${s.match(/[А-Яа-яЁё][^\n]{0,40}/)[0]}`) }
  add("text", document.body.innerText)
  for (const img of document.images) if (seen(img)) add("alt", img.alt)
  for (const e of document.querySelectorAll("[aria-label]")) if (seen(e)) add("aria", e.getAttribute("aria-label"))
  return words
})
async function enCheck(page, tag, list) {
  const w = await cyrOf(page)
  list.push(...w.map((x) => `${tag} ${x}`))
}
if (want("EN")) {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const wide = vp.width >= 1280
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.addInitScript(() => {
      const shown = (q) => [...document.querySelectorAll(q)].find((e) => e.getClientRects().length)
      window.__ph = () => shown("[data-gc-phone]")
      window.__clock = () => shown("[data-block=gx049], [data-block=gt013]")
    })
    const errors = []
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
    page.on("console", (m) => { if (m.type() === "error" && !/data-shell-kit-live/.test(m.text())) errors.push(`console: ${m.text().slice(0, 200)}`) })
    await page.goto(`${BASE}/en`, { waitUntil: "load", timeout: 180000 })
    await page.waitForSelector("[data-gc-phone] >> visible=true", { timeout: 60000 })
    const bad = []
    const tag = `EN ${vp.width}`
    const lang = await page.evaluate(() => ({ html: document.documentElement.lang, robots: document.querySelector("meta[name=robots]")?.content ?? "" }))
    ok(`${tag}: the page is English and stays noindex`, lang.html === "en" && /noindex/.test(lang.robots), JSON.stringify(lang))
    await enCheck(page, "load", bad)
    const sec = async (q, name) => { await page.locator(q).first().scrollIntoViewIfNeeded(); await sleep(500); if (SHOTS) await page.locator(q).first().screenshot({ path: join(SHOTS, `en-${vp.width}-${name}.png`) }) }
    await sec("[data-block=gc010]", "1-hero")
    await sec("[data-today]", "2-today")
    // screen two at 06:20, 10:12 and 13:50: the phone has played its scene (cards, the artifact sheet), then the map view
    for (const [i, hm] of [[0, "0620"], [7, "1012"], [12, "1350"]]) {
      if (wide) {
        await toEvent(page, i)
        await page.click("[data-block=gx105]").catch(() => {}); await page.click("[data-block=gx105]").catch(() => {})
      } else {
        await page.evaluate(() => document.querySelector("[data-gc-tuner]").scrollIntoView({ block: "center" }))
        for (let k = 0; k < 40; k++) { const c = Number(await page.getAttribute("[data-gc-tuner]", "data-idx")); if (c === i) break; await page.click(c < i ? "[data-block=gt014]" : "[data-block=gt012]"); await sleep(350) }
        await page.click("[data-block=gt082] >> nth=1"); await sleep(400)
      }
      await sleep(9000) // the scene plays: reminders, cards, the sheet opens and reads
      await enCheck(page, `day ${hm} phone`, bad)
      if (SHOTS) await page.locator(wide ? "[data-block=gx020]" : "[data-gc-tuner]").screenshot({ path: join(SHOTS, `en-${vp.width}-3-day-${hm}.png`) })
      if (wide) { await page.click("[data-block=gx045]"); await sleep(2500); await enCheck(page, `day ${hm} map`, bad); await page.click("[data-block=gx044]") }
      else { await page.click("[data-block=gt082] >> nth=2"); await sleep(2500); await enCheck(page, `day ${hm} map`, bad); await page.click("[data-block=gt082] >> nth=0"); await sleep(400); await enCheck(page, `day ${hm} text`, bad) }
    }
    if (wide) { await page.click("[data-block=gx042]"); await sleep(600); await enCheck(page, "Claire's card", bad); if (SHOTS) await page.locator("[data-block=gx020]").screenshot({ path: join(SHOTS, `en-${vp.width}-3-day-claire.png`) }); await page.click("[data-block=gx042]") }
    // the artifacts section at 9, 15 and 18 s of its clock
    await page.evaluate(() => document.querySelector("[data-art=box]").scrollIntoView({ block: "center" }))
    await page.waitForSelector("[data-artifacts][data-js]", { state: "attached" })
    for (const t of [9, 15, 18]) {
      await page.evaluate((t) => document.querySelector("[data-artifacts]").dispatchEvent(new CustomEvent("art-seek", { detail: t })), t); await sleep(500)
      await enCheck(page, `artifacts ${t}s`, bad)
      if (SHOTS) await page.locator("[data-artifacts]").screenshot({ path: join(SHOTS, `en-${vp.width}-4-artifacts-${t}.png`) })
    }
    await page.evaluate(() => document.querySelector("[data-artifacts]").dispatchEvent(new CustomEvent("art-seek", { detail: null })))
    // the board at 08:15: the reminder's card and, on a trip, its drawer
    await page.evaluate(() => document.querySelector("[data-gc-board]").scrollIntoView({ block: "center" })); await sleep(400)
    await page.click("[data-block=gb080]")
    for (let k = 0; k < 40; k++) { const now = await page.getAttribute("[data-gc-board]", "data-now"); if (now === "08:15") break; await page.click(now < "08:15" ? "[data-block=gb024]" : "[data-block=gb022]"); await sleep(80) }
    await sleep(700)
    await enCheck(page, "board 08:15", bad)
    if (SHOTS) await page.locator("[data-block=gb001]").screenshot({ path: join(SHOTS, `en-${vp.width}-5-board-0815.png`) })
    ok(`${tag}: not one Cyrillic letter at the key moments of every animation (text, alt, aria-label)`, bad.length === 0, [...new Set(bad)].slice(0, 8).join(" | "))
    ok(`no errors on the page (${tag})`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
  const md = await (await fetch(`${BASE}/en/index.md`)).text()
  ok("EN: the Markdown twin of /en is English", md.length > 5000 && !/[А-Яа-яЁё]/.test(md), (md.match(/[А-Яа-яЁё][^\n]{0,40}/) ?? ["none"])[0])
}

// P2 — part two «Как это работает» on /ru (core step 988, SPEC.md §2.7): the stills of every section at 1440 and 390, the page's own counts
// (no draggable node, no word «перетаск», the 8 source links and the 2 finale links answer, no errors, no overflow at 390) and a real-mouse
// walk of the live day diagram: a group → a deed → the four tabs; an edge → «Чат» → the construction note → ✋ 30 and «изменён»; «Уточнить
// дорогу» to the end → «Перепланировать день» → the price; the duration slider rebuilds the day at once.
if (want("P2")) {
  const SECS = { b1: "gh100", b2: "gh200", b3: "gh300", b4: "gh400", bs: "gh450", b7: "gh700", b8: "gh800", fin: "gh900" }
  const st = (page) => page.locator("[data-gf] [data-status]").innerText().then((t) => t.replace(/\s+/g, " "))
  const chip = (page, id) => page.locator(`[data-leg="${id}"] [data-src]`).innerText()
  const flow = async (page) => { await page.locator("[data-block=gh700]").scrollIntoViewIfNeeded(); await page.waitForSelector('.react-flow__node[data-id="g-TYR-0"]', { timeout: 60000 }); await sleep(500) }
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open(vp, vp.width < 800 ? { isMobile: true, hasTouch: true } : {})
    for (const [k, id] of Object.entries(SECS)) {
      await page.waitForSelector(`[data-block=${id}]`, { state: "attached", timeout: 60000 })
      await page.locator(`[data-block=${id}]`).scrollIntoViewIfNeeded(); await sleep(k === "b7" ? 2500 : 1200)
      // a section on its own clock changes its height: shot by its rectangle, not by waiting for it to stand still
      const r = await rectOf(page, `[data-block=${id}]`)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `p2-${k}-${vp.width}.png`), fullPage: true, clip: { x: 0, y: r.y, width: vp.width, height: Math.min(r.h, 4000) } })
    }
    ok(`P2 ${vp.width}: every section of part two stands (with the secretary and the comparison, 988-fin)`, (await page.locator("[data-how] section").count()) === 10)
    await flow(page)
    ok(`P2 ${vp.width}: the canvas is frozen — .react-flow__node.draggable = 0`, (await page.locator(".react-flow__node.draggable").count()) === 0 && (await page.locator(".react-flow__node").count()) > 10,
      `${await page.locator(".react-flow__node.draggable").count()} of ${await page.locator(".react-flow__node").count()}`)
    ok(`P2 ${vp.width}: no word «перетаск» on the page`, !/перетаск/i.test(await page.evaluate(() => document.body.innerText)))
    ok(`P2 ${vp.width}: the day opens with «Не успеваете к юристу на 5 минут» and the road line`, /юристу на 5 минут/.test(await st(page)) && /2 по прямой.*1 без адреса.*1 вручную/.test(await page.locator("[data-road]").innerText().then((t) => t.replace(/\s+/g, " "))))
    ok(`P2 ${vp.width}: no overflow`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    if (vp.width === 1440) {
      // a group → a deed → the four tabs
      await page.click('.react-flow__node[data-id="g-TYR-0"]'); await sleep(300)
      ok("P2 walk: an open group's deeds are frozen too — .react-flow__node.draggable = 0", (await page.locator(".react-flow__node.draggable").count()) === 0 && (await page.locator('.react-flow__node[data-id="tyre"]').count()) === 1,
        `${await page.locator(".react-flow__node.draggable").count()} draggable`)
      await page.click('.react-flow__node[data-id="tyre"]'); await sleep(400)
      const tabs = await page.locator("[data-insp] [data-dv-tab]").evaluateAll((a) => a.map((e) => e.textContent.trim()))
      ok("P2 walk: a deed opens Описание · Чат · Карта · Артефакт", tabs.join(" · ") === "Описание · Чат · Карта · Артефакт", tabs.join(" · "))
      for (const t of ["chat", "map", "art"]) { await page.click(`[data-dv-tab=${t}]`); await sleep(350) }
      await page.click("[data-dv-tab=chat]"); await page.fill("[data-chat-input]", "Кстати, хорошо бы заменить фильтр в салоне, потому что много пыли"); await page.keyboard.press("Enter"); await sleep(1400)
      await page.click("[data-dv-tab=art]"); await sleep(300)
      ok("P2 walk: the matter's chat adds the cabin filter to the event's artifact", (await page.locator("[data-art-new]").count()) === 1)
      if (SHOTS) await page.locator("[data-gf]").screenshot({ path: join(SHOTS, "p2-walk-1-artifact-1440.png") })
      // the duration slider rebuilds the day at once (no replan), the price under it, «Отменить» undoes
      await page.click("[data-dv-tab=desc]"); await sleep(300)
      const th = page.locator("[data-dur-slider] [role=slider]"); await th.scrollIntoViewIfNeeded()
      const tb = await th.boundingBox(), tr = await page.locator("[data-dur-slider]").boundingBox()
      await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await page.mouse.down(); await page.mouse.move(tr.x + tr.width * 0.27, tb.y + tb.height / 2, { steps: 8 }); await page.mouse.up(); await sleep(400)
      const s1 = await st(page)
      ok("P2 walk: the slider recomputes the day at once", /разбору в офисе/.test(s1) && !/Вы изменили день/.test(s1) && /Цена решения/.test(await page.locator("[data-dur-price]").innerText()), `${await page.locator("[data-dur-val]").innerText()} · ${s1}`)
      if (SHOTS) { await page.locator("[data-dur-price]").scrollIntoViewIfNeeded(); await page.locator("[data-gf]").screenshot({ path: join(SHOTS, "p2-walk-2-duration-1440.png") }) }
      await page.click("[data-dur-price] button"); await sleep(300)
      ok("P2 walk: «Отменить» brings the day back", /юристу на 5 минут/.test(await st(page)))
      // an edge → «Чат» → the construction note → ✋ 30 and «изменён»
      await page.click("[data-insp] [aria-label='Закрыть']"); await sleep(300)
      await page.click('[data-leg="TYR>OFC"] button'); await sleep(300)
      const etabs = await page.locator("[data-insp] [data-dv-tab]").evaluateAll((a) => a.map((e) => e.textContent.trim()))
      ok("P2 walk: an edge opens Описание · Чат · Карта", etabs.join(" · ") === "Описание · Чат · Карта", etabs.join(" · "))
      await page.click("[data-dv-tab=chat]"); await page.fill("[data-chat-input]", "От шиномонтажа до офиса сейчас стройка, закладывай полчаса"); await page.keyboard.press("Enter"); await sleep(1400)
      ok("P2 walk: the note turns the edge to ✋ 30 and the day is changed", (await chip(page, "TYR>OFC")).includes("✋ 30") && /Вы изменили день/.test(await st(page)), `${await chip(page, "TYR>OFC")} · ${await st(page)}`)
      if (SHOTS) await page.locator("[data-gf]").screenshot({ path: join(SHOTS, "p2-walk-3-note-1440.png") })
      // «Уточнить дорогу» to the end → «Перепланировать день» → the price
      await page.click("button:has-text('План Геохрона')"); await sleep(300)
      await page.click("button:has-text('Уточнить дорогу')"); await sleep(300)
      const first = await page.locator("[data-walk] p").nth(1).innerText()
      for (let k = 0; k < 3; k++) { await page.click("[data-walk-n='10']"); await sleep(120); await page.click("[data-walk-always]"); await sleep(200) }
      ok("P2 walk: the thinnest coarse road comes first, the walk ends «Уточнено 3 из 3»", first === "Фотостудия → Юрист" && /Уточнено 3 из 3/.test(await page.locator("[data-walk-end]").innerText()), first)
      await page.click("[data-walk-replan]"); await sleep(400)
      const pr = (await page.locator("[data-price]").innerText()).replace(/\s+/g, " ")
      ok("P2 walk: «Перепланировать день» shows the price and the day fits", /Цена решения/.test(pr) && /день сходится/.test(pr) && !/Вы изменили/.test(await st(page)), pr.slice(0, 160))
      if (SHOTS) await page.locator("[data-gf]").screenshot({ path: join(SHOTS, "p2-walk-4-price-1440.png") })
    } else {
      // the phone: a deed opens the drawer as a sheet at the bottom
      await page.click('.react-flow__node[data-id="g-TYR-0"]'); await sleep(300); await page.click('.react-flow__node[data-id="tyre"]'); await sleep(400)
      ok("P2 390: a deed opens the drawer as a sheet with its four tabs", (await page.locator("[data-insp] [data-dv-tab]").count()) === 4)
      if (SHOTS) await page.screenshot({ path: join(SHOTS, "p2-walk-sheet-390.png") })
    }
    ok(`no errors on the page (P2 ${vp.width})`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
  // the 8 links of B8 and the 2 of the finale answer; a DOI is answered by its registry (doi.org → the publisher's page, 30x)
  const hrefs = await (async () => { const { ctx, page } = await open({ width: 1440, height: 900 }); const h = { src: await page.locator("[data-src-link]").evaluateAll((a) => a.map((e) => e.href)), fin: await page.locator("[data-fin-link]").evaluateAll((a) => a.map((e) => e.href)) }; await ctx.close(); return h })()
  const answer = async (u) => { try { const r = await fetch(u, { redirect: /doi\.org/.test(u) ? "manual" : "follow", headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(25000) }); return /doi\.org/.test(u) ? (r.status >= 300 && r.status < 400 && !!r.headers.get("location")) : r.status < 400 } catch { return false } }
  const res = await Promise.all([...hrefs.src, ...hrefs.fin].map(async (u) => [u, await answer(u)]))
  ok("P2: the 8 source links of B8 and the 2 finale links answer", hrefs.src.length === 8 && hrefs.fin.length === 2 && res.every(([, a]) => a), res.filter(([, a]) => !a).map(([u]) => u).join(" ") || `${hrefs.src.length}+${hrefs.fin.length}`)
  const md = await (await fetch(`${BASE}/ru/index.md`)).text()
  ok("P2: the Markdown twin of /ru carries part two", /Где у метода граница/.test(md) && /Геохрон приходит в каждом узле Fractera/.test(md))
}

// SEC — the secretary section (core step 988, SPEC.md §2.9): the eight moments of the approved stills (t = 1.2 … 39.0 s, frozen by the
// event «sec-seek») at 1440 and 390; at each the copy, the slide's clock, the yellow callout and the phone never overlap; no overflow; the
// card is Shantell Sans; ONE reminder in the feed at 19.0 and 27.4 with «15 минут назад» / «30 минут назад»; no console errors.
if (want("SEC")) {
  const TS = [1.2, 9.0, 19.0, 27.4, 30.0, 34.5, 36.1, 39.0]
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, page, errors } = await open(vp, vp.width < 800 ? { isMobile: true, hasTouch: true } : {})
    await page.locator("[data-block=gs100]").scrollIntoViewIfNeeded()
    await page.waitForSelector('[data-sec="root"][data-js]', { state: "attached", timeout: 60000 })
    const clash = []
    const facts = {}
    for (const [i, t] of TS.entries()) {
      await page.evaluate((t) => document.querySelector('[data-sec="root"]').dispatchEvent(new CustomEvent("sec-seek", { detail: t })), t); await sleep(300)
      const f = await page.evaluate(() => {
        const box = (e) => { if (!e || getComputedStyle(e).opacity === "0" || +getComputedStyle(e).opacity < 0.05) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null }
        const q = (sel) => document.querySelector(sel)
        const parts = { copy: box(q("[data-block=gs120]")), clock: box(q('[data-sec="clk"]')), callout: box(q('[data-sec="ytext"]')), phone: box(q("[data-block=gs134] [data-block=gt104]")) }
        const hit = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
        const names = Object.keys(parts), bad = []
        for (let x = 0; x < names.length; x++) for (let y = x + 1; y < names.length; y++) if (hit(parts[names[x]], parts[names[y]])) bad.push(`${names[x]}×${names[y]}`)
        const on = (k) => q(`[data-sec-m="${k}"]`).className.includes("on")
        const rems = ["rem1", "rem2", "rem3"].filter(on)
        const live = rems.map((k) => q(`[data-sec-m="${k}"] [data-sec^="live"]`).textContent).join(" | ")
        return { bad, rems: rems.length, live }
      })
      if (f.bad.length) clash.push(`${t}s: ${f.bad.join(", ")}`)
      facts[t] = f
      if (SHOTS) {
        const r = await rectOf(page, '[data-sec="root"]')
        await page.screenshot({ path: join(SHOTS, `sec-${i + 1}-${vp.width}.png`), fullPage: true, clip: { x: 0, y: r.y, width: vp.width, height: r.h } })
      }
    }
    ok(`SEC ${vp.width}: the copy, the clock, the callout and the phone never overlap at the eight moments`, clash.length === 0, clash.join(" | "))
    ok(`SEC ${vp.width}: ONE reminder in the feed at 19.0 and 27.4`, facts[19].rems === 1 && facts[27.4].rems === 1, `${facts[19].rems}, ${facts[27.4].rems}`)
    ok(`SEC ${vp.width}: the live line «15 минут назад» at 19.0 and «30 минут назад» at 27.4`, /Срок прошёл 15 минут назад/.test(facts[19].live) && /Срок прошёл 30 минут назад/.test(facts[27.4].live), `${facts[19].live} / ${facts[27.4].live}`)
    ok(`SEC ${vp.width}: the callout writes at 9.0 and «Выполнено» is edited in by 34.5`, /33 секунды назад/.test(facts[9].live) && /Выполнено в 16:00 · на 30 минут позже/.test(facts[34.5].live), `${facts[9].live} / ${facts[34.5].live}`)
    ok(`SEC ${vp.width}: the card's font is Shantell Sans`, /Shantell/.test(await page.evaluate(() => getComputedStyle(document.querySelector('[data-sec="recipe"]')).fontFamily)))
    ok(`SEC ${vp.width}: the sender is the bold first line «🗂 Секретарь», no blue group name`, await page.evaluate(() => { const w = [...document.querySelectorAll('[data-sec-m^="t"] [class*="who"]')]; return w.length > 0 && w.every((e) => e.textContent === "🗂 Секретарь" && getComputedStyle(e).fontWeight >= 700 && getComputedStyle(e).color === "rgb(0, 0, 0)") }))
    ok(`SEC ${vp.width}: no overflow`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    ok(`no errors on the page (SEC ${vp.width})`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }
}

// FIN — step 988-fin: the projects site's header and footer (no sign-in, «Геохрон» between «Проекты» and «Дизайн», the language switch
// only in the footer), the comparison and the questions, the structured data; and /en walked through part two, the live day diagram and
// the secretary with not one Cyrillic letter (Roma 3061).
if (want("FIN")) {
  for (const lang of ["ru", "en"]) {
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const tag = `FIN ${lang} ${vp.width}`
      const { ctx, page, errors } = await open(vp, vp.width < 800 ? { isMobile: true, hasTouch: true } : {}, `${BASE}/${lang}`)
      const shell = await page.evaluate(() => {
        const h = document.querySelector("[data-project-header]"), f = document.querySelector("[data-project-footer]")
        const shown = (e) => e.getClientRects().length > 0
        return {
          top: h ? [...h.querySelectorAll("nav a")].map((a) => a.textContent.trim()) : [], brand: h?.querySelector("a span")?.textContent ?? "",
          signIn: h ? [...h.querySelectorAll("a, button")].some((e) => /login|sign in|войти/i.test(`${e.getAttribute("href") ?? ""} ${e.textContent}`)) : true,
          headLang: h ? [...h.querySelectorAll("button, a")].some((e) => /language|язык/i.test(e.getAttribute("aria-label") ?? "")) : true,
          footLang: f ? [...f.querySelectorAll("button")].some((e) => shown(e) && /language/i.test(e.getAttribute("aria-label") ?? "")) : false,
          foot: f ? [...f.querySelectorAll("nav a")].map((a) => a.textContent.trim()) : [],
          pair: !!document.querySelector("[data-block=gc035]"),
          ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((x) => JSON.parse(x.textContent)["@type"]),
        }
      })
      const T = lang === "ru" ? ["Старт", "Проекты", "Геохрон", "Дизайн"] : ["Start", "Projects", "Geochron", "Design"]
      if (vp.width >= 1280) ok(`${tag}: the header reads ${T.join(" · ")}, the brand is ${lang === "ru" ? "Геохрон" : "Geochron"}`, shell.top.join(" · ") === T.join(" · ") && shell.brand === (lang === "ru" ? "Геохрон" : "Geochron"), `${shell.brand}: ${shell.top.join(" · ")}`)
      ok(`${tag}: no sign-in and no language switch in the header; the switch is in the footer; the landing's own pair is gone`, !shell.signIn && !shell.headLang && shell.footLang && !shell.pair, JSON.stringify({ signIn: shell.signIn, headLang: shell.headLang, footLang: shell.footLang, pair: shell.pair }))
      ok(`${tag}: the footer carries the Fractera sites and the four legal pages`, shell.foot.length === 8 && shell.foot[2] === T[2], shell.foot.join(" · "))
      ok(`${tag}: structured data WebPage and FAQPage`, shell.ld.includes("WebPage") && shell.ld.includes("FAQPage"), shell.ld.join(","))
      const bad = []
      for (const id of ["gh100", "gh200", "gh300", "gh400", "gh450", "gh700", "gh800", "gs100", "gv100", "gh900", "gq100"]) {
        await page.locator(`[data-block=${id}]`).first().scrollIntoViewIfNeeded(); await sleep(id === "gh700" ? 2500 : 900)
        if (lang === "en") await enCheck(page, id, bad)
        if (SHOTS && ["gv100", "gq100", "gh700", "gs100"].includes(id)) { const r = await rectOf(page, `[data-block=${id}]`); await page.screenshot({ path: join(SHOTS, `fin-${lang}-${id}-${vp.width}.png`), fullPage: true, clip: { x: 0, y: r.y, width: vp.width, height: Math.min(r.h, 4000) } }) }
      }
      const cards = await page.locator("[data-block=gv121]").count(), qs = await page.locator("[data-block=gq113]").count()
      ok(`${tag}: the comparison has three cards and the questions five`, cards === 3 && qs === 5, `${cards} cards, ${qs} questions`)
      const order = await page.evaluate(() => { const y = (q) => { const e = document.querySelector(q); return e ? e.getBoundingClientRect().top + scrollY : -1 }; return [y("[data-block=gs100]"), y("[data-block=gv100]"), y("[data-block=gh900]"), y("[data-block=gq100]"), y("[data-project-footer]")] })
      ok(`${tag}: secretary → comparison → finale → questions → footer`, order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])), order.join(" < "))
      // the live day diagram in the visitor's language: a group, a deed and its four tabs, an edge's chat note
      await page.locator("[data-block=gh700]").scrollIntoViewIfNeeded(); await page.waitForSelector('.react-flow__node[data-id="g-TYR-0"]', { timeout: 60000 }); await sleep(500)
      await page.click('.react-flow__node[data-id="g-TYR-0"]'); await sleep(300); await page.click('.react-flow__node[data-id="tyre"]'); await sleep(400)
      const tabs = await page.locator("[data-insp] [data-dv-tab]").evaluateAll((a) => a.map((e) => e.textContent.trim()))
      const want4 = lang === "ru" ? "Описание · Чат · Карта · Артефакт" : "Details · Chat · Map · Artifact"
      ok(`${tag}: a deed of the diagram opens ${want4}`, tabs.join(" · ") === want4, tabs.join(" · "))
      for (const t of ["chat", "map", "art", "desc"]) { await page.click(`[data-dv-tab=${t}]`); await sleep(350); if (lang === "en") await enCheck(page, `diagram tab ${t}`, bad) }
      if (vp.width >= 1280) {
        await page.click("[data-dv-tab=chat]"); await page.fill("[data-chat-input]", lang === "ru" ? "Кстати, хорошо бы заменить фильтр в салоне, потому что много пыли" : "By the way, the cabin filter could do with a change, there’s a lot of dust"); await page.keyboard.press("Enter"); await sleep(1400)
        await page.click("[data-dv-tab=art]"); await sleep(300)
        ok(`${tag}: the matter's chat adds the cabin filter to the artifact`, (await page.locator("[data-art-new]").count()) === 1)
        if (lang === "en") await enCheck(page, "diagram artifact", bad)
        await page.click(`[data-insp] [aria-label='${lang === "ru" ? "Закрыть" : "Close"}']`); await sleep(300)
        await page.click('[data-leg="TYR>OFC"] button'); await sleep(300)
        await page.click("[data-dv-tab=map]"); await sleep(600); if (lang === "en") await enCheck(page, "edge map", bad)
        const mapSrc = await page.locator("[data-insp] img").first().getAttribute("src").catch(() => "")
        ok(`${tag}: the edge's map is the ${lang} picture`, lang === "en" ? /-en\.jpg$/.test(mapSrc ?? "") : /TYR-OFC\.jpg$/.test(mapSrc ?? ""), mapSrc)
        await page.click("[data-dv-tab=chat]"); await page.fill("[data-chat-input]", lang === "ru" ? "От шиномонтажа до офиса сейчас стройка, закладывай полчаса" : "There are roadworks between the tyre fitter and the office now, allow half an hour"); await page.keyboard.press("Enter"); await sleep(1400)
        ok(`${tag}: the road note turns the edge to ✋ 30`, (await page.locator('[data-leg="TYR>OFC"] [data-src]').innerText()).includes("✋ 30"), await page.locator('[data-leg="TYR>OFC"] [data-src]').innerText())
        if (lang === "en") await enCheck(page, "edge note", bad)
        if (SHOTS) await page.locator("[data-gf]").screenshot({ path: join(SHOTS, `fin-${lang}-diagram-note-1440.png`) })
      }
      // the secretary at 19.0 s: one reminder, «15 minutes ago»
      await page.locator("[data-block=gs100]").scrollIntoViewIfNeeded(); await page.waitForSelector('[data-sec="root"][data-js]', { state: "attached", timeout: 60000 })
      await page.evaluate(() => document.querySelector('[data-sec="root"]').dispatchEvent(new CustomEvent("sec-seek", { detail: 19 }))); await sleep(300)
      const live = await page.evaluate(() => [...document.querySelectorAll('[data-sec-m^="rem"]')].filter((e) => e.className.includes("on")).map((e) => e.querySelector('[data-sec^="live"]')?.textContent ?? "").join(" | "))
      ok(`${tag}: the secretary's live line at 19 s`, lang === "ru" ? /15 минут назад/.test(live) : /Overdue 15 minutes ago/.test(live), live)
      if (lang === "en") { await enCheck(page, "secretary 19s", bad); ok(`${tag}: not one Cyrillic letter through part two, the diagram, the secretary, the comparison and the questions`, bad.length === 0, [...new Set(bad)].slice(0, 8).join(" | ")) }
      ok(`${tag}: no overflow`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
      ok(`no errors on the page (${tag})`, errors.length === 0, errors.join(" | "))
      await ctx.close()
    }
  }
  for (const lang of ["ru", "en"]) {
    const md = await (await fetch(`${BASE}/${lang}/index.md`)).text()
    ok(`FIN ${lang}: the Markdown twin carries part two, the comparison and the questions`, lang === "ru" ? /Где у метода граница/.test(md) && /## Геохрон и Личный Штаб/.test(md) && /## Вопросы и ответы/.test(md) : /Where the method has its limits/.test(md) && /## Geochron and the Personal HQ/.test(md) && /## Questions and answers/.test(md) && !/[А-Яа-яЁё]/.test(md))
  }
}

await browser.close()
console.log(failed ? `${failed} FAILED` : "ALL PASSED")
process.exit(failed ? 1 : 0)
