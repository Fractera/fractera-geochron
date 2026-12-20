"use client"
// @local — screen three of the Geochron landing (round 4 + round 5 A; the approved reference is timeline.ru.html in the landing's folder):
// «Что запланировано и что идёт сейчас» — every matter of Claire's Thursday is a track under a ruler of days, nights and moons; a band is the
// matter's life (an open end fades beyond the window), dots are her steps (a ring until the now passes it, then filled), stripes run without
// her, a step born at a minute pops in at that minute and its band grows to it, a step past the right edge is a chip «сб 08:20 ›». The white
// now line stands at 20 % of the width; about 30 hours are seen (12 on a phone); 06:00 → 23:00 at about 20 minutes a second, a short hold at
// every birth, a loop 3 s after the end; it plays only while the board is in view, and the pause right of the remote stops it (J). The remote (« ‹ clock › »)
// jumps to an event; every event the film reaches or a press lands on plays its effect: the other rows dim, the reminder's card flashes in the
// centre for 3 s, and a trip adds, 0.5 s later, a 300 px drawer with its map and legs (a bottom sheet on a phone). It never takes the wheel or
// a touch (screen two owns them) and has no inner scroll. Reduced motion: 23:00, still.
import "@fontsource/share-tech-mono/400.css"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { H2 } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import type { BoardEvent } from "./day"
import { useGeo } from "./geo.client"
import { PauseButton } from "./pause-button.client"
import { ClaireAvatar, WhenLine } from "./when-line"
import s from "./board.module.css"

const PITCH = 30
const BEHIND = 0.2
const SPEED = 20 // film minutes a second
const bare = { variant: "bare", size: "bare" } as const
const hm = (m: number) => {
  const d = ((Math.floor(m) % 1440) + 1440) % 1440
  return `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`
}

type Fx = { ev: BoardEvent; t0: number; dur: number }
type Tip = { x: number; y: number; t: string; text: string }

