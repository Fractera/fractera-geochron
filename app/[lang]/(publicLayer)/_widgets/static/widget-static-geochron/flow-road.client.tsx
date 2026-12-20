"use client"
// @local — the road of B7 (core step 988; road TZ §3, §6; stills road-3a…3d, road-4): «Уточнить дорогу» walks the coarse roads (📐 straight
// line, ⏱ no address), the thinnest margin first — a number, then one tap «Так всегда / Только сегодня»; at the end «Уточнено N из M» and
// «Перепланировать день». The edge's own chat with Geochron: a note said in words is parsed once and confirmed in one line, the edge turns
// ✋ and the day is «изменён». On the landing the phrase is parsed by these rules; in the product a model does it once (SPEC §2.3 p.2).
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { COARSE, THIN, km, type Day, type Leg, type Plan, type State } from "./flow-engine"
import { SRC_H, SRC_I, UI } from "./flow-words"
import { Mark } from "./flow-nodes.client"
import type { ChatScript } from "./flow-chat.client"
import s from "./flow.module.css"

const name = (D: Day, c: string) => D.pl.find((p) => p.code === c)!
const kmTxt = (D: Day, a: string, b: string) => km(D, a, b).toFixed(1).replace(".", ",")
/** minutes said in words: «полчаса», «час», or a number */
export const saidMin = (t: string) => (/полчаса|half an hour/i.test(t) ? 30 : /(^|\s)(час|an hour)(\s|$|[.,!])/i.test(t) ? 60 : Number((t.match(/\d+/) ?? [])[0]) || 0)

export function RoadWalk({ D, dp, st, set, onReplan }: { D: Day; dp: Plan; st: State; set: (s: State) => void; onReplan: () => void }) {
  const [q] = useState(() => dp.stops.flatMap((x) => (x.leg && COARSE.has(x.leg.src) ? [x.leg] : [])).sort((a, b) => a.margin - b.margin))
  const [i, setI] = useState(0), [pend, setPend] = useState<number | null>(null), [own, setOwn] = useState(false), [ownV, setOwnV] = useState(""), [said, setSaid] = useState("")
  const [done, setDone] = useState<{ id: string; m: number | null; kind?: "always" | "today" }[]>([])
  if (!q.length) return <div data-block="gf601" className={s.card}><p data-block="gf602" className={s.ttl}>{UI.walkNone}</p><p data-block="gf603" className={s.meta}>{UI.walkNoneP}</p></div>
  const nm = (l: Leg) => `${name(D, l.from).name} → ${name(D, l.to).name}`
  if (i >= q.length) {
    const n = done.filter((x) => x.m != null).length
    return (
      <div data-block="gf604" className={s.card} data-walk-end>
        <p data-block="gf605" className={s.sl}>{UI.walkDone}</p>
        <p data-block="gf606" className={s.ttl}>{UI.walkN(n, q.length)}</p>
        <ul data-block="gf607" className={s.done}>{done.map((x) => { const l = q.find((y) => y.id === x.id)!
          return <li data-block="gf608" key={x.id}><span>{nm(l)}</span><b>{x.m != null ? `✋ ${x.m} ${UI.min} · ${x.kind === "always" ? UI.walkAlways : UI.walkToday}` : `${UI.walkSkipped} · ${SRC_I[l.src]} ${l.travel} ${UI.min}`}</b></li> })}</ul>
        <div data-block="gf609" className={cn(s.state, s.sStale)}><span>{UI.walkStale}</span></div>
        <Button variant="bare" size="bare" className={cn(s.btn, s.btnP)} onClick={onReplan} data-walk-replan>{UI.replan}</Button>
      </div>
    )
  }
  const l = q[i]
  const pick = (n: number) => { if (n > 0) { setPend(n); setOwn(false); setOwnV(""); setSaid("") } }
  const scope = (kind: "always" | "today") => {
    set({ ...st, legs: { ...st.legs, [l.id]: { m: pend!, src: "hand", scope: kind, date: "17.12" } } })
    setDone([...done, { id: l.id, m: pend, kind }]); setPend(null); setI(i + 1)
  }
  const skip = () => { setDone([...done, { id: l.id, m: null }]); setPend(null); setI(i + 1) }
  const stt = l.margin < 0 ? "alarm" : l.margin < THIN ? "warn" : "ok"
  return (
    <div data-block="gf610" className={s.card} data-walk>
      <p data-block="gf611" className={s.sl}>{UI.walkOf(i + 1, q.length)}</p>
      <p data-block="gf612" className={s.ttl}>{nm(l)}</p>
      <div data-block="gf613" className={cn(s.state, stt === "ok" ? s.sOk : stt === "warn" ? s.sWarn : s.sAlarm)}><Mark status={stt} size={22} /><span>{l.margin < 0 ? UI.late(-l.margin) : UI.margin(l.margin)}</span></div>
      <p data-block="gf614" className={s.meta}><b>{SRC_I[l.src]} {l.src === "none" ? UI.walkNoneSrc(l.travel) : UI.walkLine(l.travel)}.</b>{" "}
        {l.src === "none" ? UI.walkNoAddrP(name(D, l.info.noAddr ?? l.to).name) : UI.walkLineP(kmTxt(D, l.from, l.to))}</p>
      {pend == null ? (
        <>
          <p data-block="gf615" className={s.sl}>{UI.walkAsk}</p>
          <div data-block="gf616" className={s.opts}>
            {[5, 10, 15, 20].map((n) => <Button key={n} variant="bare" size="bare" className={s.opt} onClick={() => pick(n)} data-walk-n={n}>{n} {UI.min}</Button>)}
            <Button variant="bare" size="bare" className={cn(s.opt, own && s.optOn)} aria-pressed={own} onClick={() => setOwn(!own)}>{UI.walkOwn}</Button>
            <Button variant="bare" size="bare" className={cn(s.opt, s.optGhost)} onClick={skip} data-walk-skip>{UI.walkSkip}</Button>
          </div>
          {own && (
            <form data-block="gf617" className={s.own} onSubmit={(e) => { e.preventDefault(); pick(+ownV) }}>
              <Input type="number" min={1} max={240} value={ownV} onChange={(e) => setOwnV(e.target.value)} placeholder={UI.walkOwnPh} aria-label={UI.walkOwnL} className={cn(s.field, "w-[90px]")} />
              <Button type="submit" variant="bare" size="bare" className={s.btn} disabled={!(+ownV > 0)}>{UI.walkOk}</Button>
            </form>
          )}
          <form data-block="gf618" onSubmit={(e) => { e.preventDefault(); pick(saidMin(said)) }}>
            <Input value={said} onChange={(e) => setSaid(e.target.value)} placeholder={UI.walkSay} aria-label={UI.walkSay} className={s.field} />
          </form>
          {l.src === "none" && <p data-block="gf619" className={s.hint}>{UI.walkAddr}</p>}
        </>
      ) : (
        <>
          <p data-block="gf61a" className={s.meta}><b>{UI.walkScope(pend)}</b></p>
          <div data-block="gf61b" className={s.opts}>
            <Button variant="bare" size="bare" className={cn(s.btn, s.btnP)} onClick={() => scope("always")} data-walk-always>{UI.walkAlwaysB}</Button>
            <Button variant="bare" size="bare" className={s.btn} onClick={() => scope("today")} data-walk-today>{UI.walkTodayB}</Button>
          </div>
          <p data-block="gf61c" className={s.hint}>{UI.walkScopeH}</p>
        </>
      )}
    </div>
  )
}

