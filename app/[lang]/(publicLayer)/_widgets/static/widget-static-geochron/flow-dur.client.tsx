"use client"
// @local — the duration of a deed (core step 988; road TZ §12, Roma 2844; the slider 2858; live recompute 2906; stills dur-a…e): seven chips
// 5 · 15 · 20 · 30 · 45 · 60 · 90 мин and under them a slider from 1 to 8 hours by 15 minutes. A change recomputes the day at once — the
// thread and the marks rebuild under the slider — and the price of the decision shows right below it, with «Отменить». A deed without a
// duration stands 30 minutes in a yellow frame and the replan is locked (the engine: durs[id] = null).
import { useRef } from "react"
import { Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"
import type { PDeed, State } from "./flow-engine"
import { UI, hm } from "./flow-words"
import s from "./flow.module.css"

export function DurTool({ d, st, setDur, durPrice, undo }: { d: PDeed; st: State; setDur: (id: string, n: number, start: boolean) => void; durPrice: { id: string; lines: string[] } | null; undo: () => void }) {
  const mine = d.id in st.durs && st.durs[d.id] != null, cur = d.em - d.sm
  const long = !d.nodur && cur >= 60
  const drag = useRef(false)
  return (
    <div data-block="gf701" className={s.secB} data-dur>
      <p data-block="gf702" className={s.sl}>{UI.dur}</p>
      <p data-block="gf703" className={cn(s.meta, d.nodur && s.metaY)} data-dur-now>{d.nodur ? UI.durNone : UI.durOf(cur, mine)}</p>
      <div data-block="gf704" className={s.opts}>
        {[5, 15, 20, 30, 45, 60, 90].map((n) => (
          <Button key={n} variant="bare" size="bare" className={cn(s.opt, !d.nodur && cur === n && s.optOn)} aria-pressed={!d.nodur && cur === n} onClick={() => setDur(d.id, n, true)} data-dur-chip={n}>{UI.durChip(n)}</Button>
        ))}
      </div>
      <div data-block="gf705" className={s.slide}>
        <span className={s.slk}>{UI.durH1}</span>
        <Slider className={s.slider} min={60} max={480} step={15} value={[Math.min(480, Math.max(60, long ? cur : 60))]} aria-label={UI.durSlider} data-dur-slider
          onValueChange={([n]) => { setDur(d.id, n, !drag.current); drag.current = true }} onValueCommit={() => { drag.current = false }} />
        <span className={s.slk}>{UI.durH8}</span>
        <b className={cn(s.val, !long && s.valOff)} data-dur-val>{long ? hm(cur) : "—"}</b>
      </div>
      {durPrice?.id === d.id && (
        <div data-block="gf706" className={s.card} data-dur-price>
          <PriceLines lines={durPrice.lines} />
          <Button variant="bare" size="bare" className={cn(s.ib, s.ibTxt)} onClick={undo}><Undo2 size={14} />{UI.durUndo}</Button>
        </div>
      )}
    </div>
  )
}

/** «Цена решения» on lined paper: what a change cost, in human words */
export function PriceLines({ lines }: { lines: string[] }) {
  return (
    <div data-block="gf476" className={s.price} data-price>
      <p data-block="gf477" className={s.priceL}>{UI.priceL}</p>
      {lines.map((l, i) => <p data-block="gf478" key={l}>{l}{i < lines.length - 1 ? ";" : "."}</p>)}
    </div>
  )
}

