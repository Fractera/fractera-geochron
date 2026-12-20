// @local — the layout of the live day diagram (core step 988, SPEC.md §2.3): lanes of places, time to the right, every deed in its stay's
// group, the body thread from the order of places. Pure: the plan in, React Flow's nodes and edges out. Every node is frozen (2891):
// draggable false, nothing connects; the only acts are opening a group, selecting, «+ Добавить событие».
import type { Edge, Node } from "@xyflow/react"
import { S, T, type Day, type Leg, type PDeed, type Plan } from "./flow-engine"
import { KIND_H, SRC_I, UI } from "./flow-words"

export type View = "naive" | "cluster" | "deeds"
export type Geo = { W: number; phone: boolean; L: number; k: number; t0: number; t1: number; X: (t: number) => number; AX: number; HEAD: number; ROW: number; BY: number; BAR: number; GAP: number }
export type Row = { lane: string; y: number; h: number; title: string; sub: string; lock?: string }
export type Lay = { nodes: Node[]; edges: Edge[]; H: number; rows: Row[]; lanes: { code: string; top: number; h: number }[] }

export function geo(W: number, phone: boolean, D: Day): Geo {
  const t0 = T(D.t0), t1 = T(D.t1), L = 14, R = 18, k = (W - L - R) / (t1 - t0)
  return { phone, W, L, k, t0, t1, X: (t) => L + (t - t0) * k, AX: 30, HEAD: 26, ROW: phone ? 38 : 36, BY: 6, BAR: 26, GAP: 8 }
}

/** the edge's chip: the source's icon and its minutes */
export const srcLabel = (l: Leg) => `${SRC_I[l.src] ?? ""} ${l.travel} ${UI.min}`

export type Marked = Plan & { stale?: boolean; legStale?: Record<string, boolean> }

