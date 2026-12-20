"use client"
// @local — Round 8: the scene of the artifacts section, played over a page that is already finished (artifacts.tsx draws the still).
// artifacts.ru.html's draw(t), 1:1 in its beats: Claire types and sends; the marker colours three parts; a callout per part; then per
// matter its BIG phone grows from under the main phone, the part arrives in its chat, the AI supplements it, the artifact sheet slides up
// and its new sections open in the matter's colour, the sheet slides back, the phone goes under the main phone; the pile goes home; the
// pointer's sweep turns the phones. It plays only while the stage is in view and loops; the pause stops it where it is; less motion →
// the still. The stage is scaled WHOLE by --k (WIDE ≥ 1024 px, NARROW below): nothing inside is laid out again.
import { useEffect, useRef, useState } from "react"
import { B, COLORS, NARROW, STEPS, STILL, WIDE, type Layout, type Pose } from "./artifacts-clock"
import { PauseButton } from "./pause-button.client"
import s from "./artifacts.module.css"

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const run = (t: number, st: number, d: number) => clamp((t - st) / d)
const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const out = (p: number) => 1 - Math.pow(1 - p, 3)
const back = (p: number) => { const c1 = 1.5, c3 = c1 + 1; return p <= 0 ? 0 : 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2) }
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const at = (a: Pose, b: Pose, p: number): Pose => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: mix(a.s, b.s, p), r: mix(a.r ?? 0, b.r ?? 0, p) })
const keyOf = (ch: string) => (ch === " " ? "space" : /\p{L}/u.test(ch) ? ch.toLowerCase().replace("ё", "е") : "123")
const NARROW_Q = "(max-width: 1023.98px)"

type Meas = {
  adds: HTMLElement; addH: number; ins: HTMLElement[]; hs: number[]; stops: number[]; cont: HTMLElement; stp: HTMLElement; blk: HTMLElement
  mk: HTMLElement; ai: HTMLElement; dots: HTMLElement[]; sheet: HTMLElement; fresh: HTMLElement
}

