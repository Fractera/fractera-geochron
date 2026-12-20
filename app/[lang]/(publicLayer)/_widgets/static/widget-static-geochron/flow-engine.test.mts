// The engine of the live day diagram (core step 988), no browser. Run: node "app/[lang]/(publicLayer)/_widgets/static/widget-static-geochron/flow-engine.test.mts"
import { BASE, plan, price, type State } from "./flow-engine.ts"
import { DAY, PRICE } from "./flow-ru.ts"

let fail = 0
const ok = (name: string, v: boolean, got?: unknown) => { console.log(`${v ? "PASS" : "FAIL"} ${name}${v ? "" : ` — got ${JSON.stringify(got)}`}`); if (!v) fail++ }
const legs = (st: State) => Object.fromEntries(plan(DAY, st).stops.filter((x) => x.leg).map((x) => [x.leg!.id, `${x.leg!.src} ${x.leg!.travel} ${x.leg!.margin} ${x.leg!.status}`]))

// SPEC §2.3 p.10: the day opens with «Не успеваете к юристу на 5 минут»; the sources 📐 3 · 📐 14 · ✋ 14 · ⏱ 30 (still road-2)
const p0 = plan(DAY, BASE), l0 = legs(BASE)
ok("four roads by version-1 sources", JSON.stringify(Object.values(l0).map((x) => x.split(" ").slice(0, 2).join(" "))) === JSON.stringify(["line 3", "line 14", "hand 14", "none 30"]), l0)
ok("late to the lawyer by 5 minutes", p0.deficits.length === 1 && p0.deficits[0].code === "LAW" && p0.deficits[0].leg!.margin === -5, l0)
ok("nothing is late against the master", p0.late.length === 0)

// the construction note on tyre → office: ✋ 30 instead of 14, the office leg's margin shrinks by 16
const note: State = { ...BASE, legs: { "TYR>OFC": { m: 30, src: "note", why: "стройка", was: 14 } } }
const l1 = legs(note)
ok("the note turns the edge to ✋ 30", l1["TYR>OFC"].startsWith("note 30"), l1["TYR>OFC"])
ok("its margin shrinks by 16", Number(l1["TYR>OFC"].split(" ")[2]) === Number(l0["TYR>OFC"].split(" ")[2]) - 16, [l0["TYR>OFC"], l1["TYR>OFC"]])

// a duration recomputes the day: the tyre change of 2 h 30 min pushes the stay to 11:55 and the office road goes red
const dur: State = { ...BASE, durs: { tyre: 150 } }
const p2 = plan(DAY, dur)
ok("the tyre stay ends at 11:55", p2.stops.find((x) => x.code === "TYR")!.e === 11 * 60 + 55, p2.stops.find((x) => x.code === "TYR")!.e)
ok("late to the office review", p2.deficits.some((x) => x.code === "OFC"), legs(dur))
const pr = price(DAY, p0, p2, PRICE)
ok("the price names the duration and the new end", pr[0] === "колёса: 55 мин → 2 ч 30 мин" && pr.some((x) => x.startsWith("шиномонтаж до 11:55")), pr)

// a deed without a duration stands 30 minutes and carries nodur (the yellow «!»; the replan is locked by the screen)
const nod = plan(DAY, { ...BASE, durs: { mom: null } })
const mom = nod.deeds.find((d) => d.id === "mom")!
ok("no duration → 30 minutes, nodur", mom.nodur === true && mom.em - mom.sm === 30, [mom.nodur, mom.em - mom.sm])
ok("a 30-minute call starting 10:12 is still before the master at 10:30", nod.late.length === 0)

// a deed moved to another day leaves the canvas; a deed brought «под вашу ответственность» stands beside its host, its road warns
const moved = plan(DAY, { ...BASE, days: { lead: "2026-12-18" } })
ok("a moved deed leaves the day", !moved.deeds.some((d) => d.id === "lead") && moved.away[0] === "lead")
const added = plan(DAY, { ...BASE, adds: { board: { to: "OFC", beside: "review" } } })
ok("board pack stands beside the review, the office road warns", added.deeds.find((d) => d.id === "board")!.sm === 10 * 60 + 45 && added.stops.find((x) => x.code === "OFC")!.leg!.status !== "ok")

// deterministic: the same state, the same day
ok("deterministic", JSON.stringify(plan(DAY, note)) === JSON.stringify(plan(DAY, note)))
console.log(fail ? `===FLOW_ENGINE_FAILED=== ${fail}` : "===FLOW_ENGINE_OK===")
process.exit(fail ? 1 : 0)
