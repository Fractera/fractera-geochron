import { REPO } from "./words"
import { mattersOf } from "./artifacts-data"
import { makeGeo, type Geo } from "./day"
import { langData } from "./lang-data"
import { howOf, type How } from "./how-data"
import { compareOf } from "./compare-data"
import { MAIN_REPO } from "./compare"

// What the phone shows for one event (round 3): its reminders, its cards with the artifact's title, the lines of its sessions.
function phone({ DAY, SCENES }: Geo, i: number): string {
  const u = DAY.ui
  const lines = (SCENES[i]?.steps ?? []).flatMap((st) => {
    if (st.kind === "reminder") return [`- ${st.at} ${DAY.phone[1].cap}: ${st.text}`]
    if (st.kind === "card") return [`- ${st.at} ${st.card.emoji} ${st.card.path.join(" › ")}: ${st.card.quote}${st.artifact ? ` (${u.mdArtifact} «${st.artifact.title}»)` : ""}`]
    return [
      ...st.lines.map((l) => `- ${st.at} ${l.who === "claire" ? u.mdClaire : u.mdAgent}: «${l.text}»`),
      ...(st.card ? [`- ${st.at} ${st.card.emoji} ${st.card.path.join(" › ")}: ${st.card.quote}`] : []),
    ]
  })
  return lines.length ? `\n\n${u.mdPhone}\n\n${lines.join("\n")}` : ""
}

// Part two «Как это работает» (core step 988): every section's copy, the finale and the primary sources of B8, as links.
function how(H: How): string[] {
  const sec = (k: { kick: string; h2: string; h3a: string; pa: string; h3b: string; pb: string; ex: string; cap?: string }) =>
    [`## ${k.h2}`, "", `*${k.kick}*`, "", `### ${k.h3a}`, "", k.pa, "", `### ${k.h3b}`, "", k.pb, "", `> ${H.example} ${k.ex}`, ...(k.cap ? ["", `*${k.cap}*`] : []), ""]
  const src = H.SRC.map((e) => (e.h ? `\n**${e.h}**\n` : `- ${e.a} ${e.t} ${e.j}${(e.links ?? []).map(([href, t]) => ` [${t}](${href})`).join("")}`))
  return [
    H.B1.note, "", ...sec(H.B1), ...sec(H.B2), ...sec(H.B3), ...sec(H.B4), ...sec(H.BS), ...sec(H.B7), ...sec(H.B8), ...src, "",
    `## ${H.FIN.h2}`, "", H.FIN.p, "", `- [${H.FIN.install[0]}](${H.FIN.install[1]})`, `- [${H.FIN.source[0]}](${H.FIN.source[1]})`,
  ]
}

// Step 988-fin: the comparison and the questions, as on projects.fractera.ai's markdown twin.
function compare(lang: string): string[] {
  const { compare: c, faq } = compareOf(lang)
  const list = (col: typeof c.hq) => [`### ${col.name} — ${col.tag}`, "", ...col.items.map(([sign, point, line]) => `- ${sign === "-" ? "−" : sign} **${point}.** ${line}`), ""]
  return [
    `## ${c.title}`, "", `*${c.kicker}*`, "", ...c.text.flatMap((p) => [p, ""]), ...list(c.hq), ...list(c.both), ...list(c.geo), c.source, "",
    `## ${faq.title}`, "", ...faq.items.flatMap((it) => [`### ${it.q}`, "", it.a.length === 3 ? `${it.a[0]}[${it.a[1]}](${MAIN_REPO})${it.a[2]}` : it.a[0], ""]),
  ]
}

// The same page for machines: the words in reading order, no pictures. Screen two is the day of Claire, event by event (an example, invented),
// each with what her phone shows at that time.
export function markdown(lang: string): string {
  const L = langData(lang)
  const G = makeGeo(L.lang, L.day, L.scenes, L.snippets, L.snippetDir)
  const { DAY } = G
  const H = howOf(L.lang)
  const w = L.words.hero
  const TODAY = L.words.today
  const ARTIFACTS = L.words.artifacts
  const MATTERS = mattersOf(ARTIFACTS, L.scenes)
  // screen three: every matter of the day with its steps (round 4)
  const b = DAY.board
  const at = (m: number) => `${m >= 1440 ? b.wd[Math.floor(m / 1440)] + " " : ""}${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
  const board = b.tracks.map((t) => `- **${t.name}** (${t.m.split("›").join(" › ")}): ${t.dots.map((d) => `${at(d[0])} ${d[1]}`).join("; ")}`).join("\n")
  const day = DAY.events.map((e, i) => `### ${e.t} · ${e.h}\n\n${e.p}${phone(G, i)}`).join("\n\n")
  return [
    `# ${w.title}`, "", `*${w.brand} · [${w.pill}](${REPO})*`, "", w.lead1, "", w.lead2, "", `> ${w.exampleLabel} ${w.example}`, "",
    `## ${TODAY.title}`, "", `*${TODAY.kicker}*`, "", TODAY.lead1, "", TODAY.lead2.join(""), "",
    `- **${TODAY.plan[0]}** — ${TODAY.plan[1]}`, `- **${TODAY.deeds[0]}** — ${TODAY.deeds[1]}`, "", `*${TODAY.caption}*`, "",
    `## ${DAY.intro.title}`, "", DAY.intro.text, "", day, "",
    `## ${ARTIFACTS.title}`, "", `*${ARTIFACTS.kicker}*`, "", ARTIFACTS.lead1, "", ARTIFACTS.lead2.join(""), "",
    ...MATTERS.map((m) => `- **${m.name}** (${m.path}): ${m.adds.join("; ")}`), "", `*${ARTIFACTS.caption}*`, "",
    `## ${b.intro.title}`, "", b.intro.text, "", board,
    ...(H ? ["", ...how(H)] : []),
    "", ...compare(L.lang),
  ].join("\n")
}
