"use client"
// @local — the desktop motion of the section «Сегодня · План и Дела» (Round 7): fractera-projects' StageMotion (e108a75), narrowed to this
// section. An island over a page that is already finished: nothing runs on a phone, without a mouse, or when the visitor asked for less
// motion (hover + wide + no reduced motion). When the section holds the middle of the window it plays once (data-live): the phones arrive,
// the callouts draw, the light passes from «План» to «Дела» and both stay normal; the pointer turns the phones through --mx / --my.
import { useEffect } from "react"

const GATE = "(hover: hover) and (min-width: 68.01rem) and (prefers-reduced-motion: no-preference)"

export function TodayMotion() {
  useEffect(() => {
    const gate = window.matchMedia(GATE)
    const root = document.querySelector<HTMLElement>("[data-today]")
    if (!gate.matches || !root) return
    root.dataset.motion = "on"

    // the section that holds the middle of the window plays; while the page is rolling nothing plays
    const settle = () => {
      delete root.dataset.roll
      const r = root.getBoundingClientRect()
      const mid = window.innerHeight / 2
      if (r.top <= mid && r.bottom >= mid && !root.dataset.live) {
        root.dataset.live = "1" // played once: it never hides again behind the reader
        root.dataset.liveAt = String(Math.round(performance.now()))
      }
    }
    let timer = 0
    const onScroll = () => {
      root.dataset.roll = "1"
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 160)
    }
    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        root.style.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        root.style.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointermove", onMove, { passive: true })
    settle()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointermove", onMove)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      delete root.dataset.motion
    }
  }, [])
  return null
}
