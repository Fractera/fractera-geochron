// @local — the engine of the live day diagram (core step 988, SPEC.md §2.3): stays, groups, the body thread, the roads and their sources,
// margins, the person's changes and their price. Pure and deterministic: no model, no network, no React — the landing feeds it Claire's
// Thursday (flow-ru.ts), the real screen later feeds it a real day. Ported from the approved mock part2-mock/geo-flow/engine.mjs without
// its removed acts (2891: no moving, no manual edges, no deleted roads); durations recompute the day at once (2906).

export const T = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m }
export const S = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
/** a margin under 10 minutes before a deed that needs you in person is thin (part2-flow-interaction.ru.md §2.11, the demo value) */
export const THIN = 10

export type Kind = "Anchor" | "Hold" | "Compatible" | "Auto"
export type Place = { code: string; name: string; nom: string; loc: string; dat: string; gen: string; color: string; icon: string; ll: [number, number]; addr?: string }
export type Deed = { id: string; name: string; low: string; place: string; kind: Kind; s: string; e: string; pin?: boolean; slot?: boolean; before?: string; project?: string; note?: string; from?: string }
/** a road's source (road TZ §1): line — straight line, none — a place without an address, hand / note — the person's words */
export type Src = "line" | "none" | "hand" | "note" | "trips" | "maps" | "api"
export type Road = { src: Src; m?: number; how?: string; date?: string; said?: string; kind?: string; noAddr?: string; scope?: "always" | "today"; why?: string; ask?: string; was?: number }
export type Day = {
  name: string; deeds: Deed[]; places: string[]; arrive0: string; t0: string; t1: string
  road: Record<string, Road>; slots: { s: string; e: string }[]; future: Record<string, Deed>; pl: Place[]
}
/** the person's changes: a deed moved to another day, a deed brought here «под вашу ответственность», durations, the road answers */
export type State = {
  slot: number
  days: Record<string, string>
  adds: Record<string, { to: string; beside: string }>
  durs: Record<string, number | null>
  legs: Record<string, Road>
}
export const BASE: State = { slot: 1, days: {}, adds: {}, durs: {}, legs: {} }

export type PDeed = Deed & { home: string; sm: number; em: number; added?: boolean; override?: boolean; nodur?: boolean; beside?: string }
export type Leg = { id: string; from: string; to: string; travel: number; src: Src; info: Road; leave: number; arrive: number; margin: number; status: "ok" | "warn" | "alarm" }
export type Stop = { code: string; here: PDeed[]; group: PDeed[]; s: number; e: number; leg: Leg | null }
export type Plan = { deeds: PDeed[]; stops: Stop[]; late: PDeed[]; deficits: Stop[]; naive: [string, string][]; away: string[]; legs: number; thin: number }

export const COARSE = new Set<Src>(["line", "none"])
export const place = (D: Day, code: string) => D.pl.find((p) => p.code === code) as Place
/** the straight line (road TZ §8): the great-circle distance × 1.3 for the streets ÷ the mode's speed (car 20 km/h); no map, no key */
export const km = (D: Day, a: string, b: string) => {
  const r = Math.PI / 180, p = place(D, a).ll, q = place(D, b).ll
  const x = Math.sin(((q[0] - p[0]) * r) / 2) ** 2 + Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin(((q[1] - p[1]) * r) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(x))
}
export const lineMin = (D: Day, a: string, b: string, kmh = 20) => Math.max(1, Math.round(((km(D, a, b) * 1.3) / kmh) * 60))
const withHer = (d: Deed) => d.kind !== "Auto"

/** a leg's minutes and their source: the person's word on this road first, then the day's version-1 source */
function legOf(D: Day, a: string, b: string, st: State): [number, Src, Road] {
  const id = `${a}>${b}`, own = st.legs[id]
  if (own) return [own.m ?? 30, own.src, own]
  const r = D.road[id] ?? { src: "line" as Src }
  return [r.src === "line" ? lineMin(D, a, b) : r.m ?? 30, r.src, r]
}

