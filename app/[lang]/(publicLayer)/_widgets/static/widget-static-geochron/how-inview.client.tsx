"use client"
// @local — part two (core step 988): a container that says when it is in view (data-on), so CSS can play a section's clock only while it is
// seen. Without JavaScript nothing plays and the still stands whole.
import { useEffect, useRef, useState, type ReactNode } from "react"

export function InView({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div data-block="gh0a1" ref={ref} className={className} data-on={on ? "1" : undefined}>{children}</div>
}

/** the page's clock for a section while it is in view: t in seconds, paused off screen and under reduced motion (t stays at `still`) */
export function useClock(ref: React.RefObject<HTMLElement | null>, total: number, still: number, paused = false) {
  const [t, setT] = useState(still)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let seen = false, raf = 0, last = 0, cur = 0
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); loop() } }, { threshold: 0.2 })
    const loop = () => {
      cancelAnimationFrame(raf)
      if (!seen || paused) return
      // 988-fin: a frame's time may stand before `last` (set by the observer): never step back — a negative t indexed states[-1] and threw
      raf = requestAnimationFrame((now) => { cur = (cur + Math.max(0, now - last) / 1000) % total; last = now; setT(cur); loop() })
    }
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [ref, total, paused])
  return t
}
