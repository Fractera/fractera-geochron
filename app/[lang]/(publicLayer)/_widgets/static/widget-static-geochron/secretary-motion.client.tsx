"use client"
// @local — the secretary section's one clock (core step 988, SPEC §2.9; the approved mock secretary.ru.html, its draw(t) 1:1): the feed
// and its deleted copies (one reminder at a time), the purple light, the yellow callout written letter by letter while the phone shrinks
// toward its right edge, the live lines «Срок прошёл N … назад» (Telegram's relative date), «Выполнено» held 2 s in orange, the replan, the
// slide's analog clock. One clock drives the status bar, the live lines and the slide's clock. It runs while the section is in view and not
// paused; under reduced motion the still stays; a test may freeze a moment with the event «sec-seek» (detail: seconds, or null to resume).
import { useEffect, useRef, useState } from "react"
import { PauseButton } from "./pause-button.client"
import { STILL, T, face, hm, io, lateAt, out, rel, run } from "./secretary-clock"
import s from "./secretary.module.css"

type Props = { callout: string; units: { s: string[]; m: string[]; ago: string; min: string; en?: boolean }; done: string; late: string; pause: string; play: string }

export function SecretaryMotion({ callout, units, done, late: lateWord, pause, play }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  pausedRef.current = paused
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>('[data-sec="root"]')
    if (!root) return
    const q = <E extends Element = HTMLElement>(k: string) => root.querySelector<E & HTMLElement>(`[data-sec="${k}"]`)!
    const qm = (k: string) => root.querySelector<HTMLElement>(`[data-sec-m="${k}"]`)!
    const stage = q("stage"), slot = q("slot"), clk = q("clk"), clksvg = q<SVGSVGElement>("clksvg"), clkl = q("clkl"), sbt = q("sbt")
    const yline = q<SVGPolylineElement>("yline"), ydot = q<SVGCircleElement>("ydot"), ytext = q("ytext")
    const wide = matchMedia("(min-width: 1280px)")
    const show = (k: string, on: boolean) => qm(k).classList.toggle(s.on, on)
    const relOf = (n: number) => root.querySelector<HTMLElement>(`[data-sec="rel${n}"]`)
    const lit = (el: HTMLElement | null, p: number) => { if (!el) return; el.style.background = p > 0 ? `rgba(139,92,246,${p})` : ""; el.style.color = p > 0 ? `color-mix(in srgb, #fff ${Math.round(p * 100)}%, #007aff)` : "" }
    // a deleted copy folds away in .35 s; after that it is gone from the feed
    const fold = (k: string, t: number, at: number) => {
      const e = qm(k), p = run(t, at, 0.35)
      if (t < at) { e.style.maxHeight = ""; e.style.opacity = ""; e.style.overflow = ""; return }
      if (p >= 1) { e.classList.remove(s.on); e.style.maxHeight = ""; e.style.opacity = ""; return }
      e.classList.add(s.on); e.style.maxHeight = ""; const h = e.scrollHeight
      e.style.overflow = "hidden"; e.style.maxHeight = `${(1 - p) * h}px`; e.style.opacity = String(1 - p)
    }
    const at = (el: HTMLElement) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]
    let lastFace = -1
    const draw = (t: number) => {
      const narrow = !wide.matches
      // the phone shrinks toward its right edge while the callout writes and is read, then comes back
      const shr = io(run(t, T.shr0, T.shr1 - T.shr0)) * (1 - io(run(t, T.out0 + 0.2, 0.5)))
      slot.style.setProperty("--sc", String(1 - (narrow ? 0.21 : 0.16) * shr))
      // the feed: three copies of one reminder — each new one deletes the old (2947)
      show("t4", t >= T.c6); show("t5", t >= T.c7); show("t6", t >= T.c8); show("t7", t >= T.c9)
      show("rem1", t >= T.rem1); show("rem2", t >= T.rem2); show("rem3", t >= T.rem3)
      if (t >= T.rem2) fold("rem1", t, T.rem2); else fold("rem1", t, Infinity)
      if (t >= T.rem3) fold("rem2", t, T.rem3); else fold("rem2", t, Infinity)
      show("think", t >= T.think && t < T.ans); show("ans", t >= T.ans); show("think2", t >= T.think2 && t < T.done); show("done", t >= T.done)
      // one clock: the status bar, the live lines and the slide's clock
      const late = lateAt(t), lateS = Math.max(1, late * 60), relTxt = rel(lateS, units)
      sbt.textContent = hm(15 * 60 + 30 + late + (t >= T.done ? 1 : 0))
      for (const n of [1, 2]) { const r = relOf(n); if (r) r.textContent = relTxt }
      const cin = out(run(t, T.rem1 + 0.2, 0.5))
      clk.style.opacity = String(cin * (narrow ? 1 - run(t, T.call0, 0.3) * (1 - run(t, T.out0, 0.4)) : 1))
      clk.style.transform = `scale(${0.85 + 0.15 * cin})`
      const f = Math.round(Math.max(0, late) * 10) / 10
      if (f !== lastFace) { clksvg.innerHTML = face(Math.max(0, late)); lastFace = f }
      clkl.textContent = `+${Math.max(0, Math.floor(late))} ${units.min}`
      // copy 1: the container lights purple, the yellow callout goes left and writes its line, 5 s to read, then all fades
      q("hl1").style.opacity = String(out(run(t, T.hl0, 0.35)) * (1 - run(t, T.out0 + 0.2, 0.4)))
      const cIn = run(t, T.call0, T.call1 - T.call0), cOut = run(t, T.out0, 0.4)
      if (t >= T.call0 && cOut < 1 && qm("rem1").classList.contains(s.on)) {
        const sr = stage.getBoundingClientRect(), k = sr.width / stage.offsetWidth || 1
        const b = qm("rem1").querySelector(`.${s.in}`)!.getBoundingClientRect()
        const x0 = (b.left - sr.left) / k - 8, y0 = (b.top - sr.top) / k + (b.height / k) * 0.4, rise = narrow ? 34 : 54, shelf = narrow ? 136 : 270
        const x1 = x0 - (narrow ? 26 : 46), y1 = y0 - rise, x2 = Math.max(narrow ? 2 : 0, x1 - shelf)
        const L1 = Math.hypot(x0 - x1, y0 - y1), L = L1 + (x1 - x2), d = L * out(cIn)
        yline.setAttribute("points", `${x0},${y0} ${x1},${y1} ${x2},${y1}`); yline.style.strokeDasharray = `${d} ${L}`
        ydot.setAttribute("cx", String(x0)); ydot.setAttribute("cy", String(y0))
        const fade = String(1 - cOut); yline.style.opacity = fade; ydot.style.opacity = fade
        const n = Math.round(callout.length * run(t, T.w0, T.w1 - T.w0))
        ytext.innerHTML = ""
        ytext.append(callout.slice(0, n)); const rest = document.createElement("i"); rest.textContent = callout.slice(n); ytext.append(rest)
        ytext.style.left = `${x2}px`; ytext.style.opacity = t >= T.w0 ? fade : "0"
        ytext.style.top = `${y1 - 12 - ytext.offsetHeight}px`
      } else { yline.setAttribute("points", ""); ydot.style.opacity = "0"; ytext.style.opacity = "0" }
      // copies 2 and 3: only their time is lit purple
      lit(relOf(2), out(run(t, T.th2, 0.3)) * (1 - run(t, T.th2 + 2.2, 0.4)))
      // «Выполнено» on copy 3: orange, held 2 s with a filling bar and a finger, released → the bot edits the reminder
      const ok = q("ok3"), held = t >= T.p0 && t < T.p1, doneR = t >= T.p1 + 0.15, live3 = q("live3"), okb3 = q("okb3")
      ok.classList.toggle(s.press, held); q("pb3").style.width = `${held ? 100 * run(t, T.p0, T.p1 - T.p0) : 0}%`
      okb3.style.display = doneR ? "none" : ""; live3.classList.toggle(s.liveOk, doneR)
      if (doneR) live3.textContent = done
      else {
        if (!relOf(3)) { live3.textContent = `${lateWord} `; const r = document.createElement("span"); r.className = s.rel; r.dataset.sec = "rel3"; live3.append(r) }
        relOf(3)!.textContent = relTxt
        lit(relOf(3), out(run(t, T.th3, 0.3)) * (1 - run(t, T.p0, 0.3)))
      }
      const tc = q("touch")
      if (t >= T.p0 - 0.25 && t < T.p1 + 0.2 && !doneR) {
        const [x, y] = at(ok); tc.style.left = `${x}px`; tc.style.top = `${y}px`
        tc.style.opacity = String(run(t, T.p0 - 0.25, 0.25) * (1 - run(t, T.p1, 0.2))); tc.style.transform = `scale(${held ? 0.9 + 0.06 * Math.sin((t - T.p0) * 9) : 1})`
      } else tc.style.opacity = "0"
      // the tap on «Отменить»
      const o1 = q("opt1"); o1.classList.toggle(s.hot, t >= T.pick - 0.2)
      const tp = q("tapr")
      if (t >= T.pick - 0.4 && t < T.pick + 0.6) { const [x, y] = at(o1); tp.style.left = `${x}px`; tp.style.top = `${y}px`; const p = run(t, T.pick - 0.15, 0.6); tp.style.opacity = String(p > 0 && p < 1 ? 1 - p : 0); tp.style.transform = `scale(${0.6 + 1.2 * p})` }
      else tp.style.opacity = "0"
      root.dataset.t = t.toFixed(2)
    }
    let seen = false, raf = 0, last = 0, cur = 0, frozen: number | null = null
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    const loop = () => {
      cancelAnimationFrame(raf)
      if (!seen || pausedRef.current || frozen !== null || calm) return
      raf = requestAnimationFrame((now) => { cur = (cur + (now - last) / 1000) % T.total; last = now; draw(cur); loop() })
    }
    const io2 = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); loop() }, { threshold: 0.2 })
    io2.observe(stage)
    const onSeek = (e: Event) => { const t = (e as CustomEvent<number | null>).detail; frozen = t; if (t !== null) draw(t); else { last = performance.now(); loop() } }
    const onPause = () => { last = performance.now(); loop() }
    root.addEventListener("sec-seek", onSeek)
    root.addEventListener("sec-pause", onPause)
    draw(calm ? STILL : 0)
    root.dataset.js = "1"
    return () => { io2.disconnect(); cancelAnimationFrame(raf); root.removeEventListener("sec-seek", onSeek); root.removeEventListener("sec-pause", onPause) }
  }, [callout, units, done, lateWord])
  return (
    <span ref={ref} className={s.pause}>
      <PauseButton data-block="gs170" paused={paused} pause={pause} play={play}
        onToggle={() => { setPaused((p) => !p); pausedRef.current = !pausedRef.current; ref.current?.closest('[data-sec="root"]')?.dispatchEvent(new Event("sec-pause")) }} />
    </span>
  )
}