/** the day: deeds moved away leave it, a deed brought from another day stands beside its host, a deed without a duration stands 30 minutes */
export function plan(D: Day, st: State): Plan {
  const away = Object.keys(st.days)
  const deeds: PDeed[] = D.deeds.filter((d) => !away.includes(d.id)).map((d) => {
    const x: PDeed = { ...d, home: d.place, sm: T(d.s), em: T(d.e) }
    if (d.slot) { x.sm = T(D.slots[st.slot].s); x.em = T(D.slots[st.slot].e) }
    if (d.id in st.durs) { const n = st.durs[d.id]; x.em = x.sm + (n ?? 30); x.nodur = n == null }
    return x
  })
  for (const [id, a] of Object.entries(st.adds)) {
    const f = D.future[id], host = deeds.find((d) => d.id === a.beside)
    if (!f || !host) continue
    const dur = st.durs[id] ?? T(f.e) - T(f.s)
    deeds.push({ ...f, home: f.place, place: a.to, sm: host.sm, em: host.sm + dur, added: true, override: true, beside: a.beside })
  }
  const fixed = (c: string) => deeds.filter((d) => d.place === c && withHer(d) && !d.added)
  const codes = D.places.filter((c) => fixed(c).length).sort((a, b) => Math.min(...fixed(a).map((d) => d.sm)) - Math.min(...fixed(b).map((d) => d.sm)))
  const stops: Stop[] = []
  let prev: Stop | null = null
  for (const code of codes) {
    const here = deeds.filter((d) => d.place === code && withHer(d))
    const s = Math.min(...here.map((d) => d.sm)), e = Math.max(...here.map((d) => d.em))
    let leg: Leg | null = null
    if (prev) {
      const [m, src, info] = legOf(D, prev.code, code, st)
      const arrive = prev.e + m
      leg = { id: `${prev.code}>${code}`, from: prev.code, to: code, travel: m, src, info, leave: prev.e, arrive, margin: s - arrive, status: "ok" }
    }
    const stop: Stop = { code, here, group: [...here].sort((a, b) => a.sm - b.sm), s, e, leg }
    stops.push(stop)
    prev = stop
  }
  const late = deeds.filter((d) => d.before && d.sm > T(d.before))
  for (const s of stops) if (s.leg) s.leg.status = status(s, late)
  const deficits = stops.filter((s) => s.leg && s.leg.margin < 0)
  const naive: [string, string][] = []
  for (let i = 0; i < deeds.length; i++) for (let j = i + 1; j < deeds.length; j++) {
    const [a, b] = [deeds[i], deeds[j]]
    if (a.sm < b.em && b.sm < a.em) naive.push([a.id, b.id])
  }
  const legs = stops.filter((s) => s.leg)
  return { deeds, stops, late, deficits, naive, away, legs: legs.length, thin: legs.filter((s) => s.leg!.status === "warn").length }
}

/** ok — there is a margin; warn — thin before a deed in person, or a decision «под вашу ответственность»; alarm — late or a missed deadline */
function status(stop: Stop, late: PDeed[]): Leg["status"] {
  const l = stop.leg!
  if (l.margin < 0 || stop.here.some((d) => late.includes(d))) return "alarm"
  if (stop.here.some((d) => d.override) || l.margin < THIN) return "warn"
  return "ok"
}

/** the words of the price — given by the language file, so the engine stays free of any one language */
export type PriceWords = {
  added: (low: string, from: string, at: string, loc: string) => string
  moved: (low: string, a: string, b: string) => string
  dur: (low: string, a: number, b: number) => string
  away: (low: string) => string
  stayEnd: (nom: string, a: string, b: string) => string
  road: (from: string, to: string, a: number, b: number, src: Src, margin: number) => string
  deficit: (dat: string, n: number) => string
  margin: (from: string, to: string, a: number, b: number) => string
  late: (low: string, at: string, before: string) => string
  fine: string
}

/** what a change cost, against the plan it was made on — in human words */
export function price(D: Day, base: Plan, cur: Plan, W: PriceWords): string[] {
  const L: string[] = []
  for (const d of cur.deeds) {
    const b = base.deeds.find((x) => x.id === d.id)
    if (d.added && !b) { L.push(W.added(d.low, d.from ?? "", S(d.sm), place(D, d.place).loc)); continue }
    if (!b) continue
    if (b.em - b.sm !== d.em - d.sm) L.push(W.dur(d.low, b.em - b.sm, d.em - d.sm))
    else if (b.sm !== d.sm) L.push(W.moved(d.low, S(b.sm), S(d.sm)))
  }
  for (const id of cur.away) if (!base.away.includes(id)) L.push(W.away(D.deeds.find((d) => d.id === id)!.low))
  for (const s of cur.stops) {
    const b = base.stops.find((x) => x.code === s.code)
    if (b && b.e !== s.e) L.push(W.stayEnd(place(D, s.code).nom, S(s.e), S(b.e)))
  }
  for (const s of cur.stops) {
    const b = base.stops.find((x) => x.code === s.code)?.leg
    if (!s.leg || !b) continue
    if (b.travel !== s.leg.travel || b.src !== s.leg.src) L.push(W.road(place(D, s.leg.from).nom, place(D, s.code).nom, b.travel, s.leg.travel, s.leg.src, s.leg.margin))
    else if (b.margin !== s.leg.margin && s.leg.margin >= 0) L.push(W.margin(place(D, s.leg.from).nom, place(D, s.code).nom, b.margin, s.leg.margin))
  }
  for (const s of cur.deficits) L.push(W.deficit(place(D, s.code).dat, -s.leg!.margin))
  for (const d of cur.late) L.push(W.late(d.low, S(d.sm), d.before!))
  if (!cur.deficits.length && !cur.late.length) L.push(W.fine)
  return L
}