export function ArtifactsMotion({ pause, play, text: FULL_TEXT }: { pause: string; play: string; text: string }) {
  const [paused, setPaused] = useState(false)
  const [still, setStill] = useState(false)
  const pausedRef = useRef(false)
  pausedRef.current = paused

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-artifacts]")
    if (!root) return
    const $ = <T extends Element = HTMLElement>(q: string, r: ParentNode = root) => r.querySelector(q) as T
    const $$ = <T extends Element = HTMLElement>(q: string, r: ParentNode = root) => [...r.querySelectorAll(q)] as T[]
    const box = $("[data-art=box]"), side = box.parentElement as HTMLElement
    const main = $("[data-art=main]"), bub = $("[data-art=bub]"), msgs = $("[data-art=msgs]"), low = $("[data-art=low]"), kb = $("[data-art=kb]")
    const typed = $("[data-art=typed]"), hint = $("[data-art=hint]"), caret = $("[data-art=caret]"), send = $("[data-art=send]"), mic = $("[data-art=mic]")
    const slots = $$("[data-art=slot]"), parts = $$("[data-art=pt]"), calls = $$<SVGGElement>("[data-art=call]"), labs = $$("[data-art=lab]")
    const keys = Object.fromEntries($$("[data-k]", kb).map((k) => [k.dataset.k as string, k]))
    root.dataset.js = "1"

    const narrowQ = window.matchMedia(NARROW_Q)
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    let L: Layout = narrowQ.matches ? NARROW : WIDE
    let k = 1

    // the scale: the stage's own pixels fit the column, never grown past its design (wide) or a little over (narrow)
    const fit = () => {
      L = narrowQ.matches ? NARROW : WIDE
      const cap = L === NARROW ? 1.2 : 1
      const fitK = Math.min(cap, side.clientWidth / L.w)
      if (fitK > 0) k = fitK // a column not laid out yet keeps the last scale
      root.style.setProperty("--k", k.toFixed(4))
    }

    // measures taken once, at the screens' own size (transforms do not change offsets)
    let meas: Meas[] = []
    let bubH = 0
    const measure = () => {
      meas = slots.map((sl) => {
        const adds = $("[data-art=adds]", sl), addin = $("[data-art=addin]", sl)
        const vp = $("[data-art=cont]", sl).parentElement as HTMLElement, cont = $("[data-art=cont]", sl)
        const ins = $$("[data-art=ins]", sl)
        ins.forEach((el) => { el.style.height = "auto" })
        const tops = ins.map((el) => el.offsetTop), hs = ins.map((el) => el.offsetHeight)
        const H = cont.offsetHeight, V = vp.offsetHeight
        ins.forEach((el) => { el.style.height = "0px" })
        const stops = tops.map((y) => clamp(y - V * 0.56, 0, Math.max(0, H - V)))
        return { adds, addH: addin.offsetHeight, ins, hs, stops, cont, stp: $("[data-art=stp]", sl), blk: $("[data-art=blk]", sl), mk: $("[data-art=mk]", sl),
          ai: $("[data-art=ai]", sl), dots: $$("[data-art=ai] i", sl), sheet: $("[data-art=sheet]", sl), fresh: $("[data-art=fresh]", sl) }
      })
      bubH = bub.offsetHeight
    }

    const place = (el: HTMLElement, p: Pose) => { el.style.transform = `translate(${p.x - 152}px, ${p.y - 323}px) scale(${p.s}) rotate(${p.r ?? 0}deg)` }

    const draw = (t: number) => {
      root.dataset.t = t.toFixed(2)
      // the main phone: talking → put aside while the matters play → home again
      const aside = io(run(t, B.aside, 0.9)) - io(run(t, B.home + 0.5, 0.9))
      place(main, at(L.talk, L.aside, aside))
      main.style.filter = `brightness(${mix(1, 0.62, aside)}) saturate(${mix(1, 0.8, aside)})`

      // typing: the field grows, the keys light under the fingers; sent → the bubble, the keyboard goes down
      const wt = [...FULL_TEXT].map((c) => (c === " " ? 1.7 : /[.,!?]/.test(c) ? 4 : 1))
      const pt = run(t, B.type0, B.type1 - B.type0)
      let left = pt * wt.reduce((a, x) => a + x, 0), n = 0
      for (const x of wt) { if (left < x) break; left -= x; n += 1 }
      if (pt >= 1) n = wt.length
      const sent = t >= B.sent
      typed.textContent = sent ? "" : FULL_TEXT.slice(0, n)
      hint.style.display = n > 0 && !sent ? "none" : ""
      caret.style.visibility = !sent && t > B.type0 - 0.3 && (n < FULL_TEXT.length ? true : Math.floor(t * 2.4) % 2 === 0) ? "visible" : "hidden"
      send.style.display = n > 0 && !sent ? "grid" : "none"
      mic.style.display = n > 0 && !sent ? "none" : "grid"
      for (const el of Object.values(keys)) delete el.dataset.on
      if (!sent && n > 0 && n < FULL_TEXT.length && (t * 9) % 1 < 0.7) { const el = keys[keyOf(FULL_TEXT[n - 1])]; if (el) el.dataset.on = "1" }
      const kbIn = out(run(t, 0.15, 0.4)) - io(run(t, B.sent + 0.15, 0.4))
      kb.style.height = `${291 * kbIn}px`
      kb.style.paddingTop = `${8 * kbIn}px`
      const lowH = low.offsetHeight
      const pop = out(run(t, B.sent, 0.35))
      const bubTop = 866 - lowH - 10 - bubH
      bub.style.top = `${bubTop}px`
      msgs.style.bottom = sent ? `${866 - bubTop + 8}px` : `${lowH + 10}px`
      // the marker's moment lifts the message out of the glass; it settles back before the main phone steps aside
      const lift = io(run(t, B.mark - 0.45, 0.45)) - io(run(t, B.off, 0.4))
      bub.style.opacity = sent ? "1" : "0"
      bub.style.transform = `translate(${-18 * lift}px, ${-26 * lift}px) scale(${mix(0.9, 1, pop) * (1 + 0.12 * lift)})`
      bub.style.boxShadow = `0 ${1 + 22 * lift}px ${1 + 38 * lift}px rgba(20,10,60,${0.12 + 0.3 * lift})`
      parts.forEach((el, i) => {
        el.style.setProperty("--p", String(io(run(t, B.mark + i * B.markStep, 0.55))))
        // while its matter plays, its words glow and the others rest
        const T = B.m0 + i * B.md
        const mine = run(t, T + 0.4, 0.4) - run(t, T + 7.6, 0.4)
        el.style.filter = mine > 0 ? `drop-shadow(0 0 ${8 * mine}px ${COLORS[i]})` : ""
      })

      // the callouts: a ball at the bubble's edge level with its part, an angled rise, a turn, the shelf, the words left → right
      const br = bub.getBoundingClientRect(), sr = box.getBoundingClientRect()
      calls.forEach((g, i) => {
        const lab = labs[i]
        const c0 = B.call + i * B.callStep
        const fade = 1 - out(run(t, B.off - 0.1, 0.35))
        const rects = parts[i].getClientRects(), last = rects[rects.length - 1]
        const x0 = (br.right - sr.left) / k + 10, y0 = last ? (last.top + last.height / 2 - sr.top) / k : 0
        if (!Number.isFinite(x0) || !Number.isFinite(y0)) return
        const shelfY = L.shelves[i], kx = x0 + (y0 - shelfY) * L.lean
        const [up, shelf] = [...g.querySelectorAll("polyline")], dot = g.querySelector("circle") as SVGCircleElement
        up.setAttribute("points", `${x0.toFixed(1)},${y0.toFixed(1)} ${kx.toFixed(1)},${shelfY}`)
        shelf.setAttribute("points", `${kx.toFixed(1)},${shelfY} ${L.end},${shelfY}`)
        dot.setAttribute("cx", x0.toFixed(1)); dot.setAttribute("cy", y0.toFixed(1))
        dot.style.opacity = String(run(t, c0, 0.25) * fade)
        up.style.strokeDashoffset = String(1 - run(t, c0 + 0.25, 0.34)); up.style.opacity = String(fade)
        shelf.style.strokeDashoffset = String(1 - run(t, c0 + 0.59, 0.41)); shelf.style.opacity = String(fade)
        up.style.visibility = run(t, c0 + 0.25, 0.34) > 0 ? "visible" : "hidden"
        shelf.style.visibility = run(t, c0 + 0.59, 0.41) > 0 ? "visible" : "hidden"
        lab.style.left = `${kx + 6}px`
        lab.style.top = `${shelfY - L.lift}px`
        if (L === NARROW) lab.style.width = `${L.w - kx - 6}px`
        else lab.style.width = ""
        lab.style.clipPath = `inset(0 ${100 - 100 * out(run(t, c0 + 1.0, 0.6))}% 0 0)`
        lab.style.opacity = String(fade)
      })

      // every matter: from under the main phone to the stage, its chat, the AI, the supplemented message, the artifact, back under the phone
      slots.forEach((sl, i) => {
        const T = B.m0 + i * B.md, d = meas[i]
        const grow = io(run(t, T, 0.95)), shrink = io(run(t, T + 7.45, 0.85))
        const home = io(run(t, B.home + i * 0.12, 0.7))
        let p = at(L.pile[i], L.show, grow)
        p = at(p, L.pile[i], shrink)
        p = at(p, { x: L.aside.x, y: L.aside.y, s: L.aside.s * 0.4, r: 0 }, home)
        p = at(p, { x: L.talk.x, y: L.talk.y + 60 * L.talk.s, s: L.talk.s * 0.2, r: 0 }, io(run(t, B.home + 0.5, 0.9)))
        place(sl, p)
        sl.style.opacity = String(t >= T ? clamp(grow * 8) * (1 - home) : 0)
        sl.style.zIndex = String(grow > 0.2 && shrink < 0.6 ? 20 : 5 - i)
        const lit = run(t, T + 0.3, 0.6) - run(t, T + 7.2, 0.5)
        sl.style.filter = `brightness(${mix(0.62, 1.08, lit)}) saturate(${mix(0.8, 1.05, lit)})`
        // the part comes into its chat; the AI works; the message grows; the step count steps up
        const inn = back(run(t, T + 1.0, 0.5))
        d.blk.style.opacity = String(clamp(run(t, T + 1.0, 0.2)))
        d.blk.style.transform = `scale(${mix(0.86, 1, inn)})`
        d.mk.style.setProperty("--p", String(io(run(t, T + 1.25, 0.5))))
        const ai = run(t, T + 1.65, 0.2) - run(t, T + 2.95, 0.2)
        d.ai.style.opacity = String(ai)
        d.ai.style.display = ai > 0 ? "flex" : "none"
        d.dots.forEach((el, j) => {
          const w = Math.max(0, Math.sin(t * 7 - j * 0.9))
          el.style.transform = `translateY(${-4 * w}px)`
          el.style.opacity = String(0.45 + 0.55 * w)
        })
        d.adds.style.height = `${d.addH * io(run(t, T + 2.95, 0.8))}px`
        const stepped = t >= T + 3.35
        d.stp.textContent = String(STEPS[i][stepped ? 1 : 0])
        d.stp.style.transform = `scale(${1 + 0.5 * Math.sin(Math.PI * run(t, T + 3.35, 0.35))})`
        d.stp.style.color = stepped && t < T + 4.4 ? "#d97706" : ""
        // the artifact slides up, is rebuilt: it scrolls and its new sections open in the matter's colour; then it slides back
        const up = out(run(t, T + 3.95, 0.6)) - io(run(t, T + 7.0, 0.45))
        d.sheet.style.transform = `translateY(${102 * (1 - up)}%)`
        d.fresh.style.opacity = String(run(t, T + 4.5, 0.3))
        let sc = 0
        d.ins.forEach((el, j) => {
          const s0 = T + 4.55 + j * 0.78
          sc = mix(sc, d.stops[j], io(run(t, s0, 0.36)))
          el.style.height = `${d.hs[j] * io(run(t, s0 + 0.34, 0.42))}px`
        })
        d.cont.style.transform = `translateY(${-sc}px)`
      })

      // the end: a pointer sweeps over the section, the phones turn after it and the glare walks (Round 7's StageMotion)
      const sw = run(t, B.sweep, 2.4)
      const mx = sw < 0.4 ? mix(0, -0.85, io(sw / 0.4)) : sw < 0.8 ? mix(-0.85, 0.85, io((sw - 0.4) / 0.4)) : mix(0.85, 0, io((sw - 0.8) / 0.2))
      root.style.setProperty("--mx", mx.toFixed(3))
      root.style.setProperty("--my", (mx * 0.3).toFixed(3))
    }

    // the clock runs only while the stage is in view and not paused; a test may freeze it at a moment (the event «art-seek»)
    let t = STILL, started = false, seen = false, frozen: number | null = null, last = 0, raf = 0
    const tick = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      if (frozen !== null) { draw(frozen); return }
      if (!seen || pausedRef.current || calm.matches) { last = 0; return }
      if (!started) { started = true; t = 0 } else t = (t + dt) % B.total
      draw(t)
      raf = requestAnimationFrame(tick)
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }

    const relayout = () => { fit(); draw(frozen ?? t) }
    let ready = false
    const start = () => {
      fit()
      measure()
      ready = true
      draw(frozen ?? t)
      setStill(calm.matches)
      wake()
    }
    if (document.fonts?.ready) document.fonts.ready.then(start, start)
    else start()

    const io2 = new IntersectionObserver((es) => {
      seen = es[es.length - 1].isIntersecting
      if (ready) wake()
    }, { threshold: 0.3 })
    io2.observe(box)
    const ro = new ResizeObserver(() => { if (ready) relayout() })
    ro.observe(side)
    const onMq = () => { if (ready) { relayout(); setStill(calm.matches); wake() } }
    narrowQ.addEventListener("change", onMq)
    calm.addEventListener("change", onMq)
    const onSeek = (e: Event) => { frozen = (e as CustomEvent<number | null>).detail; if (frozen === null) last = 0; if (ready) { draw(frozen ?? t); wake() } }
    root.addEventListener("art-seek", onSeek)
    const onPause = () => { if (ready) wake() }
    root.addEventListener("art-pause", onPause)

    return () => {
      cancelAnimationFrame(raf)
      io2.disconnect()
      ro.disconnect()
      narrowQ.removeEventListener("change", onMq)
      calm.removeEventListener("change", onMq)
      root.removeEventListener("art-seek", onSeek)
      root.removeEventListener("art-pause", onPause)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the text of a page never changes
  }, [])

  // the pause wakes the clock again when it plays on
  useEffect(() => {
    document.querySelector("[data-artifacts]")?.dispatchEvent(new Event("art-pause"))
  }, [paused])

  if (still) return null
  return <PauseButton data-block="ga170" className={s.pause} paused={paused} onToggle={() => setPaused((p) => !p)} pause={pause} play={play} />
}
