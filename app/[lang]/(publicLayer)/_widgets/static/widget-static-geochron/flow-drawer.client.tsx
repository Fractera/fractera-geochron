"use client"
// @local — B7's right drawer (core step 988; Roma 2805–2810, approved 2868; stills dv-*): non-modal beside the canvas, a sheet at the bottom
// on a phone. An event: Описание · Чат · Карта · Артефакт — the chat is the MATTER's own (his example «заменить фильтр в салоне» adds a
// step to the event's artifact: grey is what was, colour is what came). An edge: Описание · Чат · Карта — the chat is Geochron's own chat
// of this road. Also: the add-event chat, the price of a replan, and «Перенести на другой день».
import { useState } from "react"
import { FileText, Info, Map as MapIcon, MessageCircle, X } from "lucide-react"
import { ru } from "react-day-picker/locale"
import { AppDialog } from "@/components/dialog/app-dialog.client"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { S, km, price, type Day, type Leg, type PDeed, type Plan, type State } from "./flow-engine"
import type { Marked } from "./flow-layout"
import { KIND_H, PRICE, SRC_H, UI } from "./flow-words"
import { Mark } from "./flow-nodes.client"
import { Chat, type ChatScript } from "./flow-chat.client"
import { RoadWalk, legScript } from "./flow-road.client"
import { DurTool, PriceLines } from "./flow-dur.client"
import s from "./flow.module.css"

export type Pick = { type: "deed" | "leg" | "add" | "price" | "road"; id: string; code?: string }
export type InspProps = {
  pick: Pick; D: Day; dp: Marked; cp: Plan; base: Plan; st: State; set: (s: State) => void; setDur: (id: string, n: number, start: boolean) => void
  durPrice: { id: string; lines: string[] } | null; undo: () => void; onClose: () => void; phone: boolean; height?: number; onReplan: () => void; onPick: (p: Pick) => void
}
type Tab = "desc" | "chat" | "map" | "art"
const TABI = { desc: Info, chat: MessageCircle, map: MapIcon, art: FileText }
const kmTxt = (D: Day, a: string, b: string) => km(D, a, b).toFixed(1).replace(".", ",")
const name = (D: Day, c: string) => D.pl.find((p) => p.code === c)!
// the edge maps drawn for the landing (part2-maps.mjs): two points and a dashed straight line — nothing a router said

function EventDesc({ d, D, dp, st, set, extra }: { d: PDeed; D: Day; dp: Marked; st: State; set: (s: State) => void; extra?: React.ReactNode }) {
  const [cal, setCal] = useState(false), [day, setDay] = useState<Date | undefined>(), [ask, setAsk] = useState(false)
  const stop = dp.stops.find((x) => x.code === d.place)
  const mates = stop ? stop.here.filter((x) => x.id !== d.id) : []
  const dn = day ? UI.dayName(day) : ""
  return (
    <div data-block="gf410" className={s.card}>
      <p data-block="gf411" className={s.ttl}>{d.name}</p>
      <p data-block="gf412" className={s.meta}>{D.name} · {S(d.sm)}–{S(d.em)} · {name(D, d.place).name}</p>
      <dl data-block="gf413" className={s.dl}>
        <dt data-block="gf414">{UI.how}</dt><dd data-block="gf415">{KIND_H[d.kind]}{d.note ? `, ${d.note}` : ""}</dd>
        <dt data-block="gf416">{UI.with}</dt><dd data-block="gf417">{mates.length ? mates.map((m) => m.low).join(", ") : UI.alone}</dd>
        {d.project && <><dt data-block="gf418">{UI.project}</dt><dd data-block="gf419">{d.project}</dd></>}
        {(d.pin || d.override) && <><dt data-block="gf41a">{UI.lock}</dt><dd data-block="gf41b">{d.pin ? UI.lockPin : UI.lockOver}</dd></>}
        {d.before && <><dt data-block="gf41c">{UI.due}</dt><dd data-block="gf41d">{UI.dueText(d.before)}</dd></>}
      </dl>
      {extra}
      {d.slot && (
        <div data-block="gf41e" className={s.secB}>
          <p data-block="gf41f" className={s.sl}>{UI.slots}</p>
          <div data-block="gf41g" className={s.opts}>{D.slots.map((x, i) => (
            <Button key={x.s} variant="bare" size="bare" className={cn(s.opt, st.slot === i && s.optOn)} aria-pressed={st.slot === i} onClick={() => set({ ...st, slot: i })}>{UI.slot(x.s, (+x.e.slice(0, 2) * 60 + +x.e.slice(3)) - (+x.s.slice(0, 2) * 60 + +x.s.slice(3)))}</Button>
          ))}</div>
        </div>
      )}
      <p data-block="gf41h" className={s.hint}>{UI.wordsHint}</p>
      {!d.added && (
        <div data-block="gf41i" className={s.secB}>
          {!cal ? <Button variant="bare" size="bare" className={s.btn} onClick={() => setCal(true)}>{UI.toDay}</Button> : (
            <>
              <Calendar mode="single" locale={ru} className={s.cal} defaultMonth={new Date(2026, 11, 1)} startMonth={new Date(2026, 11, 1)} endMonth={new Date(2026, 11, 31)}
                selected={day} onSelect={setDay} disabled={{ before: new Date(2026, 11, 18) }} />
              <Button variant="bare" size="bare" className={cn(s.btn, s.btnP)} disabled={!day} onClick={() => setAsk(true)}>{day ? UI.toDayAt(dn) : UI.pickDay}</Button>
            </>
          )}
        </div>
      )}
      <AppDialog open={ask} onOpenChange={setAsk} title={UI.askMove(d.name, dn)} description={UI.askMoveP(dn, d.project)} ui={{ close: UI.close }} size="sm"
        footer={<>
          <Button variant="outline" onClick={() => setAsk(false)}>{UI.cancel}</Button>
          <Button onClick={() => { setAsk(false); set({ ...st, days: { ...st.days, [d.id]: `2026-12-${day?.getDate()}` } }) }}>{UI.move}</Button>
        </>} />
    </div>
  )
}