export function Board() {
  const { DAY, EVENTS, num } = useGeo()
  const B = DAY.board
  const U = DAY.ui
  const EVS = B.events
  const KEYS = EVS.filter((e) => e.key)
  const BIRTHS = B.tracks.flatMap((t) => [t.born, ...t.dots.map((d) => d[2])]).filter((b): b is number => typeof b === "number")
  const when = (m: number) => (m >= 1440 ? `${B.wd[Math.floor(m / 1440)]} ` : "") + hm(m)
  const boardRef = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(1200)
  const [now, setNow] = useState(B.start)
  const [userPaused, setUserPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const [calm, setCalm] = useState(false)
  const [fx, setFx] = useState<Fx | null>(null)
  const [drawer, setDrawer] = useState(false)
  const [tip, setTip] = useState<Tip | null>(null)
  const seen = useRef(new Set<string>())
  const live = useRef({ now: B.start, fx: null as Fx | null, hold: 0, playing: false })
  const timers = useRef<number[]>([])
  const playing = inView && !userPaused && !calm
  live.current.playing = playing
  const span = w < 600 ? 720 : 1800
  const X = useCallback((m: number) => ((m - now) / span) * w + BEHIND * w, [now, span, w])

  const setTime = (m: number) => { live.current.now = m; setNow(m) }
  const clearTimers = () => { for (const id of timers.current) clearTimeout(id); timers.current = [] }
  const endFx = useCallback(() => { clearTimers(); live.current.fx = null; setFx(null); setDrawer(false) }, [])
  const startFx = useCallback((ev: BoardEvent) => {
    clearTimers()
    const f = { ev, t0: performance.now(), dur: ev.trip ? 4600 : 3000 }
    live.current.fx = f
    setFx(f)
    setDrawer(false)
    if (ev.trip) {
      timers.current.push(window.setTimeout(() => setDrawer(true), 500))
      timers.current.push(window.setTimeout(() => setDrawer(false), 4000))
    }
    // the effect ends by itself even while the film stands (a press on a paused board)
    timers.current.push(window.setTimeout(() => { if (live.current.fx === f) endFx() }, f.dur))
  }, [endFx])
  const goTo = (ev: BoardEvent | undefined) => { if (!ev) return; endFx(); setTime(ev.t); startFx(ev) }
  const step = (d: number) => goTo(d > 0 ? EVS.find((e) => e.t > live.current.now + 0.01) : [...EVS].reverse().find((e) => e.t < live.current.now - 0.01))
  const jump = (d: number) => goTo(d > 0 ? KEYS.find((e) => e.t > live.current.now + 0.01) : [...KEYS].reverse().find((e) => e.t < live.current.now - 0.01))

  // its width, its view, the visitor's wish for less motion
  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    // in view: 40 % of the board, or — the board is taller than a phone's screen — 40 % of the screen covered by it
    const io = new IntersectionObserver((es) => { const e = es[es.length - 1]; setInView(e.intersectionRatio >= 0.4 || e.intersectionRect.height >= innerHeight * 0.4) }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] })
    io.observe(el)
    const mq = matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => { setCalm(mq.matches); if (mq.matches) setTime(B.end) }
    on()
    mq.addEventListener("change", on)
    return () => { ro.disconnect(); io.disconnect(); mq.removeEventListener("change", on); clearTimers() }
  }, [])

  // the film
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = 0
    const tick = (ts: number) => {
      const dt = last ? Math.min(ts - last, 100) : 0
      last = ts
      const L = live.current
      if (L.fx) { /* the effect holds the film; its own timer ends it */ }
      else if (L.hold > 0) L.hold -= dt
      else {
        const prev = L.now
        let next = prev + (dt / 1000) * SPEED
        const ev = EVS.find((e) => e.t > prev && e.t <= next)
        if (ev) next = ev.t
        if (BIRTHS.some((b) => b > prev && b <= next)) L.hold = 900
        if (next >= B.end) {
          next = B.end
          L.hold = 3000
          timers.current.push(window.setTimeout(() => { if (live.current.playing) { seen.current.clear(); setTime(B.start) } }, 3000))
        }
        setTime(next)
        if (ev) startFx(ev)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, startFx])

  // a click on the ruler: that moment, the film stands
  const onRuler = (e: React.MouseEvent) => {
    const r = boardRef.current!.getBoundingClientRect()
    const m = Math.max(B.start, Math.min(B.end, live.current.now + ((e.clientX - r.left - BEHIND * w) / w) * span))
    endFx()
    setUserPaused(true)
    seen.current = new Set()
    setTime(m)
  }

  const ruler = useMemo(() => {
    const a = now - BEHIND * span
    const b = a + span
    const nights: { l: number; w: number; moon: number; d: number; name: number | null }[] = []
    for (let d = Math.floor(a / 1440) - 1; d <= Math.ceil(b / 1440); d++) {
      const n0 = d * 1440 - 120 // a night: 22:00 → 07:00
      const n1 = d * 1440 + 420
      nights.push({ l: X(n0), w: X(n1) - X(n0), moon: X(d * 1440 + 150), d, name: d >= 0 && d < B.days.length ? Math.max(X(n1) + 10, 8) : null })
    }
    const every = span > 1000 ? 120 : 180
    const hours: { m: number; x: number; big: boolean; label: string | null }[] = []
    for (let m = Math.ceil(a / 60) * 60; m <= b; m += 60) hours.push({ m, x: X(m), big: m % every === 0, label: m % every === 0 && m % 1440 !== 0 ? hm(m) : null })
    return { nights, hours }
  }, [now, span, X])

  const rows = useMemo(() => {
    let active = -1
    let best = 1e9
    const out = B.tracks.map((t, i) => {
      if (t.born && now < t.born) return null
      const born = t.dots.filter((d) => !d[2] || d[2] <= now)
      const end = t.to === 1e5 ? 1e5 : Math.max(t.to, ...born.map((d) => d[0]))
      const x0 = Math.max(X(t.from), -60)
      const x1 = Math.min(X(end), w + 60)
      if (x1 < 24) return null
      const past = born.filter((d) => d[0] <= now).map((d) => now - d[0])
      const near = past.length ? Math.min(...past) : 1e9
      if (near <= 60 && near < best) { best = near; active = i }
      const lw = t.name.length * 7.6 + 16
      const lx = Math.max(x0, 0) + 12
      const fits = x1 - lx >= lw
      const dots = born.flatMap((d) => {
        const x = X(d[0])
        if (x < -10 || x > w - 4) return []
        const key = t.m + d[0]
        const fresh = !!d[2] && !seen.current.has(key)
        if (fresh && playing) seen.current.add(key)
        return [{ x, done: d[0] <= now, pop: fresh && playing && !calm, t: when(d[0]), text: d[1], k: d[0] }]
      })
      const beyond = born.filter((d) => X(d[0]) > w - 4).sort((p, q) => p[0] - q[0])[0]
      const runs = t.runs.map((r) => ({ a: Math.max(X(r[0]), -60), b: Math.min(X(r[1]), w + 60) })).filter((r) => r.b > -10 && r.a < w + 10)
      return { i, t, x0, x1, contL: X(t.from) < 0, contR: X(end) > w, fits, lx: fits ? lx : Math.max(x1, 0) + 10, dots, runs, chip: beyond ? `${when(beyond[0])} ›` : null }
    })
    return { out, active }
  }, [now, X, w, playing, calm])

  const onDot = (e: React.PointerEvent) => {
    const d = (e.target as HTMLElement).closest<HTMLElement>("[data-dot]")
    if (!d) return
    const r = d.getBoundingClientRect()
    const b = boardRef.current!.getBoundingClientRect()
    setTip({ x: r.left - b.left + r.width / 2, y: r.top - b.top, t: d.dataset.t ?? "", text: d.dataset.s ?? "" })
  }
  const offDot = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest("[data-dot]")) setTip(null) }

  // the event the board is on: the last one the now has reached (before the first — the first)
  const cur = Math.max(0, EVS.findLastIndex((e) => e.t <= now + 0.01))
  const ev = fx?.ev
  const trip = ev?.trip
  const legA = trip?.legs[0]
  const legB = trip?.legs[trip.legs.length - 1]
  return (
    <section data-block="gb001" id="deeds" className={s.root} aria-label={B.ui.label}>
      <div data-block="gb010" data-app-column className={s.top}>
        <div data-block="gb011" className={s.intro}>
          {/* H: screen two's line with Claire's avatar; it follows the event the board is on */}
          <WhenLine ev={EVENTS[cur]} lead={<ClaireAvatar />} className={s.kickLine} />
          <H2 data-block="gb013" className={s.h2}>{B.intro.title}</H2>
          <p data-block="gb014" className={s.text}>{B.intro.text}</p>
        </div>
        <div data-block="gb026" className={s.remoteRow}>
        <div data-block="gb020" role="group" aria-label={U.timeGroup} className={s.remote}>
          <Button data-block="gb021" type="button" {...bare} className={s.jump} aria-label={U.prevKey} onClick={() => jump(-1)}><ChevronsLeft aria-hidden /></Button>
          <Button data-block="gb022" type="button" {...bare} className={s.step} aria-label={U.stepBack} onClick={() => step(-1)}><ChevronLeft aria-hidden /></Button>
          <span data-block="gb023" className={s.clock} aria-live="off">{hm(now)}</span>
          <Button data-block="gb024" type="button" {...bare} className={s.step} aria-label={U.stepFwd} onClick={() => step(1)}><ChevronRight aria-hidden /></Button>
          <Button data-block="gb025" type="button" {...bare} className={s.jump} aria-label={U.nextKey} onClick={() => jump(1)}><ChevronsRight aria-hidden /></Button>
        </div>
        {/* J: the pause right of the remote, outside its pill — the same button as screen two's; it stops the film and plays it on */}
        <PauseButton data-block="gb080" paused={!playing} onToggle={() => { if (!calm) setUserPaused((v) => !v) }} pause={B.ui.pause} play={B.ui.play} />
      </div>
      </div>

      <TooltipProvider delayDuration={0}>
        <div data-block="gb030" ref={boardRef} data-gc-board data-now={hm(now)} data-playing={playing ? "1" : "0"} data-inview={inView ? "1" : "0"} data-fx={ev ? ev.hm : ""} className={cn(s.board, ev && s.fx)}>
          <div data-block="gb031" className={s.ruler} onClick={onRuler} aria-label={B.ui.ruler}>
            {ruler.nights.map((n) => (
              <span key={n.d}>
                <i className={s.night} style={{ left: n.l, width: n.w }} />
                <i className={s.moon} style={{ left: n.moon }}>☾</i>
                {n.name !== null && <span className={s.dayname} style={{ left: n.name }}>{B.days[n.d]}</span>}
              </span>
            ))}
            {ruler.hours.map((h) => (
              // keyed by the minute: while the board is not measured yet (width 0) every x is 0
              <span key={h.m}>
                <i className={s.hour} style={{ left: h.x, height: h.big ? 10 : 6 }} />
                {h.label && <span className={s.hl} style={{ left: h.x }}>{h.label}</span>}
              </span>
            ))}
          </div>

          <div data-block="gb040" className={s.rows} style={{ height: B.tracks.length * PITCH + 24 }} onPointerOver={onDot} onPointerOut={offDot}>
            {ruler.nights.map((n) => <i key={n.d} className={s.night} style={{ left: n.l, width: n.w }} />)}
            {rows.out.map((r) => r && (
              <div data-block="gag99"
                key={r.t.m} data-row={r.i} data-matter={r.t.m}
                className={cn(s.row, r.i === rows.active && s.on, ev && ev.matter === r.t.m && s.hit)}
                style={{ top: 12 + r.i * PITCH, color: `var(--${r.t.sec})` }}
              >
                <i className={cn(s.bar, r.contL && s.contL, r.contR && s.contR)} style={{ left: r.x0, width: Math.max(r.x1 - r.x0, 6), background: `var(--${r.t.sec})` }} />
                {r.runs.map((u, k) => <i key={k} className={s.run} style={{ left: u.a, width: u.b - u.a }} />)}
                <span className={cn(s.label, !r.fits && s.out)} style={{ left: r.lx }}>{r.t.name}</span>
                {r.dots.map((d) => (
                  <i key={d.k} data-dot data-t={d.t} data-s={d.text} data-pop={d.pop ? "1" : undefined} className={cn(s.dot, d.done && s.done, d.pop && s.pop)} style={{ left: d.x }} />
                ))}
                {r.chip && <span data-chip className={s.chip}>{r.chip}</span>}
              </div>
            ))}
          </div>

          <div data-block="gb050" className={s.now} style={{ left: BEHIND * w - 1 }}><span data-block="gb051" className={s.pill}>{hm(now)}</span></div>

          <Tooltip open={!!tip}>
            <TooltipTrigger asChild>
              <span aria-hidden className={s.tipAnchor} style={{ left: tip?.x ?? 0, top: tip?.y ?? 0 }} />
            </TooltipTrigger>
            <TooltipContent data-block="gb052" side="top"><b>{tip?.t}</b><br />{tip?.text}</TooltipContent>
          </Tooltip>

          {/* the effect of an event: the reminder's card in the centre (at the top on a phone) */}
          <div data-block="gb060" role="status" aria-live="polite" data-gc-note={ev ? "1" : "0"} className={cn(s.note, ev && s.noteOn)}>
            {ev && <>
              <p data-block="gb061" className={s.cap}>{B.ui.noteCap} · {ev.remAt}</p>
              <p data-block="gb062" className={s.h}>{ev.hm} · {ev.title}</p>
              <p data-block="gb063" className={s.q}>{ev.text}</p>
              <p data-block="gb064" className={s.btns}><span>{B.ui.toProjects}</span></p>
            </>}
          </div>
          {/* a trip: its drawer, 0.5 s after the card (a bottom sheet on a phone) */}
          <aside data-block="gb070" aria-label={B.ui.trip} data-gc-drawer={drawer ? "1" : "0"} className={cn(s.drawer, drawer && s.drawerOn)}>
            {trip && legA && legB && <>
              {/* eslint-disable-next-line @next/next/no-img-element -- a 16:9 map of the trip, already sized; lazy */}
              <img data-block="gb071" alt={B.ui.mapAlt} src={`/geochron/${trip.img}`} loading="lazy" className={s.map} />
              <p data-block="gb072" className={s.route}>{legA.from} → {legB.to}</p>
              <p data-block="gb073" className={s.when}>{legA.dep}–{legB.arr}</p>
              {trip.legs.map((l, k) => (
                <div data-block="gb074" key={k} className={s.leg}>
                  <p data-block="gb075" className={s.lw}>{l.mode === "car" ? "🚗" : l.mode === "walk" ? "🚶" : "🚌"} {l.words}</p>
                  <div data-block="gb076" className={s.chips}>
                    <span>{l.from} → {l.to}</span>
                    <span>{num(l.km)} {B.ui.km}</span>
                    <span>{l.min} {B.ui.min}</span>
                  </div>
                </div>
              ))}
              {trip.dashed.map((d, k) => <p data-block="gb077" key={k} className={s.dash}>{B.ui.dashed} {d}</p>)}
            </>}
          </aside>

        </div>
      </TooltipProvider>
    </section>
  )
}