/** the edge's own chat with Geochron: its first words by the road's source; a note in words is kept with its reason and a date to ask again */
export function legScript(l: Leg, D: Day, st: State, set: (s: State) => void): ChatScript {
  const a = name(D, l.from), b = name(D, l.to), i = l.info
  const first: string[][] = l.src === "note"
    ? [["day", UI.day17], ["out", i.said ?? "", "08:43"], ["in", UI.legNote(a.nom, b.nom, i.why ?? "", l.travel, i.was ?? 0).replace(/ (День изменён|The day has changed).*$/, ""), "08:43"]]
    : [["day", UI.legToday], ["in", l.src === "none" ? UI.legFirstNone(name(D, i.noAddr ?? l.to).name)
      : l.src === "hand" && i.said ? UI.legFirstHand(i.said, i.date ?? "") : UI.legFirstLine(a.gen, b.gen, l.travel), "08:42"]]
  return {
    title: UI.geo, sub: `${a.name} → ${b.name} · ${D.name}`, first, who: UI.geo, ph: UI.chatPh.leg, busy: UI.busy.leg, tm: "08:43",
    kb: [[UI.legKb[0], "focus"], [UI.legKb[1]]], hint: l.id === "TYR>OFC" && l.src !== "note" ? UI.legHint : undefined,
    reply: (t) => {
      if (t === UI.legKb[1]) return { a: UI.legKeep(l.travel, SRC_H[l.src]) }
      const n = saidMin(t)
      if (!n) return { a: UI.legHowMany }
      const why = /стройк|roadwork|construction/i.test(t) ? UI.whyWords.works : /ремонт|repair/i.test(t) ? UI.whyWords.repair : null
      if (!why) return { a: UI.legHand(a.nom, b.nom, n, l.travel), act: () => set({ ...st, legs: { ...st.legs, [l.id]: { m: n, src: "hand", said: t, date: "17.12" } } }) }
      return { a: UI.legNote(a.nom, b.nom, why, n, l.travel), chip: UI.legNoteChip(a.nom, b.nom, n),
        act: () => set({ ...st, legs: { ...st.legs, [l.id]: { m: n, src: "note", date: "17.12", said: t, kind: UI.period, why, ask: "31.12", was: l.travel } } }) }
    },
  }
}