/** the road TZ §4: where the edge's minutes come from */
function Origin({ l, D }: { l: Leg; D: Day }) {
  const i = l.info
  const body = l.src === "note" ? (
    <>
      <p data-block="gf420" className={s.meta}><b>{UI.oNote(i.date)}</b>: «{i.said}»</p>
      {i.why && <p data-block="gf421" className={s.hint}>{UI.oNoteH(i.why, i.kind ?? "", i.m ?? l.travel, i.was ?? 0, i.ask ?? "")}</p>}
      <ol data-block="gf422" className={s.hist}>{UI.oHist(i.date ?? "", D.name).map(([a, b]) => <li data-block="gf423" key={a + b}><b>{a}</b> {b}</li>)}</ol>
    </>
  ) : l.src === "hand" ? (
    <p data-block="gf424" className={s.meta}><b>{UI.oHand(i.date)}</b>{i.said ? `: «${i.said}»` : ""}{i.scope ? UI.oScope[i.scope] : ""}.</p>
  ) : l.src === "line" ? (
    <p data-block="gf425" className={s.meta}><b>{UI.oLineB}</b>: {UI.oLine(kmTxt(D, l.from, l.to))}</p>
  ) : l.src === "none" ? (
    <p data-block="gf426" className={s.meta}><b>{UI.oNoneB}</b>: {UI.oNone(name(D, i.noAddr ?? l.to).name)}</p>
  ) : null
  return (
    <div data-block="gf427" className={s.secB}>
      <p data-block="gf428" className={s.sl}>{UI.origin}</p>
      {body}
      <p data-block="gf429" className={s.hint}>{UI.api}</p>
    </div>
  )
}

function LegDesc({ l, D, stale }: { l: Leg; D: Day; stale?: boolean }) {
  const a = name(D, l.from), b = name(D, l.to)
  const stt = stale ? "warn" : l.status
  const head = stale ? UI.staleHead : l.margin < 0 ? UI.late(-l.margin) : l.status === "warn" ? UI.thin(l.margin) : UI.margin(l.margin)
  const why = stale ? "" : l.margin < 0 ? UI.whyLate(a.name, S(l.leave), l.travel) : l.status === "warn" ? UI.whyThin(SRC_H[l.src]) : UI.whyOk
  return (
    <div data-block="gf430" className={s.card}>
      <p data-block="gf431" className={s.ttl}>{a.name} → {b.name}</p>
      <div data-block="gf432" className={cn(s.state, stale ? s.sStale : stt === "ok" ? s.sOk : stt === "warn" ? s.sWarn : s.sAlarm)} data-leg-state><Mark status={stt} size={22} /><span>{head}</span></div>
      {why && <p data-block="gf433" className={s.meta}>{why}</p>}
      {!stale && (
        <dl data-block="gf434" className={s.dl}>
          <dt data-block="gf435">{UI.leave}</dt><dd data-block="gf436">{S(l.leave)}</dd>
          <dt data-block="gf437">{UI.way}</dt><dd data-block="gf438">{UI.wayIs(l.travel, SRC_H[l.src])}</dd>
          <dt data-block="gf439">{UI.arrive}</dt><dd data-block="gf43a">{UI.arriveAt(S(l.arrive), S(l.arrive + l.margin))}</dd>
        </dl>
      )}
      <Origin l={l} D={D} />
    </div>
  )
}

