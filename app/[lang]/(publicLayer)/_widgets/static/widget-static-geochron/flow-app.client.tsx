"use client"
// @local — B7, the live day diagram of Claire's Thursday morning (core step 988, SPEC.md §2.3; the approved stills 988-p2-b7, road-2,
// dv-*, dur-*, fl-*): [places drawer | React Flow canvas | right drawer]. The canvas is FROZEN (Roma 2891): no drag, no manual edges, no
// deleted roads — only opening a group, selecting a deed or an edge, «+ Добавить событие». A change of the road or the day marks the day
// «изменён» until «Перепланировать день»; a duration recomputes the day at once (2906). The numbers are the engine's own (flow-engine.ts).
import { useEffect, useMemo, useRef, useState } from "react"
import { ReactFlow, ReactFlowProvider, type Node } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Building2, Camera, ChevronLeft, ChevronRight, House, KeyRound, Lock, PanelLeftClose, PanelLeftOpen, RotateCcw, Scale, Undo2, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { BASE, COARSE, plan, price, type Plan, type State } from "./flow-engine"
import { geo, layout, type Lay, type Marked, type View } from "./flow-layout"
import { DAY, PRICE, SRC_G, SRC_I, UI } from "./flow-words"
import { EDGE_TYPES, NODE_TYPES } from "./flow-nodes.client"
import { Inspector, type Pick } from "./flow-drawer.client"
import s from "./flow.module.css"

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const ICON = { key: KeyRound, wrench: Wrench, office: Building2, camera: Camera, scale: Scale, home: House } as const
type Hist = { st: State; comp: State }

/** a changed day before «Перепланировать день»: the new minutes stand, the margins are not trusted — every mark is «!», the thread dashed */
function marked(p: Plan): Marked {
  return { ...p, stale: true, stops: p.stops.map((x) => (x.leg ? { ...x, leg: { ...x.leg, status: "warn" as const } } : x)) }
}

