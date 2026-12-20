"use client"
// @local — screen two of the Geochron landing: the engine of one day, a client island (engine.ru.html is the spec; its texts are in day-ru.json only).
// Round 5, B (the architect): on the desktop the page scrolls through screen two like any page — no pinned stage, no wheel or swipe that
// switches the time. In view, the phone plays the event's scene and 5 s after it ends the next event comes by itself; ↓ → step forward,
// ↑ ← back; the remote, the scale and the map move it too; the pause right of the phone stops the phone and the autoplay. Below 1280 px
// screen two is the tuner (round 6, day-tuner.client.tsx): the same event, the same autoplay; the live phone lives in the layout shown.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/geist/wght.css"
import "@fontsource/share-tech-mono/400.css"
import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileText, Map as MapIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { H2, H3, H4 } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { T0, T1, TOP, H, fmt, tm, yAt } from "./day"
import { useGeo } from "./geo.client"
import { MORNING_AT, morningOf } from "./feed"
import { Screen, phoneWords, type ScreenState } from "./phone"
import { DayTuner } from "./day-tuner.client"
import { PauseButton } from "./pause-button.client"
import { WhenLine } from "./when-line"
import s from "./day-engine.module.css"

// the map (MapLibre is heavy) loads when the scene nears the viewport; the page is whole without it
const DayMap = dynamic(() => import("./day-map.client").then((m) => m.DayMap), { ssr: false })
// the phone: drawn still on the server (the morning card), its player (the scenes, the kit's artifact tool) loads with the map
// its still screen while it loads: the morning card in the visitor's language (read from the provider)
function StillScreen() {
  const { DAY, SLIDE } = useGeo()
  const st: ScreenState = { feed: [morningOf(SLIDE)], clock: MORNING_AT }
  return <Screen st={st} w={phoneWords(DAY.ui)} />
}
const PhonePlayer = dynamic(() => import("./phone-player.client").then((m) => m.PhonePlayer), { ssr: false, loading: () => <StillScreen /> })
const NARROW = "(max-width: 1279px)"
const MOTION = "(hover: hover) and (min-width: 1280px) and (prefers-reduced-motion: no-preference)"
const bare = { variant: "bare", size: "bare" } as const
const AUTO_NEXT = 5000 // the next event comes 5 s after the phone's scene has ended (round 5, B)
export function DayEngine() {
  const { DAY, EVENTS, KEY_INDEX, N } = useGeo()
  const WORDS = phoneWords(DAY.ui)
  const HOURS = DAY.ui.scaleLabels.map((l) => tm(l))
  const TICKS = Array.from({ length: (T1 - T0) / 30 + 1 }, (_, k) => T0 + k * 30).filter((t) => !HOURS.includes(t))
  const DOTS = EVENTS.map((e) => Math.round(yAt(tm(e.t))))
  const rootRef = useRef<HTMLDivElement>(null)
  const secRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  const [narrow, setNarrow] = useState(false) // read in an effect: the island is rendered on the server too, the page is whole without JavaScript
  const [near, setNear] = useState(false) // the scene is near the viewport: the map and the phone's player load
  const [idx, setIdx] = useState(0)
  // before any step the clock shows the FIRST event's time — never the scale's start (round 5, G)
  const [time, setTime] = useState(() => tm(EVENTS[0].t))
  const [lit, setLit] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  // «« and »» go dark only when no key moment is left behind / ahead (»» at 20:00 is right: 21:55 is not a key moment)
  const [keyBack, setKeyBack] = useState(false)
  const [keyAhead, setKeyAhead] = useState(true)
  const [view, setView] = useState<"text" | "map">("text")
  const [person, setPerson] = useState(false)
  const [inView, setInView] = useState(false)
  const [paused, setPaused] = useState(false)
  const [touching, setTouching] = useState(false) // a finger holds the tuner: the autoplay waits until it lets go

  // the freshest state for the listeners registered once
  const live = useRef({ narrow, idx })
  live.current = { narrow, idx }

  // round 5, B (the architect: no swipes on the desktop): the event is the state everywhere — never the scroll. The page scrolls through
  // screen two like any page; the event moves by the autoplay, the keys, the remote, the scale and the map.
  const setManual = (k: number) => {
    setIdx(k)
    setTime(tm(EVENTS[k].t))
    setLit(k + 1)
    setAtStart(k === 0)
    setAtEnd(k === N - 1)
    const t = tm(EVENTS[k].t)
    setKeyBack(KEY_INDEX.some((q) => tm(EVENTS[q].t) < t - 1))
    setKeyAhead(KEY_INDEX.some((q) => tm(EVENTS[q].t) > t + 1))
  }
  const closePerson = () => setPerson(false)
  const go = (k: number) => { closePerson(); setManual(k) }
  // past the first or the last event the remote takes the visitor out of the screen, as before
  const leaveUp = () => { closePerson(); if (!live.current.narrow) scrollTo({ top: Math.max(0, secRef.current!.offsetTop - innerHeight * 0.85), behavior: "smooth" }) }
  const leaveDown = () => { closePerson(); if (!live.current.narrow) scrollTo({ top: secRef.current!.offsetTop + secRef.current!.offsetHeight - innerHeight * 0.4, behavior: "smooth" }) }
  const now = () => tm(EVENTS[live.current.idx].t)
  const jump = (d: number) => {
    const t = now()
    const k = d > 0 ? KEY_INDEX.find((i) => tm(EVENTS[i].t) > t + 1) : [...KEY_INDEX].reverse().find((i) => tm(EVENTS[i].t) < t - 1)
    if (k === undefined) return d > 0 ? leaveDown() : leaveUp()
    go(k)
  }
  const step = (d: number) => {
    const k = live.current.idx + d
    if (k < 0) return leaveUp()
    if (k > N - 1) return leaveDown()
    go(k)
  }
  // a dot of the map: the next event at that place after this moment (none left: its first of the day)
  const pick = (place: string) => {
    const t = now()
    const k = EVENTS.findIndex((e) => e.at === place && tm(e.t) > t + 1)
    const first = EVENTS.findIndex((e) => e.at === place)
    go(k >= 0 ? k : first)
  }
  const api = useRef({ step })
  api.current = { step }

  // the width: the desktop layout at 1280 px and wider, the stacked one below (its new version is agreed separately — untouched here)
  useEffect(() => {
    const mq = window.matchMedia(NARROW)
    const on = () => setNarrow(mq.matches)
    on() // ✗ round 2 read it only on a change: a phone stayed in the film's mode
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  // the ball stands at the event's time on the scale
  useEffect(() => { if (ballRef.current) ballRef.current.style.top = `${yAt(time)}px` }, [time])
  // any move of the event closes the portrait card
  useEffect(() => setPerson(false), [idx])

  // screen two is in view: the autoplay runs and the keys belong to it; out of view — everything waits (the layout shown is observed)
  useEffect(() => {
    const el = narrow ? boxRef.current : stageRef.current
    if (!el) return
    const io = new IntersectionObserver((es) => setInView(es[es.length - 1].intersectionRatio >= 0.4), { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] })
    io.observe(el)
    return () => io.disconnect()
  }, [narrow])
  // the keys on the desktop: ↓ and → the next event, ↑ and ← the previous one — only while screen two is in view
  useEffect(() => {
    if (narrow || !inView) return
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); api.current.step(1) }
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); api.current.step(-1) }
    }
    addEventListener("keydown", key)
    return () => removeEventListener("keydown", key)
  }, [narrow, inView])
  // the autoplay (the desktop and the tuner alike): 5 s after the phone's scene has ended the next event comes by itself; the pause, leaving the view or any
  // move of the event cancels the wait
  const [doneAt, setDoneAt] = useState<number | null>(null)
  useEffect(() => setDoneAt(null), [idx])
  useEffect(() => {
    if (paused || touching || !inView || doneAt !== idx || idx >= N - 1) return
    const id = setTimeout(() => api.current.step(1), AUTO_NEXT)
    return () => clearTimeout(id)
  }, [paused, touching, inView, doneAt, idx])

  // the phone follows the pointer a little (the part of the Projects landing: --mx / --my from the pointer, a glare moves over the glass);
  // not on a phone, without a mouse or when the visitor asked for less motion
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !window.matchMedia(MOTION).matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        stage.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
        stage.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
      })
    }
    const leave = () => {
      stage.style.setProperty("--mx", "0")
      stage.style.setProperty("--my", "0")
    }
    addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
      cancelAnimationFrame(frame)
    }
  }, [])
  // the map and the phone's player are loaded when the scene comes near the viewport
  useEffect(() => {
    const root = rootRef.current
    if (!root || near) return
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: "800px 0px" })
    io.observe(root)
    return () => io.disconnect()
  }, [near])

  // a click on the scale: the nearest of all the events
  const onScale = (e: React.MouseEvent) => {
    const r = scaleRef.current!.getBoundingClientRect()
    const t = T0 + ((e.clientY - r.top - TOP) / H) * (T1 - T0)
    let best = 0
    EVENTS.forEach((v, i) => { if (Math.abs(tm(v.t) - t) < Math.abs(tm(EVENTS[best].t) - t)) best = i })
    go(best)
  }

  const ev = EVENTS[idx]
  const u = DAY.ui
  // the phone's frame: drawn in both layouts, the live player only in the one shown (the other keeps the still morning screen)
  const phone = (live: boolean, glare: boolean) => (
    <div data-block="gx102" className={s.metal}><div data-block="gx103" className={s.bezel}><div data-block="gx104" className={s.screen}>
      {live && near ? <PhonePlayer index={idx} words={WORDS} hold={paused} onDone={setDoneAt} shown={narrow ? inView : undefined} /> : <StillScreen />}
      <div data-block="wbv1h" className={s.island} />
      {glare && <span aria-hidden className={s.glare} />}
    </div></div></div>
  )
  return (
    <div data-block="gx001" ref={rootRef} id="day" className={s.root}>
      <section data-block="gx010" className={cn(s.intro, s.stars)}>
        <p data-block="gx011" className={s.kicker}><i aria-hidden>🌆</i>{DAY.intro.kicker}</p>
        <H2 data-block="gx012" className={s.introTitle}>{DAY.intro.title}</H2>
        <p data-block="gx013" className={s.introText}>{DAY.intro.text}</p>
      </section>

      <section data-block="gx015" className={s.m2} aria-label={u.stageLabel}>
        <DayTuner
          idx={idx} onIdx={go} step={step} jump={jump} atStart={atStart} atEnd={atEnd} keyBack={keyBack} keyAhead={keyAhead}
          paused={paused} onPause={() => setPaused((v) => !v)} onTouch={setTouching} phone={phone(narrow, false)} near={near && narrow} pick={pick} boxRef={boxRef}
        />
      </section>

      <section data-block="gx020" ref={secRef} className={s.day} aria-label={u.stageLabel}>
        <div data-block="gx021" ref={stageRef} className={cn(s.stage, s.stars)} data-view={view} data-person={person ? "1" : "0"}>
          <div data-block="gx022" className={s.grid}>
            <div data-block="gx030" className={s.scale} onClick={onScale} aria-hidden>
              <div data-block="gx031" ref={scaleRef} className={s.scaleIn}>
                {TICKS.map((t) => <i key={t} className={s.tick} style={{ top: `${yAt(t)}px` }} />)}
                {HOURS.map((t, k) => <div data-block="fgj4m" key={t} className={s.lbl} style={{ top: `${yAt(t)}px` }}><i />{u.scaleLabels[k]}</div>)}
                {DOTS.map((y, i) => <i key={i} className={cn(s.dot, i < lit && s.dotLit)} style={{ top: `${y}px` }} />)}
                <i ref={ballRef} className={s.ball} />
              </div>
            </div>

            <div data-block="gx040" className={s.center}>
              <div data-block="gx041" className={s.bar}>
                <Button data-block="gx042" type="button" {...bare} aria-pressed={person} aria-label={u.personBtn} className={s.whoBtn} onClick={() => setPerson((v) => !v)} />
                {/* K: the tabs are icons; the word is the aria-label and the Tooltip */}
                <TooltipProvider delayDuration={300}>
                  <div data-block="gx043" role="group" aria-label={u.viewGroup} className={s.switch}>
                    {([["text", u.viewText, FileText, "gx044"], ["map", u.viewMap, MapIcon, "gx045"]] as const).map(([v, word, Icon, bid]) => (
                      <Tooltip key={v}>
                        <TooltipTrigger asChild>
                          <Button data-block={bid} type="button" {...bare} aria-pressed={view === v} aria-label={word} className={s.switchBtn} onClick={() => { setPerson(false); setView(v) }}><Icon aria-hidden /></Button>
                        </TooltipTrigger>
                        <TooltipContent data-block="gx04a" side="bottom">{word}</TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </TooltipProvider>
                <div data-block="gx046" role="group" aria-label={u.timeGroup} className={s.remote}>
                  <Button data-block="gx047" type="button" {...bare} className={s.jump} aria-label={u.prevKey} disabled={!keyBack} onClick={() => jump(-1)}><ChevronsLeft aria-hidden /></Button>
                  <Button data-block="gx048" type="button" {...bare} className={s.step} aria-label={u.stepBack} disabled={atStart} onClick={() => step(-1)}><ChevronLeft aria-hidden /></Button>
                  <span data-block="gx049" className={s.clock} aria-live="off">{fmt(time)}</span>
                  <Button data-block="gx050" type="button" {...bare} className={s.step} aria-label={u.stepFwd} disabled={atEnd} onClick={() => step(1)}><ChevronRight aria-hidden /></Button>
                  <Button data-block="gx051" type="button" {...bare} className={s.jump} aria-label={u.nextKey} disabled={!keyAhead} onClick={() => jump(1)}><ChevronsRight aria-hidden /></Button>
                </div>
                {/* K: the pause right of the remote, outside its pill — the same button as screen three's */}
                <PauseButton data-block="gx105" paused={paused} onToggle={() => setPaused((v) => !v)} pause={u.pauseBtn} play={u.playBtn} />
              </div>

              <div data-block="gx060" className={s.panel}>
                <div data-block="gx061" className={cn(s.view, s.text)}>
                  <WhenLine ev={ev} lead={<i aria-hidden>🕘</i>} />
                  <H3 data-block="gx063" className={s.h3}>{ev.h}</H3>
                  <p data-block="gx064" className={s.body}>{ev.p}</p>
                  <div data-block="gx065" className={s.sep} />
                  <p data-block="gx066" className={s.setsH}>{u.setsTitle} <span>{u.setsHint}</span></p>
                  <div data-block="gx067" className={s.tags}>
                    {ev.tags.map(([k, a, b], j) => <span key={j} className={cn(s.tag, s[`k_${k}`])}><i /><em>{a}</em>{b}</span>)}
                  </div>
                </div>
                <div data-block="gx070" ref={mapRef} className={cn(s.view, s.mapbox)}>
                  {near && <DayMap event={ev} index={idx} visible={view === "map"} onPick={pick} />}
                </div>
                <div data-block="gx080" className={cn(s.view, s.person)}>
                  <div data-block="gx081" className={s.pHead}>
                    <span data-block="gx082" role="img" aria-label={u.personName} className={s.pAva} />
                    <div data-block="gx083"><H4 data-block="l6pwe" className={s.pName}>{DAY.person.name}</H4><p data-block="yix5w" className={s.pLine}>{DAY.person.line}</p></div>
                  </div>
                  <div data-block="gx084" ref={bodyRef} className={s.pBody}>
                    {DAY.person.sections.map(([h, t]) => <div data-block="l3k0f" key={h}><h5 data-block="rw9j1">{h}</h5><p data-block="ixbss">{t}</p></div>)}
                    <p data-block="mq7o2" className={s.pNote}>{DAY.person.note}</p>
                  </div>
                </div>
              </div>
            </div>

            <div data-block="gx100" className={s.place3d}>
              <div data-block="gx101" className={s.tilt} aria-hidden>{phone(!narrow, true)}</div>
            </div>
          </div>
        </div>
      </section>
      <div data-block="gx110" className={s.tail} />
    </div>
  )
}
