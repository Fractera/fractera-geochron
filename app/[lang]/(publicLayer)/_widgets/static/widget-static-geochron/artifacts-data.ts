// Round 8 (SPEC «Round 8», artifacts.ru.html): Claire's Wednesday message and the three matters of her Thursday it feeds (08:00, 08:15,
// 06:50). The artifact bodies are SKELETONS of the real artifact parts of these scenes (scenes-ru.json), in their order: grey is what
// was, the matter's colour is what the message added. The clock and the stage's layouts live in artifacts-clock.ts (the client needs only them).
import type { Scenes } from "./feed"
import type { Words } from "./lang-data"
import { COLORS, STEPS } from "./artifacts-clock"

/** a skeleton piece: what was (grey) or what came (`add`, in the matter's colour) */
export type Sk = { k: "map" } | { k: "h"; w: number } | { k: "p" | "facts" | "list" | "check"; w: number[]; v?: number[] } | { k: "add"; in: Sk[] }

type Paint = { facts?: string[]; sections?: string[]; checks?: string[] }

// the skeleton widths are the mock's seeded ones: the same bars on the server and in every browser, in every language
let seed = 7
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
const w = (a: number, b: number) => Math.round(a + (b - a) * rnd())

type Part =
  | { type: "map" }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "facts"; items: { k: string }[] }
  | { type: "list"; items: string[] }
  | { type: "checklist"; items: { text: string }[] }

function bar(p: Part): Sk {
  if (p.type === "map") return { k: "map" }
  if (p.type === "heading") return { k: "h", w: w(34, 56) }
  if (p.type === "paragraph") {
    const n = Math.max(2, Math.ceil(p.text.length / 44))
    return { k: "p", w: Array.from({ length: n }, (_, i) => (i === n - 1 ? w(40, 66) : w(88, 100))) }
  }
  if (p.type === "facts") return { k: "facts", w: p.items.map(() => w(18, 28)), v: p.items.map(() => w(42, 64)) }
  if (p.type === "list") return { k: "list", w: p.items.map(() => w(44, 82)) }
  return { k: "check", w: p.items.map(() => w(38, 72)) }
}

/** the artifact's parts in their order; a painted facts part, a painted section (its heading and what follows it) and painted checklist
 *  lines become `add` boxes in the matter's colour */
// the scenes keep their words with non-breaking spaces: compare the words, not the spaces
const same = (a: string | undefined, list?: string[]) => !!a && !!list?.some((x) => x.replace(/\s+/g, " ") === a.replace(/\s+/g, " "))

function skeleton(parts: Part[], paint: Paint): Sk[] {
  const out: Sk[] = []
  let open: Sk[] | null = null
  for (const p of parts) {
    if (p.type === "heading") open = same(p.text, paint.sections) ? [] : null
    if (open && p.type !== "checklist") {
      if (p.type === "heading") out.push({ k: "add", in: open })
      open.push(bar(p))
      continue
    }
    open = null
    if (p.type === "facts" && same(p.items[0]?.k, paint.facts)) { out.push({ k: "add", in: [bar(p)] }); continue }
    if (p.type === "checklist") {
      // runs of painted and plain lines, in their order
      let run: { text: string }[] = []
      let painted = false
      const flush = () => {
        if (!run.length) return
        const b = bar({ type: "checklist", items: run })
        out.push(painted ? { k: "add", in: [b] } : b)
        run = []
      }
      for (const it of p.items) {
        const pt = same(it.text, paint.checks)
        if (pt !== painted) { flush(); painted = pt }
        run.push(it)
      }
      flush()
      continue
    }
    out.push(bar(p))
  }
  return out
}

type ArtifactStep = { artifact?: { title: string; parts: Part[] } }
type W = Words["artifacts"]
export type Matter = Omit<W["matters"][number], "paint" | "t"> & { c: string; steps: readonly [number, number]; title: string; body: Sk[] }

/** the three matters of the message in a language: their words (words-<lang>.json) and their artifacts' skeletons (scenes-<lang>.json) */
export function mattersOf(words: W, scenesRaw: unknown): Matter[] {
  seed = 7
  const scenes = (scenesRaw as Scenes).scenes as unknown as { t: string; steps: ArtifactStep[] }[]
  return words.matters.map(({ paint, t, ...m }, i) => {
    const art = scenes.find((s) => s.t === t)?.steps.find((st) => st.artifact)?.artifact
    if (!art) throw new Error(`artifacts: no artifact at ${t}`)
    return { ...m, c: COLORS[i], steps: STEPS[i], title: art.title, body: skeleton(art.parts, paint as Paint) }
  })
}
