"use client"
// @local — «Точность» (BS, card 8efb0f9c): ONE trip home → office in real React Flow; the chosen sources set its minutes, so «Разбор почты»
// starts on arrival and the edge carries the source's chip. Loaded only in the browser (how-sources.client.tsx); frozen like B7.
import { useEffect, useRef, useState } from "react"
import { ReactFlow, ReactFlowProvider, type Edge, type Node } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Building2, House } from "lucide-react"
import { T } from "./flow-engine"
import { EDGE_TYPES, NODE_TYPES } from "./flow-nodes.client"
import s from "./flow.module.css"

export type MiniState = { travel: number; label: string; status: "ok" | "warn" }
type W = { home: string; office: string; a: string; b: string }

export default function FlowMini({ st, w }: { st: MiniState; w: W }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    if (ref.current) ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const L = 66, R = 28, a0 = T("07:30"), a1 = T("09:30"), k = width ? (width - L - R) / (a1 - a0) : 0, X = (t: number) => L + (t - a0) * k
  const AX = 26, LH = 56, BY = 15, BAR = 26, b0 = T("08:00") + st.travel
  const A = { id: "a", name: w.a, low: w.a, place: "H", kind: "Anchor" as const, s: "07:30", e: "08:00", home: "H", sm: T("07:30"), em: T("08:00") }
  const B = { id: "b", name: w.b, low: w.b, place: "O", kind: "Compatible" as const, s: "", e: "", home: "O", sm: b0, em: b0 + 40 }
  const nodes: Node[] = width ? [
    { id: "axis", type: "axis", position: { x: 0, y: 0 }, width, height: AX, draggable: false, data: { ticks: ["07:30", "08:00", "08:30", "09:00", "09:30"].map((t) => [X(T(t)), t]) } },
    { id: "ln-h", type: "lane", position: { x: 0, y: AX }, width, height: LH, draggable: false, data: {} },
    { id: "ln-o", type: "lane", position: { x: 0, y: AX + LH }, width, height: LH, draggable: false, data: { alt: true } },
    { id: "a", type: "deed", position: { x: X(A.sm), y: AX + BY }, width: X(A.em) - X(A.sm), height: BAR, draggable: false, data: { d: A, w: X(A.em) - X(A.sm), hout: true } },
    { id: "b", type: "deed", position: { x: X(B.sm), y: AX + LH + BY }, width: 40 * k, height: BAR, draggable: false, data: { d: B, w: 40 * k, hin: true } },
  ] : []
  const edges: Edge[] = [{ id: "t", source: "a", target: "b", sourceHandle: "out", targetHandle: "in", type: "thread", data: { status: st.status, src: st.label } }]
  return (
    <div data-block="gf201" ref={ref} className={s.mini}>
      <div data-block="gf202" className={s.miniPl} style={{ top: AX, height: LH }}><House size={14} aria-hidden />{w.home}</div>
      <div data-block="gf203" className={s.miniPl} style={{ top: AX + LH, height: LH }}><Building2 size={14} aria-hidden />{w.office}</div>
      {width > 0 && (
        <ReactFlowProvider>
          <ReactFlow style={{ width: "100%", height: "100%" }} nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} nodesConnectable={false} nodesDraggable={false} elementsSelectable={false}
            nodesFocusable={false} edgesFocusable={false} panOnDrag={false} panOnScroll={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false}
            preventScrolling={false} defaultViewport={{ x: 0, y: 0, zoom: 1 }} minZoom={1} maxZoom={1} />
        </ReactFlowProvider>
      )}
    </div>
  )
}
