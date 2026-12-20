"use client"
// @local — B2 (core step 988, approved 7bb831e8): the Wickens pair machine on the page's own clock — four pairs of Claire's Thursday, 5.6 s
// each: the two cards, the four dimensions with the shared ones lit, «нагрузка + конфликт = помеха», the 0–8 scale with our thresholds, the
// verdict. Without JavaScript the last pair stands whole (the approved still 988-p2-b2).
import { useRef, type CSSProperties } from "react"
import { cn } from "@/lib/utils"
import type { How, Pair, Side } from "./how-data"
import { useClock } from "./how-inview.client"
import s from "./how.module.css"

const P = 5.6
const c01 = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => 1 - Math.pow(1 - c01(x), 3)
type Dim = "st" | "mo" | "vi" | "co"

/** pure: the score of a pair by Wickens (2008) — the two loads plus one for every shared dimension; our thresholds 3 and 5 */
export function score(pr: Pair) {
  const dims: Dim[] = ["st", "mo", "vi", "co"]
  const hits = dims.map((k) => pr.a.lv[k].filter((x) => pr.b.lv[k].includes(x)))
  const conflict = hits.filter((h) => h.length).length
  const load = pr.a.d + pr.b.d, total = load + conflict
  return { hits, conflict, load, total, verdict: (total <= 3 ? "ok" : total <= 5 ? "warn" : "no") as "ok" | "warn" | "no" }
}

export function Pairs({ H }: { H: How }) {
  const ref = useRef<HTMLDivElement>(null)
  const N = H.PAIRS.length
  const T = useClock(ref, N * P, N * P - 0.4)
  const i = Math.min(N - 1, Math.floor(T / P)), t = T - i * P
  const pr = H.PAIRS[i], sc = score(pr), W = H.B2.panel
  const e = ease(t / 0.5), s2 = ease((t - 2.4) / 0.9), v = ease((t - 3.3) / 0.35)
  const out = i < N - 1 ? c01((t - 5.15) / 0.4) : 0
  const card = (c: Side, side: number) => (
    <div data-block="gh243" className={s.wkCard} style={{ opacity: e, transform: `translateX(${(1 - e) * (side ? 28 : -28)}px)` }}>
      <div data-block="gh244" className={s.wkT}>{W.day} {c.t}</div>
      <div data-block="gh245" className={s.wkH}>{c.h}</div>
      <div data-block="gh246" className={s.wkD}>{W.load} <b>{"●".repeat(c.d) + "○".repeat(2 - c.d)}</b> {c.d}</div>
      {c.auto && <span className={s.wkAuto}>{c.auto}</span>}
    </div>
  )
  const chips = (arr: string[], hit: string[], lit: boolean) => (arr.length
    ? arr.map((x) => <span key={x} className={cn(s.wkChip, lit && hit.includes(x) && s.wkHit)}>{x}</span>)
    : <span className={cn(s.wkChip, s.wkNone)}>{W.none}</span>)
  return (
    <div data-block="gh240" ref={ref} className={s.wkBox}>
      <div data-block="gh241" className={s.wk}>
        <div data-block="gh242" className={s.wkTop}><span>{W.top}</span><span className={s.wkDots}>{H.PAIRS.map((_, k) => <i key={k} className={cn(s.wkDot, k === i && s.wkDotOn)} />)}</span></div>
        <div data-block="gh247" style={{ opacity: 1 - out }}>
          <div data-block="gh248" className={s.wkCards}>{card(pr.a, 0)}{card(pr.b, 1)}</div>
          <div data-block="gh249" className={s.wkRows}>
            {W.dims.map(([k, name], r) => {
              const op = ease((t - 0.6 - r * 0.38) / 0.25), g = ease((t - 0.8 - r * 0.38) / 0.3), hit = sc.hits[r].length > 0
              return (
                <div data-block="gh24a" key={k} className={s.wkRow}>
                  <i className={s.wkLine} style={{ transform: `scaleX(${hit ? g : 0})` }} />
                  <div data-block="gh24b" className={cn(s.wkSide, s.wkSideA)} style={{ opacity: op }}>{chips(pr.a.lv[k as Dim], sc.hits[r], g > 0.5)}</div>
                  <span className={cn(s.wkLab, hit && g > 0.5 && s.wkLabHit)} style={{ opacity: op }}>{name}</span>
                  <div data-block="gh24c" className={s.wkSide} style={{ opacity: op }}>{chips(pr.b.lv[k as Dim], sc.hits[r], g > 0.5)}</div>
                </div>
              )
            })}
          </div>
          <div data-block="gh24d" className={s.wkSum}>
            {W.load} <b>{Math.round(s2 * sc.load)}</b> + {W.conflict} <b>{Math.round(s2 * sc.conflict)}</b> = {W.total} <b>{Math.round(s2 * sc.total)}</b> {W.of}
          </div>
          <div data-block="gh24e" className={s.wkScale} aria-hidden>
            <div data-block="gh24f" className={s.wkZones}><i className={s.wkZg} /><i className={s.wkZy} /><i className={s.wkZr} /></div>
            <div data-block="gh24g" className={s.wkTicks}>{Array.from({ length: 9 }, (_, k) => <span key={k} style={{ left: `${((k + 0.5) / 9) * 100}%` }}>{k}</span>)}</div>
            <i className={s.wkMark} style={{ left: `${((s2 * sc.total + 0.5) / 9) * 100}%`, opacity: c01((t - 2.3) / 0.2) } as CSSProperties} />
          </div>
          <div data-block="gh24h" className={cn(s.wkVerdict, s[`wkV_${sc.verdict}`])} style={{ opacity: v, transform: `translateY(${(1 - v) * 10}px)` }}>
            <p data-block="gh24i" className={s.wkVl}>{W.verdict[sc.verdict]}</p>
            <p data-block="gh24j" className={s.wkNote} style={{ opacity: ease((t - 3.5) / 0.35) }}>{pr.note}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
