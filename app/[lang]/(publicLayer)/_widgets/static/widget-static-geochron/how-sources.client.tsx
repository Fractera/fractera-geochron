"use client"
// @local — BS «Точность» (card 8efb0f9c; the timing of precision-film.mp4): the list of road sources with ticks beside ONE trip drawn in a
// small React Flow; 3 s a state, a push line says what changed. Without JavaScript the approved still s3 stands (notes on: ✋ 40 мин).
import { useRef } from "react"
import dynamic from "next/dynamic"
import { cn } from "@/lib/utils"
import type { How } from "./how-data"
import { useClock } from "./how-inview.client"
import type { MiniState } from "./flow-mini.client"
import s from "./how.module.css"

const FlowMini = dynamic(() => import("./flow-mini.client"), { ssr: false })
const D = 3

export function Sources({ H }: { H: How }) {
  const ref = useRef<HTMLDivElement>(null)
  const B = H.BS, N = B.states.length
  const t = useClock(ref, N * D, 3 * D + 2.5)
  const i = ((Math.floor(t / D) % N) + N) % N, f = t - Math.floor(t / D) * D, st = B.states[i], pv = B.states[(i + N - 1) % N]
  const e = 1 - Math.pow(1 - Math.min(1, f / 0.6), 3)
  const mini: MiniState = { travel: Math.round(pv.travel + (st.travel - pv.travel) * e), label: st.label, status: st.status }
  const all30 = st.on.includes("30"), p = Math.min(1, f / 0.35)
  return (
    <div data-block="gh454" ref={ref} className={s.wkBox}>
      <div data-block="gh459" className={s.wk}>
        <div data-block="gh45a" className={s.wkTop}><span>{B.panel.top}</span><span>{B.panel.leg}</span></div>
        <div data-block="gh45b" className={s.psField}>
          <span className={s.psFl}>{B.panel.field}</span>
          <span className={s.psChips}>{st.on.map((k) => { const r = B.rows.find((x) => x[0] === k)!; return <span key={k} className={s.psChip}>{r[1]} {r[2]}</span> })}</span>
          <span className={s.psCaret} aria-hidden>▾</span>
        </div>
        <ul data-block="gh45c" className={s.psList}>
          {B.rows.map(([k, ic, title, d, rec]) => {
            const on = st.on.includes(k)
            return (
              <li data-block="gh45d" key={k} className={cn(s.psRow, on && s.psOn, all30 && k !== "30" && s.psOff)}>
                <i className={s.psBox} aria-hidden>{on ? "✓" : ""}</i>
                <span className={s.psIc} aria-hidden>{ic}</span>
                <span className={s.psT}><b>{title}</b><span>{d}</span></span>
                <span className={s.psTags}>
                  {st.spare.includes(k) && <span className={cn(s.psTag, s.psSpare)}>{B.panel.spare}</span>}
                  {rec && <span className={cn(s.psTag, s.psRec)}>{rec}</span>}
                </span>
              </li>
            )
          })}
        </ul>
        <div data-block="gh458" className={s.psMini}><FlowMini st={mini} w={B.panel} /></div>
        <div data-block="gh457" className={s.psPush}>
          <div data-block="gh45e" className={s.psCard} style={{ opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
            <span className={s.psPi} aria-hidden>🧭</span>
            <div data-block="gh45f"><b>{B.panel.who}</b><span className={s.psNow}>{B.panel.now}</span><p data-block="gh45g">{st.push}</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}
