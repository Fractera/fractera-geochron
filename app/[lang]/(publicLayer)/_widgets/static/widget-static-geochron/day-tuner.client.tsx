"use client"
// @local — screen two below 1280 px (round 6, mobile2.ru.html is the spec): the clock with the remote, a radio tuner of the day under a
// fixed needle (a finger turns it, release settles on the nearest event), and a shadcn Carousel of three slides of that moment.
import { useEffect, useRef, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { H3 } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { T0, T1, fmt, tm } from "./day"
import { useGeo } from "./geo.client"
import de from "./day-engine.module.css"
import { PauseButton } from "./pause-button.client"
import s from "./day-tuner.module.css"

// a moment without a trip shows the whole day on the map with Claire's pin at her place (L.1): the desktop's map, loaded near the box
const DayMap = dynamic(() => import("./day-map.client").then((m) => m.DayMap), { ssr: false })
// the desktop phone's frame (day-engine.module.css .metal 340×720 and its 8 px edge): scaled WHOLE, never laid out again (L.3)
const PW = 346
const PH = 726

const PXM = 1.5 // px per minute of the tape: one hour is 90 px
const X = (m: number) => (m - T0) * PXM
const GLIDE = 450
const bare = { variant: "bare", size: "bare" } as const
const HOURS = Array.from({ length: (T1 - T0) / 60 + 1 }, (_, k) => T0 + k * 60)
const QUARTERS = Array.from({ length: (T1 - T0) / 15 + 1 }, (_, k) => T0 + k * 15).filter((m) => m % 60)
// the darker night: before 07:00 and after 21:00
const NIGHTS: [number, number][] = [[T0, 420], [1260, T1]]
const icon = (mode: string) => (mode === "car" ? "🚗" : mode === "walk" ? "🚶" : "🚌")

type Props = {
  idx: number
  onIdx: (k: number) => void
  step: (d: number) => void
  jump: (d: number) => void
  atStart: boolean
  atEnd: boolean
  keyBack: boolean
  keyAhead: boolean
  paused: boolean
  onPause: () => void
  onTouch: (on: boolean) => void
  phone: ReactNode
  near: boolean
  pick: (place: string) => void
  boxRef: React.RefObject<HTMLDivElement | null>
}

export function DayTuner({ idx, onIdx, step, jump, atStart, atEnd, keyBack, keyAhead, paused, onPause, onTouch, phone, near, pick, boxRef }: Props) {
  const { DAY, EVENTS, KEY_INDEX, N, num } = useGeo()
  const AT = EVENTS.map((e) => tm(e.t))
  const KEY = new Set(KEY_INDEX)
  const activeAt = (t: number) => { let i = 0; for (let k = 0; k < N; k++) if (AT[k] <= t + 0.01) i = k; return i }
  const nearest = (t: number) => AT.reduce((b, v, k) => (Math.abs(v - t) < Math.abs(AT[b] - t) ? k : b), 0)
  const B = DAY.board
  const U = DAY.ui
  const dialRef = useRef<HTMLDivElement>(null)
  const tapeRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(AT[0])
  const tRef = useRef(AT[0])
  const aim = useRef(AT[0]) // where the tape is going (or stands): a glide is started only toward a new place
  const frame = useRef(0)
  const drag = useRef<{ x: number; t: number; id: number } | null>(null)
  const shown = useRef(0) // the event the slides show
  const [api, setApi] = useState<CarouselApi>()
  const [slide, setSlide] = useState(0)
  const [scale, setScale] = useState(0.6)
  // the buttons row floats up from below when the box first comes into view (L.2); without JavaScript it simply stands
  const [float, setFloat] = useState<"wait" | "in" | undefined>(undefined)

  // the tape stands so that the minute t is under the needle
  // only a finger on the tape tells the slides which event the needle passed; a glide goes to an event already chosen
  const place = (v: number) => {
    tRef.current = v
    const w = dialRef.current?.clientWidth ?? 0
    if (tapeRef.current) tapeRef.current.style.transform = `translateX(${w / 2 - X(v)}px)`
    setT(v)
    if (!drag.current) return
    const k = activeAt(v)
    if (k !== shown.current) { shown.current = k; aim.current = AT[k]; onIdx(k) }
  }
  // the tape settles on event k: the slides change at once, the tape glides after them
  const settle = (k: number) => {
    aim.current = AT[k]
    if (k !== shown.current) { shown.current = k; onIdx(k) }
    glide(AT[k])
  }
  const glide = (to: number) => {
    cancelAnimationFrame(frame.current)
    aim.current = to
    const from = tRef.current
    if (Math.abs(to - from) < 0.01 || matchMedia("(prefers-reduced-motion: reduce)").matches) return place(to)
    const t0 = performance.now()
    const run = (n: number) => {
      // a frame's timestamp may be earlier than the start: never negative, or the tape jumps back first
      const k = Math.min(1, Math.max(0, (n - t0) / GLIDE))
      place(from + (to - from) * (1 - Math.pow(1 - k, 3)))
      if (k < 1) frame.current = requestAnimationFrame(run)
    }
    frame.current = requestAnimationFrame(run)
  }
  // the event moved from outside (the remote, the autoplay): the tape glides to it; while a finger holds the tape it leads
  useEffect(() => {
    shown.current = idx
    if (drag.current || Math.abs(aim.current - AT[idx]) < 0.01) return
    glide(AT[idx])
    // eslint-disable-next-line react-hooks/exhaustive-deps -- glide reads refs only
  }, [idx])
  // the width of the dial changes (a turn of the phone): the tape stays on its minute
  useEffect(() => {
    const el = dialRef.current
    if (!el) return
    const ro = new ResizeObserver(() => place(tRef.current))
    ro.observe(el)
    return () => { ro.disconnect(); cancelAnimationFrame(frame.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, [])
  // the phone fills its slide: the desktop frame of 346×726 is scaled whole with a transform — the slide's height is fixed, so is the scale
  useEffect(() => {
    const el = phoneRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      if (width && height) setScale(Math.min(1, height / PH, width / PW))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const el = boxRef.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setFloat("wait")
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setFloat("in"); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [boxRef])
  // the carousel's own index lights its segment
  useEffect(() => {
    if (!api) return
    const on = () => setSlide(api.selectedScrollSnap())
    on()
    api.on("select", on)
    api.on("reInit", on)
    return () => { api.off("select", on); api.off("reInit", on) }
  }, [api])

  const down = (e: React.PointerEvent) => {
    cancelAnimationFrame(frame.current)
    drag.current = { x: e.clientX, t: tRef.current, id: e.pointerId }
    dialRef.current?.setPointerCapture(e.pointerId)
    onTouch(true)
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    place(Math.max(T0, Math.min(T1, d.t - (e.clientX - d.x) / PXM)))
  }
  const up = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    onTouch(false)
    const k = nearest(tRef.current)
    // a tap without a move: the minute under the finger
    if (Math.abs(e.clientX - d.x) < 4) {
      const r = dialRef.current!.getBoundingClientRect()
      return settle(nearest(tRef.current + (e.clientX - (r.left + r.width / 2)) / PXM))
    }
    settle(k)
  }

  const ev = EVENTS[idx]
  const bev = B.events[idx]
  const trip = bev?.trip
  const legA = trip?.legs[0]
  const legB = trip?.legs[trip.legs.length - 1]
  const nx = B.events.slice(idx + 1).find((x) => x.trip)
  const addr = (ev.where?.addr ?? ev.place.addr ?? "").trim()
  const cut = addr.lastIndexOf(",")
  const addrHead = cut > 0 ? addr.slice(0, cut + 1) : ""
  const addrTail = cut > 0 ? addr.slice(cut + 1).trim() : addr
  const names = [U.viewText, U.slidePhone, U.viewMap]

  return (
    <div data-block="gt001" ref={boxRef} className={s.box} data-gc-tuner data-idx={idx} data-slide={slide} data-paused={paused ? "1" : "0"}>
      <div data-block="gt010" role="group" aria-label={U.timeGroup} className={s.remote}>
        <Button data-block="gt011" type="button" {...bare} className={s.jump} aria-label={U.prevKey} disabled={!keyBack} onClick={() => jump(-1)}><ChevronsLeft aria-hidden /></Button>
        <Button data-block="gt012" type="button" {...bare} className={s.step} aria-label={U.stepBack} disabled={atStart} onClick={() => step(-1)}><ChevronLeft aria-hidden /></Button>
        <span data-block="gt013" className={s.clock} aria-live="off">{fmt(t)}</span>
        <Button data-block="gt014" type="button" {...bare} className={s.step} aria-label={U.stepFwd} disabled={atEnd} onClick={() => step(1)}><ChevronRight aria-hidden /></Button>
        <Button data-block="gt015" type="button" {...bare} className={s.jump} aria-label={U.nextKey} disabled={!keyAhead} onClick={() => jump(1)}><ChevronsRight aria-hidden /></Button>
        {/* K: the pause right of the remote, the same button as on the desktop */}
        <PauseButton data-block="gt083" paused={paused} onToggle={onPause} pause={U.pauseBtn} play={U.playBtn} className={s.pause} />
      </div>

      <div
        data-block="gt020" ref={dialRef} className={s.dial} aria-label={U.dial} role="group"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        <div data-block="gt021" className={s.win}>
          <div data-block="gt022" ref={tapeRef} className={s.tape} style={{ width: X(T1) }}>
            {NIGHTS.map(([a, b]) => <i key={a} className={s.night} style={{ left: X(a), width: X(b) - X(a) }} />)}
            {QUARTERS.map((m) => <i key={m} className={s.q} style={{ left: X(m) }} />)}
            {HOURS.map((m) => <span key={m}><i className={s.hr} style={{ left: X(m) }} /><span className={s.hl} style={{ left: X(m) }}>{fmt(m)}</span></span>)}
            {AT.map((m, i) => <i key={i} data-dot={i} className={cn(s.dot, KEY.has(i) && s.key, m <= t + 0.01 && s.past)} style={{ left: X(m) }} />)}
          </div>
        </div>
        <i aria-hidden className={s.needle} />
      </div>

      <Carousel data-block="gt030" setApi={setApi} opts={{ align: "start" }} className={s.car} aria-label={U.slidesGroup}>
        <CarouselContent data-block="gt031" className={s.track}>
          <CarouselItem data-block="gt040" className={cn(s.slide, s.text)}>
            <div data-block="gt041" className={s.when}>
              <span data-block="gt042" className={s.tm}><i aria-hidden>🕒</i> {ev.t} · {U.dateLabel}</span>
              {addr && <span data-block="gt043" className={s.addr}>
                <span aria-hidden>📍</span>
                <span data-block="gt044" className={s.a1}>{addrHead}</span>
                <span data-block="gt045" className={s.a2}>{addrTail}</span>
              </span>}
            </div>
            <H3 data-block="gt046" className={s.h3}>{ev.h}</H3>
            <p data-block="gt047" className={s.body}>{ev.p}</p>
            <div data-block="gt048" className={s.sets}>
              <p data-block="gt049" className={s.setsH}>{U.setsTitle}</p>
              <div data-block="gt050" className={s.tags}>
                {ev.tags.map(([k, a, b], j) => <span key={j} className={cn(de.tag, de[`k_${k}`], s.tag)}><i />{a} <em>{b}</em></span>)}
              </div>
            </div>
          </CarouselItem>
          <CarouselItem data-block="gt060" className={s.slide}>
            <div data-block="gt061" ref={phoneRef} className={s.phone}>
              <div data-block="gt063" className={s.phoneBox} style={{ width: PW * scale, height: PH * scale }}>
                <div data-block="gt062" className={s.phoneIn} style={{ transform: `scale(${scale})` }}>{phone}</div>
              </div>
            </div>
          </CarouselItem>
          <CarouselItem data-block="gt070" className={cn(s.slide, s.text)}>
            {trip && legA && legB ? <>
              {/* eslint-disable-next-line @next/next/no-img-element -- a 16:9 map of the trip, already sized; lazy */}
              <img data-block="gt071" alt={B.ui.mapAlt} src={`/geochron/${trip.img}`} loading="lazy" className={s.map} />
              <p data-block="gt072" className={s.route}>{legA.from} → {legB.to}</p>
              <p data-block="gt073" className={s.times}>{legA.dep}–{legB.arr}</p>
              {trip.legs.map((l, k) => (
                <div data-block="gt074" key={k} className={s.leg}>
                  <p data-block="gt075">{icon(l.mode)} {l.words}</p>
                  <div data-block="gt076" className={s.chips}>
                    <span>{l.from} → {l.to}</span>
                    <span>{num(l.km)} {B.ui.km}</span>
                    <span>{l.min} {B.ui.min}</span>
                  </div>
                </div>
              ))}
            </> : (
              <>
                <div data-block="gt07b" className={cn(de.mapbox, s.dayMap)}>
                  {near && <DayMap event={ev} index={idx} visible={slide === 2} onPick={pick} />}
                </div>
                <div data-block="gt077" className={s.stay}>
                  <p data-block="gt078">{U.stay}</p>
                  <strong>{(ev.where ?? ev.place).name}</strong>
                </div>
              </>
            )}
            {nx?.trip && (
              <div data-block="gt079" className={s.next}>
                <p data-block="gt07a">{U.nextTrip} {nx.trip.legs[0].dep}</p>
                <strong>{nx.trip.legs[0].from} → {nx.trip.legs[nx.trip.legs.length - 1].to}</strong>
                {" · "}{nx.trip.legs.reduce((a, l) => a + l.min, 0)} {U.tripMin}
              </div>
            )}
          </CarouselItem>
        </CarouselContent>
      </Carousel>

      <div data-block="gt080" className={s.bar} data-float={float}>
        <div data-block="gt081" role="group" aria-label={U.slidesGroup} className={s.tabs}>
          {names.map((n, k) => (
            <Button data-block="gt082" key={n} type="button" {...bare} aria-pressed={slide === k} className={s.tab} onClick={() => api?.scrollTo(k)}>{n}</Button>
          ))}
        </div>
      </div>
    </div>
  )
}
