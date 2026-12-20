"use client"
// @local — the node and edge kinds of the live day diagram and of «Точность»'s small trip (core step 988): a deed, a group (folded strip or
// open frame), «+ Добавить событие», lanes, the hour axis and grid, the body thread with ONE status mark and its source chip. Real React Flow:
// Handle → Handle edges. Nothing here drags or connects (2891).
import { BaseEdge, EdgeLabelRenderer, getBezierPath, Handle, Position, type EdgeProps, type NodeProps } from "@xyflow/react"
import { Check, ChevronRight, Lock, Plus, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { S, type PDeed } from "./flow-engine"
import s from "./flow.module.css"

type Any = Record<string, unknown>
const Hd = ({ data }: { data: Any }) => (
  <>
    <Handle type="target" position={Position.Left} id="in" isConnectable={false} className={data.hin ? "on" : ""} />
    <Handle type="source" position={Position.Right} id="out" isConnectable={false} className={data.hout ? "on" : ""} />
  </>
)
/** what fits on a bar: the name, else the time span, else the start */
export function barText(d: PDeed, w: number) {
  const room = w - 14 - (d.pin || d.override ? 16 : 0)
  return room >= d.name.length * 6.6 ? d.name : room >= 74 ? `${S(d.sm)}–${S(d.em)}` : room >= 36 ? S(d.sm) : ""
}

function Deed({ data, selected }: NodeProps) {
  const { d, stale, bad, w } = data as { d: PDeed; stale?: boolean; bad?: boolean; w: number }
  return (
    <div data-block="gf101" className={cn(s.bar, s[d.kind], stale && s.stale, bad && s.bad, selected && s.sel, d.override && s.ovr, d.nodur && s.nodur)}>
      <Hd data={data} />
      {(d.pin || d.override) && <Lock size={12} aria-hidden />}
      <span className={s.t}>{barText(d, w)}</span>
      {d.nodur ? <i className={cn(s.bang, s.bangY)}>!</i> : stale && <i className={s.bang}>!</i>}
    </div>
  )
}
function Grp({ data }: NodeProps) {
  const g = data as { strip?: boolean; one?: PDeed | null; n: number; s: number; e: number; w: number; stale?: boolean; bad?: boolean; nodur?: boolean; pill?: string }
  if (g.strip) {
    const d = g.one
    return (
      <div data-block="gf102" className={cn(d ? cn(s.bar, s[d.kind]) : s.strip, g.stale && s.stale, g.bad && s.bad, g.nodur && s.nodur)}>
        <Hd data={data} />
        <ChevronRight size={13} className={s.chev} aria-hidden />
        {d?.pin && <Lock size={12} aria-hidden />}
        <span className={s.t}>{d ? barText(d, g.w - 16) : g.w >= 120 ? `${S(g.s)}–${S(g.e)} · ×${g.n}` : `×${g.n}`}</span>
        {g.nodur ? <i className={cn(s.bang, s.bangY)}>!</i> : g.stale && <i className={s.bang}>!</i>}
      </div>
    )
  }
  return <div data-block="gf103" className={s.frame}><Hd data={data} /><span className={s.pill} data-pill>▾ {g.pill}</span></div>
}
function Add({ data, selected }: NodeProps) {
  return <div data-block="gf104" className={cn(s.add, selected && s.addSel)}><Plus size={14} aria-hidden />{(data as { label: string }).label}</div>
}
const Lane = ({ data }: NodeProps) => <div data-block="gf105" className={cn(s.lane, (data as Any).alt ? s.laneAlt : "")} />
const Axis = ({ data }: NodeProps) => <div data-block="gf106" className={s.axis}>{(data as { ticks: [number, string][] }).ticks.map(([x, t]) => <span key={t} style={{ left: x }}>{t}</span>)}</div>
const Grid = ({ data }: NodeProps) => <div data-block="gf107" className={s.grid}>{(data as { xs: number[] }).xs.map((x) => <i key={x} style={{ left: x }} />)}</div>

export function Mark({ status, size = 28 }: { status: string; size?: number }) {
  const I = status === "ok" ? Check : status === "alarm" ? Zap : null
  return (
    <span className={cn(s.mark, s[status])} style={{ width: size, height: size, fontSize: size * 0.6 }} aria-hidden>
      {I ? <I size={size * 0.56} strokeWidth={3} /> : <b>!</b>}
    </span>
  )
}

const COL = { alarm: "#F87171", warn: "#FB923C", ok: "#4ADE80", naive: "rgba(251,146,60,.85)" }
const GLOW = { alarm: "rgba(248,113,113,.9)", ok: "rgba(74,222,128,.6)", warn: "rgba(251,146,60,.55)" }
type ThreadData = { status: "ok" | "warn" | "alarm" | "none"; naive?: boolean; stale?: boolean; src?: string | null; legId?: string; label?: string; flip?: boolean; onPick?: (id: string) => void; sel?: boolean }

function Thread({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: EdgeProps) {
  const d = data as ThreadData
  const [path, lx, ly] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  const col = d.status === "alarm" ? COL.alarm : d.naive ? COL.naive : d.status === "warn" ? COL.warn : COL.ok
  const glow = d.status === "none" ? "rgba(251,146,60,.4)" : GLOW[d.status]
  return (
    <>
      <BaseEdge id={id} path={path} interactionWidth={18} style={{ stroke: col, strokeWidth: d.sel ? 4.5 : 3, strokeDasharray: d.stale || (d.naive && d.status !== "alarm") ? "7 5" : undefined, filter: `drop-shadow(0 0 4px ${glow})` }} />
      {d.status !== "none" && !d.naive && (
        <EdgeLabelRenderer>
          <div data-block="gf108" className={cn(s.markWrap, d.flip && s.markFlip, "nodrag nopan")} data-leg={d.legId} style={{ transform: `translate(-50%,-50%) translate(${lx}px,${ly}px)` }}>
            {d.onPick && d.legId ? (
              <Button variant="bare" size="bare" className={cn(s.markBtn, d.flip && s.markFlip)} aria-label={d.label} onClick={() => d.onPick!(d.legId!)}>
                <Mark status={d.status} />
                {d.src && <span className={cn(s.srcl, d.stale && s.srclStale)} data-src>{d.src}</span>}
              </Button>
            ) : (
              <><Mark status={d.status} size={24} />{d.src && <span className={s.srcl} data-src>{d.src}</span>}</>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

export const NODE_TYPES = { deed: Deed, grp: Grp, add: Add, lane: Lane, axis: Axis, grid: Grid }
export const EDGE_TYPES = { thread: Thread }
