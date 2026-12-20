// The phone of screen two plays Claire's day (round 3, the architect). Pure: the shapes of `scenes-ru.json`, the feed of
// the chat «Личный Штаб» before a scene (its history) and an artifact's parts as the Markdown the kit's tool «Артефакт Markdown» draws.
// No imports: the node test runs this file as it is (node feed.test.mts), the island bundles it.

export type Card = { emoji: string; section: string; path: string[]; matter: string; created: string; steps: number; quote: string }
export type Fact = { k: string; v: string }
export type Part =
  | { type: "map"; id: string; src: string; caption: string; ratio?: string }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "facts"; items: Fact[] }
  | { type: "list"; items: string[] }
  | { type: "ordered"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "quote"; text: string }
  | { type: "checklist"; items: { check: boolean; text: string }[] }
// an artifact's document: its title and its parts in order (the key is `parts`: this element keeps «block» for a container's address)
export type Artifact = { title: string; parts: Part[] }
export type Line = { who: "claire" | "agent"; text: string }
export type Step =
  | { kind: "reminder"; at: string; text: string }
  | { kind: "card"; at: string; main?: boolean; card: Card; artifact?: Artifact }
  | { kind: "session"; at: string; place?: string; lines: Line[]; card?: Card }
export type Scene = { t: string; title: string; key: boolean; start: string; steps: Step[]; noCard?: boolean }
export type Scenes = { day: string; version: number; scenes: Scene[] }

/** A message of the feed. `id` is stable: the same message has the same id in a history and in a scene that plays. */
export type Msg =
  | { id: string; kind: "morning"; at: string; cap: string; text: string; keys: string[] }
  | { id: string; kind: "reminder"; at: string; cap: string; text: string }
  | { id: string; kind: "card"; at: string; card: Card; art: boolean }
  | { id: string; kind: "out"; at: string; text: string }
  | { id: string; kind: "in"; at: string; text: string }

/** The words of the slide the feed is built from (day-ru.json): the morning card at 06:00 and the reminder's caption. */
export type Slide = { morning: { cap: string; text: string; keys: string[] }; reminderCap: string }

export const MORNING_AT = "06:00"
/** Only the last messages stand in the DOM (SPEC: «only the last ~30 messages»). */
export const TAIL = 30

export const morningOf = (s: Slide): Msg => ({ id: "morning", kind: "morning", at: MORNING_AT, ...s.morning })
export const reminderOf = (s: Slide, id: string, at: string, text: string): Msg => ({ id, kind: "reminder", at, cap: s.reminderCap, text })
export const cardOf = (id: string, at: string, card: Card, art: boolean): Msg => ({ id, kind: "card", at, card, art })
export const lineOf = (id: string, at: string, l: Line): Msg => (l.who === "claire" ? { id, kind: "out", at, text: l.text } : { id, kind: "in", at, text: l.text })
export const sessionCardId = (si: number, k: number) => `s${si}.${k}.card`

/** One matter = one card (lib/projects/one-card.mjs): a new card of the same matter removes the older one, wherever it stands. */
export function put(feed: Msg[], m: Msg): Msg[] {
  const kept = m.kind === "card" ? feed.filter((x) => !(x.kind === "card" && x.card.matter === m.card.matter)) : feed
  return [...kept, m]
}

/** The messages one step leaves in the feed when it has played to its end. */
export function stepEnd(s: Slide, si: number, k: number, st: Step): Msg[] {
  if (st.kind === "reminder") return [reminderOf(s, `s${si}.${k}`, st.at, st.text)]
  if (st.kind === "card") return [cardOf(`s${si}.${k}`, st.at, st.card, Boolean(st.artifact))]
  const lines = st.lines.map((l, j) => lineOf(`s${si}.${k}.${j}`, st.at, l))
  return st.card ? [...lines, cardOf(sessionCardId(si, k), st.at, st.card, false)] : lines
}

/** The feed in its end state BEFORE scene `k`: the morning card, then every earlier scene played to its end (k = scenes.length: the whole day). */
export function history(scenes: Scene[], k: number, s: Slide): Msg[] {
  let feed: Msg[] = [morningOf(s)]
  scenes.slice(0, Math.max(0, k)).forEach((sc, si) => sc.steps.forEach((st, j) => { for (const m of stepEnd(s, si, j, st)) feed = put(feed, m) }))
  return feed
}

export const tail = (feed: Msg[], n = TAIL) => (feed.length > n ? feed.slice(feed.length - n) : feed)

// ——— the artifact as Markdown ———

/** A text as Markdown that means only itself: every sign Markdown reads is escaped, a line never starts a list or a heading. */
export function mdText(s: string): string {
  return String(s ?? "")
    .replace(/[\\`*_[\]<>#|~&]/g, (c) => `\\${c}`)
    .replace(/^(\s*)([-+=])(?=\s)/, "$1\\$2")
    .replace(/^(\s*\d+)([.)])(?=\s)/, "$1\\$2")
}

/** How many ☑ of the document's checklists stand ticked when `ticked` of them are (the reading ticks them one by one). */
export const checksOf = (a: Artifact) => a.parts.reduce((n, b) => n + (b.type === "checklist" ? b.items.filter((i) => i.check).length : 0), 0)

/** The artifact's parts as the body of the kit's Markdown artifact. `ticked` — how many ☑ are ticked yet (all by default); a ☐ stays empty.
 *  `src` — where a map picture is served from (this site's own path). */
export function markdownOf(a: Artifact, src: (b: { src: string }) => string, ticked = Infinity): string {
  let left = ticked
  const cell = (s: string) => mdText(s).replace(/\n/g, " ") || " "
  return a.parts.map((b) => {
    switch (b.type) {
      case "map": return `![${mdText(b.caption)}](${src(b)})`
      case "heading": return `## ${mdText(b.text)}`
      case "paragraph": return mdText(b.text)
      case "facts": return b.items.map((f) => `**${mdText(f.k)}:** ${mdText(f.v)}`).join("\\\n")
      case "list": return b.items.map((i) => `- ${mdText(i)}`).join("\n")
      case "ordered": return b.items.map((i, n) => `${n + 1}. ${mdText(i)}`).join("\n")
      case "table": return [`| ${b.head.map(cell).join(" | ")} |`, `| ${b.head.map(() => "---").join(" | ")} |`, ...b.rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n")
      case "quote": return `> ${mdText(b.text)}`
      case "checklist": return b.items.map((i) => `- [${i.check && left-- > 0 ? "x" : " "}] ${mdText(i.text)}`).join("\n")
      default: return ""
    }
  }).filter(Boolean).join("\n\n")
}

/** The words of a document — the reading's measure of how long a look at it takes. */
export const wordsOf = (s: string) => (String(s ?? "").match(/[\p{L}\p{N}]+/gu) ?? []).length