function Flow({ lay, onToggle, onPick }: { lay: Lay; onToggle: (id: string) => void; onPick: (p: Pick) => void }) {
  return (
    <ReactFlow style={{ width: "100%", height: "100%" }} nodes={lay.nodes} edges={lay.edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      onNodeClick={(e, n: Node) => {
        if (n.type === "grp") { if ((n.data as { strip?: boolean }).strip || (e.target as HTMLElement).closest("[data-pill]")) onToggle(n.id) }
        else if (n.type === "deed") onPick({ type: "deed", id: n.id })
        else if (n.type === "add") onPick({ type: "add", id: n.id, code: (n.data as { code: string }).code })
      }}
      onEdgeClick={(_, ed) => { const id = (ed.data as { legId?: string }).legId; if (id) onPick({ type: "leg", id }) }}
      nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
      panOnDrag={false} panOnScroll={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false}
      defaultViewport={{ x: 0, y: 0, zoom: 1 }} minZoom={1} maxZoom={1} />
  )
}

function Places({ lay, openLeft, phone, slotW, onToggle }: { lay: Lay | null; openLeft: boolean; phone: boolean; slotW: number; onToggle: () => void }) {
  return (
    <div data-block="gf301" className={s.pslot} style={{ width: slotW, height: lay ? lay.H : 420 }}>
      <aside data-block="gf302" className={cn(s.places, phone && openLeft && s.placesOver)} style={{ width: phone && openLeft ? 236 : slotW }} aria-label={UI.showPlaces}>
        <Button variant="bare" size="bare" className={s.fold} onClick={onToggle} aria-label={openLeft ? UI.foldPlaces : UI.showPlaces} aria-expanded={openLeft}>
          {openLeft ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
        </Button>
        {lay?.lanes.map((l) => {
          const p = DAY.pl.find((x) => x.code === l.code)!, I = ICON[p.icon as keyof typeof ICON]
          return (
            <div data-block="gf303" key={l.code} className={s.pl} style={{ top: l.top, height: l.h }}>
              <div data-block="gf304" className={s.plh}>
                <span className={s.ic} style={{ color: p.color, borderColor: p.color }}><I size={14} aria-hidden /></span>
                {openLeft && <><span className={s.pn}>{p.name}</span><span className={s.code}>{p.code}</span></>}
                {!openLeft && <span className="sr-only">{p.name}</span>}
              </div>
            </div>
          )
        })}
        {openLeft && lay?.rows.map((r) => (
          <div data-block="gf305" key={`${r.lane}-${r.y}`} className={s.rowL} style={{ top: r.y, height: r.h }}>
            <span className={s.rowN}>{r.title}</span><span className={s.rowK}>{r.sub}{r.lock ? ` · ${r.lock}` : ""}</span>
          </div>
        ))}
      </aside>
    </div>
  )
}

const ORDER = ["line", "none", "hand", "note", "trips", "maps", "api"]
function RoadBar({ dp, onWalk }: { dp: Plan; onWalk: () => void }) {
  const legs = dp.stops.flatMap((x) => (x.leg ? [x.leg] : [])).sort((a, b) => ORDER.indexOf(a.src) - ORDER.indexOf(b.src))
  const by: { g: string; n: number; i: string }[] = []
  for (const l of legs) { const g = SRC_G[l.src], h = by.find((x) => x.g === g); if (h) h.n++; else by.push({ g, n: 1, i: SRC_I[l.src] }) }
  const coarse = legs.filter((l) => COARSE.has(l.src)).length
  return (
    <div data-block="gf306" className={s.road} data-road>
      <span className={s.roadT}><b>{UI.road}</b>{by.map((x, k) => <span key={x.g} className={s.roadC}>{k ? <i>·</i> : null}{x.i} {x.n} {x.g}</span>)}</span>
      {coarse > 0 && <Button variant="bare" size="bare" className={s.roadB} onClick={onWalk}>{UI.walk}</Button>}
    </div>
  )
}

export default function FlowApp() {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox(Math.floor(e.contentRect.width)))
    if (ref.current) ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const phone = box > 0 && box < 620
  const [st, setSt] = useState<State>(BASE), [comp, setComp] = useState<State>(BASE), [hist, setHist] = useState<Hist[]>([])
  const [view, setView] = useState<View>("cluster"), [open, setOpen] = useState<Record<string, boolean>>({}), [pick, setPick] = useState<Pick | null>(null)
  const [left, setLeft] = useState<boolean | null>(null), [day, setDay] = useState(17)
  const [durPrice, setDurPrice] = useState<{ id: string; lines: string[] } | null>(null)
  // the places fold to icons while the right drawer is open, so the canvas keeps its scale (stills dv-*); a person's own choice wins
  const openLeft = left ?? (!phone && !pick)
  const base = useMemo(() => plan(DAY, BASE), [])
  const cp = useMemo(() => plan(DAY, comp), [comp])
  const stale = !same(st, comp)
  const dp: Marked = useMemo(() => (stale ? marked(plan(DAY, st)) : cp), [st, cp, stale])
  const slotW = phone ? 46 : openLeft ? 236 : 52
  const rightW = !phone && pick ? 372 : 0
  const W = Math.max(0, box - slotW - rightW - (phone ? 0 : 0))
  const lay = useMemo(() => (W > 0 ? layout(DAY, dp, view, geo(W, phone, DAY), open, pick && (pick.type === "deed" || pick.type === "leg") ? pick.id : pick?.type === "add" ? pick.id : null, (id) => setPick({ type: "leg", id })) : null),
    [dp, view, W, phone, open, pick])
  const push = () => setHist((h) => [...h, { st, comp }])
  /** a change of the road or the day: the day is «изменён» until «Перепланировать день» */
  const set = (next: State) => {
    push(); setSt(next); setDurPrice(null)
    if (pick?.type === "price") setPick(null)
    if (Object.keys(next.days).length > Object.keys(st.days).length) setPick(null)
  }
  /** a duration recomputes the day at once (2906); its price — against the day before this chip or this drag — shows under the slider */
  const durFrom = useRef<State>(BASE)
  const setDur = (id: string, n: number, start: boolean) => {
    if (start) { push(); durFrom.current = comp }
    const nextComp = { ...comp, durs: { ...comp.durs, [id]: n } }
    setSt({ ...st, durs: { ...st.durs, [id]: n } }); setComp(nextComp)
    setDurPrice({ id, lines: price(DAY, plan(DAY, durFrom.current), plan(DAY, nextComp), PRICE) })
  }
  const undo = () => { const h = hist[hist.length - 1]; if (!h) return; setSt(h.st); setComp(h.comp); setHist(hist.slice(0, -1)); setDurPrice(null) }
  const reset = () => { setHist([]); setSt(BASE); setComp(BASE); setOpen({}); setPick(null); setDurPrice(null) }
  const replan = () => { setComp(st); setDurPrice(null); setPick(same(st, BASE) ? null : { type: "price", id: "price" }) }
  const nod = dp.deeds.filter((d) => d.nodur)
  let status: { c: string; t: string }
  if (view !== "naive" && nod.length) status = { c: s.stNodur, t: UI.stNodur(nod.length) }
  else if (view === "naive") status = { c: s.stBad, t: UI.stNaive(cp.naive.length) }
  else if (stale) status = { c: s.stStale, t: UI.stStale }
  else if (cp.deficits.length) { const w = cp.deficits.reduce((a, b) => (a.leg!.margin <= b.leg!.margin ? a : b)); status = { c: s.stBad, t: UI.stDeficit(DAY.pl.find((p) => p.code === w.code)!.dat, -w.leg!.margin) } }
  else if (cp.late.length) status = { c: s.stBad, t: UI.stLate(cp.late[0].name, cp.late[0].s, cp.late[0].before!) }
  else status = { c: "", t: cp.thin ? UI.stThin(cp.thin) : UI.stOk }
  const awayN = Object.keys(st.days).length
  const insp = pick && (
    <Inspector pick={pick} D={DAY} dp={dp} cp={cp} base={base} st={st} set={set} setDur={setDur} durPrice={durPrice} undo={undo}
      onClose={() => setPick(null)} phone={phone} height={lay?.H} onReplan={replan} onPick={setPick} />
  )
  return (
    <div data-block="gf300" ref={ref} className={cn(s.gf, phone && s.phone)} data-gf>
      <div data-block="gf307" className={s.top}><span>{UI.top}</span><span>{UI.city}</span></div>
      <div data-block="gf308" className={s.head}>
        <p data-block="gf309" className={s.title}>{UI.title}</p>
        <div data-block="gf30a" className={s.days}>
          <Button variant="bare" size="bare" className={s.ib} disabled aria-label={UI.prevDay}><ChevronLeft size={16} /></Button>
          <span className={s.dn}>{day === 17 ? DAY.name : UI.fri}</span>
          <Button variant="bare" size="bare" className={s.ib} disabled={day === 18} onClick={() => setDay(18)} aria-label={UI.nextDay}><ChevronRight size={16} /></Button>
          {awayN > 0 && day === 17 && <span className={s.badge}>{UI.fri}: +{awayN}</span>}
        </div>
      </div>
      {day === 18 ? (
        <div data-block="gf30b" className={s.fri}>
          <p data-block="gf30c" className={s.ttl}>{UI.friTitle}</p>
          <p data-block="gf30d" className={s.meta}>{awayN ? UI.friMoved(Object.keys(st.days).map((id) => DAY.deeds.find((d) => d.id === id)!.name).join(", ")) : UI.friNone}</p>
          <Button variant="bare" size="bare" className={s.btn} onClick={() => setDay(17)}>{UI.back}</Button>
        </div>
      ) : (
        <>
          <Tabs data-block="gf30e" value={view} onValueChange={(v) => setView(v as View)}>
            <TabsList className={s.tabs}>
              {UI.tabs.map(([k, t, short]) => <TabsTrigger key={k} value={k} className={s.tab}>{phone ? short : t}</TabsTrigger>)}
            </TabsList>
          </Tabs>
          <div data-block="gf30f" className={cn(s.status, status.c)} data-status>
            <span>{status.t}</span>
            <span className={s.acts}>
              {hist.length > 0 && <Button variant="bare" size="bare" className={cn(s.ib, s.ibTxt)} onClick={undo}><Undo2 size={14} />{UI.undo}</Button>}
              {!same(st, BASE) && <Button variant="bare" size="bare" className={cn(s.ib, s.ibTxt)} onClick={reset}><RotateCcw size={14} />{UI.reset}</Button>}
              {(stale || nod.length > 0) && (
                <Button variant="bare" size="bare" className={s.replan} disabled={nod.length > 0} onClick={replan} data-replan>{nod.length > 0 && <Lock size={13} />}{UI.replan}</Button>
              )}
            </span>
          </div>
          {view !== "naive" && <RoadBar dp={dp} onWalk={() => setPick({ type: "road", id: "road" })} />}
          <div data-block="gf30g" className={s.body}>
            <Places lay={lay} openLeft={openLeft} phone={phone} slotW={slotW} onToggle={() => setLeft(!openLeft)} />
            <div data-block="gf30h" className={s.canvas} style={{ height: lay ? lay.H : 420, width: W || undefined }}>
              {lay && <ReactFlowProvider><Flow lay={lay} onToggle={(id) => setOpen((o) => ({ ...o, [id]: !o[id] }))} onPick={setPick} /></ReactFlowProvider>}
            </div>
            {!phone && insp}
          </div>
          {phone && insp}
        </>
      )}
    </div>
  )
}