/** the move from the origin to the destination (his 2856); not from a router — two points and a dashed straight line */
function RouteMap({ l, D }: { l?: Leg | null; D: Day }) {
  const img = l ? UI.lineMaps[l.id] : undefined
  if (!l || !img) return <div data-block="gf440" className={s.dvPad}><p data-block="gf441" className={s.meta}>{l ? UI.mapNoAddr : UI.mapDeedNone}</p></div>
  const a = name(D, l.from), b = name(D, l.to)
  return (
    <div data-block="gf442" className={s.dvPad}>
      <div data-block="gf443" className={s.map}><img src={img} alt={UI.mapAlt(a.name, b.name)} width={420} height={287} loading="lazy" /></div>
      <dl data-block="gf444" className={s.dl} style={{ marginTop: 12 }}>
        <dt data-block="gf445">{UI.mapFrom}</dt><dd data-block="gf446">{a.addr ? UI.mapDeed(a.name, a.addr) : a.name}</dd>
        <dt data-block="gf447">{UI.mapTo}</dt><dd data-block="gf448">{b.addr ? UI.mapDeed(b.name, b.addr) : b.name}</dd>
        <dt data-block="gf449">{UI.mapLine}</dt><dd data-block="gf44a">{UI.km(kmTxt(D, l.from, l.to))}</dd>
        <dt data-block="gf44b">{UI.mapWay}</dt><dd data-block="gf44c">{UI.wayIs(l.travel, SRC_H[l.src])}</dd>
      </dl>
      <p data-block="gf44d" className={s.hint} style={{ marginTop: 10 }}>{UI.mapLineHint}</p>
    </div>
  )
}

/** the event's artifact: grey is what was, colour is what came from the chat */
function Artifact({ sent, mine }: { sent: boolean; mine: boolean }) {
  const A = UI.art
  const sk = (w: string | number, k = "") => <i className={cn(s.sk, k)} style={{ width: w }} />
  if (!mine) return <div data-block="gf450" className={s.dvPad}><p data-block="gf451" className={s.meta}>{A.other}</p></div>
  return (
    <div data-block="gf452" className={s.art} data-art>
      <p data-block="gf453" className={s.at}>{A.title}</p>
      <p data-block="gf454" className={s.am}>{A.meta}{sent && <span className={s.upd}>{A.upd}</span>}</p>
      {sk("100%", s.skMap)}{sk("86%")}{sk("64%")}{sk("42%", s.skH)}{sk("92%")}{sk("78%")}
      {sent && (
        <div data-block="gf455" className={s.new} data-art-new>
          <b>{A.newH}</b><span>{A.newP}</span><span>{A.newT}</span><span className={s.ck}><i />{A.newCk}</span>
        </div>
      )}
      {sk("38%", s.skH)}<span className={s.ck}>{sk(12, s.skBox)}{sk("58%")}</span><span className={s.ck}>{sk(12, s.skBox)}{sk("46%")}</span>
    </div>
  )
}

function matterScript(d: PDeed): ChatScript {
  if (d.id !== "tyre") return { title: d.project ?? d.name, sub: UI.matter.sub, first: [["day", UI.legToday], ["in", UI.otherMatter(d.project), "09:27"]], who: UI.agent, ph: UI.chatPh.deed, busy: UI.busy.deed, tm: "09:27",
    reply: () => ({ a: UI.matterPlain }) }
  return { title: UI.matter.title, sub: UI.matter.sub, first: UI.matterFeed, who: UI.agent, ph: UI.chatPh.deed, busy: UI.busy.deed, tm: "09:27", hint: UI.matterHint,
    reply: (t) => (/фильтр|filter/i.test(t) ? { a: UI.matterReply, chip: UI.matterChip, art: true } : { a: UI.matterPlain }) }
}

function Tabbed({ tabs, body, sentDot }: { tabs: Tab[]; body: (t: Tab, go: (t: Tab) => void) => React.ReactNode; sentDot?: boolean }) {
  const [tab, setTab] = useState<Tab>("desc")
  return (
    <Tabs data-block="gf460" value={tab} onValueChange={(v) => setTab(v as Tab)} className="min-h-0 flex-1 gap-0">
      <TabsList className={s.dvTabs}>
        {tabs.map((t) => { const I = TABI[t]; return (
          <TabsTrigger key={t} value={t} className={s.dvTab} data-dv-tab={t}><I size={15} aria-hidden />{UI.tab[t]}{t === "art" && sentDot && tab !== "art" && <i className={s.dvDot} />}</TabsTrigger>
        ) })}
      </TabsList>
      {tabs.map((t) => <TabsContent data-block="gf461" key={t} value={t} className={s.dvBody}>{body(t, setTab)}</TabsContent>)}
    </Tabs>
  )
}

