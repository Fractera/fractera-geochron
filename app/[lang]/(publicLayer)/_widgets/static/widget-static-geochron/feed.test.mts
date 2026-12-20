// The feed's history and the artifact's Markdown (round 3). Run: node "app/[lang]/(publicLayer)/_widgets/static/widget-static-geochron/feed.test.mts"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { checksOf, history, markdownOf, mdText, put, stepEnd, tail, type Msg, type Scenes, type Slide } from "./feed.ts"

const here = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(here, "scenes-ru.json"), "utf8")) as Scenes
const day = JSON.parse(readFileSync(join(here, "day-ru.json"), "utf8")) as { phone: { cap: string; q: string; keys: string[] }[]; events: { t: string }[] }
const slide: Slide = { morning: { cap: day.phone[0].cap, text: day.phone[0].q, keys: day.phone[0].keys }, reminderCap: day.phone[1].cap }
const S = data.scenes

let failed = 0
const check = (name: string, ok: boolean, extra = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`); if (!ok) failed++ }
const cards = (f: Msg[], matter: string) => f.filter((m) => m.kind === "card" && m.card.matter === matter)
const ALBION = "Дом›Покупка дома›Albion Road"
const at = (t: string) => S.findIndex((s) => s.t === t)

check("25 scenes, one per event, the same times", S.length === 25 && S.every((s, i) => s.t === day.events[i].t))
check("the history before the first scene is the morning card alone", JSON.stringify(history(S, 0, slide).map((m) => m.kind)) === '["morning"]')

// one matter = one card: the 13:50 scene brings Albion Road twice (its card at 13:20, the session at 14:27) — after it the feed holds it once
const after1350 = history(S, at("13:50") + 1, slide)
check("after 14:27 Albion Road stands once in the feed", cards(after1350, ALBION).length === 1, `${cards(after1350, ALBION).length}`)
check("…and it is the newest one, the card of the 14:27 session", cards(after1350, ALBION)[0]?.id === `s${at("13:50")}.4.card`, cards(after1350, ALBION)[0]?.id)
const whole = history(S, S.length, slide)
check("the whole day: every matter at most once", new Set(whole.filter((m) => m.kind === "card").map((m) => m.kind === "card" ? m.card.matter : "")).size === whole.filter((m) => m.kind === "card").length)
check("the whole day: Albion Road once, the 22:00 card", cards(whole, ALBION).length === 1 && cards(whole, ALBION)[0].at === "22:00")
check("reminders and the lines of the sessions all stay", whole.filter((m) => m.kind === "reminder").length === 26 && whole.filter((m) => m.kind === "out" || m.kind === "in").length === S.reduce((n, s) => n + s.steps.reduce((k, st) => k + (st.kind === "session" ? st.lines.length : 0), 0), 0))
check("a history is a prefix of the next one but for removed cards", history(S, 5, slide).every((m) => history(S, 6, slide).some((x) => x.id === m.id) || m.kind === "card"))
{
  const c = (id: string, matter: string): Msg => ({ id, kind: "card", at: "09:00", card: { emoji: "❤️", section: "life", path: ["a", "b", "c"], matter, created: "01.12.26", steps: 1, quote: "q" }, art: false })
  const f = put(put(put([c("a", "X"), { id: "b", kind: "out", at: "09:00", text: "x" }], c("c", "Y")), c("d", "X")), { id: "e", kind: "in", at: "09:00", text: "y" })
  check("put removes the older card of the same matter only", f.map((m) => m.id).join() === "b,c,d,e", f.map((m) => m.id).join())
}
check("only the last 30 messages stand in the DOM", tail(whole).length === 30 && tail(whole)[29] === whole[whole.length - 1])

// the artifact as Markdown
const a1350 = S[at("13:50")].steps.find((s) => s.kind === "card" && s.artifact)
const art = a1350 && a1350.kind === "card" ? a1350.artifact! : null
const md = art ? markdownOf(art, (b) => `/geochron/${b.src}`) : ""
check("13:50: the map comes first as a picture of this site with its caption", /^!\[студия → Lincoln's Inn Fields[^\]]*\]\(\/geochron\/maps\/1350\.jpg\)/.test(md), md.slice(0, 80))
check("a checklist starts empty and ticks one ☑ at a time; a ☐ stays empty", art !== null && (markdownOf(art, (b) => b.src, 0).match(/- \[x\]/g) ?? []).length === 0 && (markdownOf(art, (b) => b.src, 2).match(/- \[x\]/g) ?? []).length === 2 && (md.match(/- \[x\]/g) ?? []).length === checksOf(art))
check("every scene with an artifact ticks at least one ☑", S.every((s) => s.steps.every((st) => st.kind !== "card" || !st.artifact || checksOf(st.artifact) >= 1)))
check("a text never turns into Markdown it did not mean", mdText("1. a *b* [c] # d | e_f") === "1\\. a \\*b\\* \\[c\\] \\# d \\| e\\_f" && mdText("- x") === "\\- x")
check("no-break spaces are kept", md.includes(" "))

console.log(failed ? `${failed} FAILED` : "all passed")
process.exit(failed ? 1 : 0)