export function layout(D: Day, dp: Marked, view: View, g: Geo, open: Record<string, boolean>, sel: string | null, onPick: (id: string) => void): Lay {
  const { X, phone } = g
  const lanes: Node[] = [], rows: Row[] = [], items: Node[] = [], edges: Edge[] = [], at: Record<string, { s: number; e: number; lane: string }> = {}
  const bw = (d: PDeed) => Math.max(phone ? 18 : 26, X(d.em) - X(d.sm))
  const bad = new Set(view === "naive" ? dp.naive.flat() : dp.late.map((d) => d.id))
  const deedNode = (d: PDeed, pos: { x: number; y: number }, w: number, parentId?: string): Node => ({
    id: d.id, type: "deed", position: pos, width: w, height: g.BAR, zIndex: 4, ...(parentId ? { parentId } : {}),
    draggable: false, connectable: false, selected: sel === d.id,
    data: { d, stale: dp.stale, bad: bad.has(d.id), w },
  })
  let y = g.AX
  D.places.forEach((code, pi) => {
    const p = D.pl.find((x) => x.code === code)!
    const top = y
    y += g.HEAD
    const inLane = dp.deeds.filter((x) => x.place === code)
    if (view !== "cluster") {
      const packed: number[] = []
      for (const d of [...inLane].sort((a, b) => a.sm - b.sm)) {
        let r = packed.findIndex((end) => end <= d.sm)
        if (r < 0) { packed.push(0); r = packed.length - 1 }
        packed[r] = d.em
        const ry = y + r * g.ROW
        items.push(deedNode(d, { x: X(d.sm), y: ry + g.BY }, bw(d)))
        rows.push({ lane: code, y: ry, h: g.ROW, title: d.name, sub: KIND_H[d.kind] })
        at[d.id] = { s: d.sm, e: d.em, lane: code }
      }
      y += packed.length * g.ROW
    } else {
      const stop = dp.stops.find((s) => s.code === code)
      const main = stop ? stop.group : []
      const groups = [...(main.length ? [main] : []), ...inLane.filter((d) => !main.includes(d)).map((d) => [d])]
      const closed: { id: string; grp: PDeed[]; gs: number; ge: number; r: number }[] = [], packed: number[] = []
      groups.forEach((grp, gi) => {
        const id = `g-${code}-${gi}`, gs = Math.min(...grp.map((d) => d.sm)), ge = Math.max(...grp.map((d) => d.em))
        if (open[id]) return
        let r = packed.findIndex((end) => end <= gs)
        if (r < 0) { packed.push(0); r = packed.length - 1 }
        packed[r] = ge
        closed.push({ id, grp, gs, ge, r })
      })
      for (const c of closed) {
        const ry = y + c.r * g.ROW, w = Math.max(X(c.ge) - X(c.gs), phone ? 30 : 44), one = c.grp.length === 1 ? c.grp[0] : null
        items.push({ id: c.id, type: "grp", position: { x: X(c.gs), y: ry + g.BY }, width: w, height: g.BAR, zIndex: 3, draggable: false, connectable: false,
          data: { strip: true, n: c.grp.length, s: c.gs, e: c.ge, w, one, stale: dp.stale, nodur: c.grp.some((d) => d.nodur), bad: one ? bad.has(one.id) : false } })
        rows.push({ lane: code, y: ry, h: g.ROW, title: one ? one.name : UI.cluster(c.grp.length), sub: one ? KIND_H[one.kind] : c.grp.map((d) => d.low).join(", ") })
        at[c.id] = { s: c.gs, e: c.ge, lane: code }
      }
      y += packed.length * g.ROW
      groups.forEach((grp, gi) => {
        const id = `g-${code}-${gi}`
        if (!open[id]) return
        const gs = Math.min(...grp.map((d) => d.sm)), ge = Math.max(...grp.map((d) => d.em))
        const fx = Math.max(2, X(gs) - 8), right = Math.max(...grp.map((d) => X(d.sm) + bw(d)), X(gs) + (phone ? 150 : 180)) + 8
        const fy = y + 12, fh = 10 + (grp.length + 1) * g.ROW, fw = Math.min(right, g.W - 2) - fx
        const pill = grp.length === 1 ? `${p.name} · ${S(gs)}–${S(ge)}` : UI.clusterPill(code, S(gs), S(ge), grp.length)
        items.push({ id, type: "grp", position: { x: fx, y: fy }, width: fw, height: fh, zIndex: 1, draggable: false, connectable: false, data: { n: grp.length, s: gs, e: ge, pill } })
        grp.forEach((d, i) => {
          const ry = fy + 6 + i * g.ROW
          items.push(deedNode(d, { x: X(d.sm) - fx, y: ry + g.BY - fy }, bw(d), id))
          rows.push({ lane: code, y: ry, h: g.ROW, title: d.name, sub: KIND_H[d.kind], lock: d.pin ? UI.locks.pin : d.override ? UI.locks.override : "" })
        })
        at[id] = { s: gs, e: ge, lane: code }
        const ay = fy + 6 + grp.length * g.ROW
        items.push({ id: `add-${id}`, type: "add", parentId: id, position: { x: 8, y: ay + g.BY - fy }, width: Math.min(phone ? 150 : 180, fw - 16), height: g.BAR, zIndex: 4,
          draggable: false, connectable: false, selected: sel === `add-${id}`, data: { code, label: UI.add } })
        y = fy + fh + 4
      })
    }
    y += g.GAP
    lanes.push({ id: `ln-${code}`, type: "lane", position: { x: 0, y: top }, width: g.W, height: y - top, draggable: false, selectable: false, zIndex: 0, data: { alt: pi % 2 === 1 } })
  })
  const H = y + 6
  if (view === "naive") {
    const all = [...dp.deeds].sort((a, b) => a.sm - b.sm || a.em - b.em)
    for (let i = 1; i < all.length; i++) {
      const [a, b] = [all[i - 1], all[i]]
      edges.push({ id: `n-${a.id}-${b.id}`, source: a.id, target: b.id, sourceHandle: "out", targetHandle: "in", type: "thread", zIndex: 6, selectable: false,
        data: { naive: true, status: b.sm < a.em ? "alarm" : "none" } })
    }
  } else {
    const pick = (code: string, key: "s" | "e", v: number) => Object.keys(at).find((id) => at[id].lane === code && at[id][key] === v)
    dp.stops.forEach((b, i) => {
      if (!i || !b.leg) return
      const a = dp.stops[i - 1], src = pick(a.code, "e", a.e), dst = pick(b.code, "s", b.s)
      if (!src || !dst) return
      const pa = D.pl.find((x) => x.code === a.code)!, pb = D.pl.find((x) => x.code === b.code)!
      edges.push({ id: `t-${b.leg.id}`, source: src, target: dst, sourceHandle: "out", targetHandle: "in", type: "thread", zIndex: 6, selectable: false,
        data: { status: b.leg.status, legId: b.leg.id, flip: !!open[dst], stale: !!dp.legStale?.[b.leg.id] || !!dp.stale, src: srcLabel(b.leg), sel: sel === b.leg.id, onPick,
          label: `${UI.drawer.leg}: ${pa.name} → ${pb.name}` } })
    })
  }
  const used = { out: new Set(edges.map((e) => e.source)), in: new Set(edges.map((e) => e.target)) }
  for (const n of items) n.data = { ...n.data, hout: used.out.has(n.id), hin: used.in.has(n.id) }
  const hours: [number, string][] = []
  for (let h = Math.ceil(g.t0 / 60); h <= Math.floor(g.t1 / 60); h++) hours.push([X(h * 60), `${String(h).padStart(2, "0")}:00`])
  const nodes: Node[] = [
    { id: "axis", type: "axis", position: { x: 0, y: 0 }, width: g.W, height: g.AX, draggable: false, selectable: false, zIndex: 0, data: { ticks: hours } },
    ...lanes,
    { id: "grid", type: "grid", position: { x: 0, y: g.AX }, width: g.W, height: H - g.AX, draggable: false, selectable: false, zIndex: 0, data: { xs: hours.map(([x]) => x) } },
    ...items,
  ]
  return { nodes, edges, H, rows, lanes: lanes.map((l) => ({ code: l.id.slice(3), top: l.position.y, h: l.height! })) }
}