function DeedDrawer({ d, D, dp, st, set, extra }: { d: PDeed; D: Day; dp: Marked; st: State; set: (s: State) => void; extra?: React.ReactNode }) {
  const [sent, setSent] = useState(false)
  const inLeg = dp.stops.find((x) => x.code === d.place)?.leg ?? null
  return (
    <Tabbed tabs={["desc", "chat", "map", "art"]} sentDot={sent} body={(t) =>
      t === "desc" ? <div data-block="gf462" className={s.dvPad}><EventDesc d={d} D={D} dp={dp} st={st} set={set} extra={extra} /></div>
        : t === "chat" ? <Chat script={matterScript(d)} onAct={(r) => r.art && setSent(true)} />
          : t === "map" ? <RouteMap l={inLeg} D={D} />
            : <Artifact sent={sent} mine={d.id === "tyre"} />} />
  )
}

function AddChat({ code, D, cp, st, set }: { code: string; D: Day; cp: Plan; st: State; set: (s: State) => void }) {
  const stop = cp.stops.find((x) => x.code === code), p = name(D, code)
  const free: string[] = []
  if (stop) { let t = stop.leg ? stop.leg.arrive : stop.s; for (const d of [...stop.here].sort((a, b) => a.sm - b.sm)) { if (d.sm - t >= 3) free.push(`${S(t)}–${S(d.sm)}`); t = Math.max(t, d.em) } }
  const office = code === "OFC", done = !!st.adds.board
  const msgs: [string, string][] = [["geo", UI.addFirst(p.name, S(stop?.s ?? 0), S(stop?.e ?? 0), free)]]
  if (office) msgs.push(["me", UI.addMe1], ["ai", UI.addAi1], ["me", UI.addMe2], ["ai", done ? UI.addAi2Done : UI.addAi2])
  return (
    <div data-block="gf470" className={s.card}>
      <p data-block="gf471" className={s.ttl}>{UI.addT}</p>
      <p data-block="gf472" className={s.meta}>{UI.addP}</p>
      <div data-block="gf473" className={s.chatL}>{msgs.map(([who, t], i) => (
        <p data-block="gf474" key={i} className={cn(s.msg, who === "geo" ? s.msgGeo : who === "me" ? s.msgMe : s.msgAi)}>{who === "geo" && <b>{UI.geo}</b>}{t}</p>
      ))}</div>
      {office && !done && <Button variant="bare" size="bare" className={cn(s.btn, s.btnP)} onClick={() => set({ ...st, adds: { ...st.adds, board: { to: "OFC", beside: "review" } } })}>{UI.addGo}</Button>}
      {!office && <p data-block="gf475" className={s.hint}>{UI.addElse}</p>}
    </div>
  )
}

export function Inspector(P: InspProps) {
  const { pick, D, dp, cp, base, st, set, onClose, phone, height } = P
  const title = UI.drawer[pick.type]
  const d = pick.type === "deed" ? dp.deeds.find((x) => x.id === pick.id) : null
  const legStop = pick.type === "leg" ? dp.stops.find((x) => x.leg?.id === pick.id) : null
  let body: React.ReactNode = null
  if (d) body = <DeedDrawer key={d.id} d={d} D={D} dp={dp} st={st} set={set} extra={<DurTool d={d} st={st} setDur={P.setDur} durPrice={P.durPrice} undo={P.undo} />} />
  else if (legStop?.leg) {
    const l = legStop.leg
    body = <Tabbed key={l.id} tabs={["desc", "chat", "map"]} body={(t) =>
      t === "desc" ? <div data-block="gf480" className={s.dvPad}><LegDesc l={l} D={D} stale={dp.stale} /></div>
        : t === "chat" ? <Chat script={legScript(l, D, st, set)} />
          : <RouteMap l={l} D={D} />} />
  } else if (pick.type === "add") body = <div data-block="gf483" className={s.inspB}><AddChat code={pick.code!} D={D} cp={cp} st={st} set={set} /></div>
  else if (pick.type === "road") body = <div data-block="gf485" className={s.inspB}><RoadWalk key="road" D={D} dp={dp} st={st} set={set} onReplan={P.onReplan} /></div>
  else if (pick.type === "price") body = <div data-block="gf484" className={s.inspB}><PriceLines lines={price(D, base, cp, PRICE)} /></div>
  return (
    <aside data-block="gf401" className={cn(s.insp, phone && s.sheet)} style={phone ? undefined : { height: Math.max(600, height ?? 0) }} aria-label={title} data-insp>
      <div data-block="gf402" className={s.inspH}>{phone && <i className={s.grab} />}<span>{title}</span>
        <Button variant="bare" size="bare" className={s.x} onClick={onClose} aria-label={UI.close}><X size={16} /></Button></div>
      {body}
    </aside>
  )
}

