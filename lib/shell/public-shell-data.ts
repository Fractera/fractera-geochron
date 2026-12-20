import "server-only"
import type { ShellData, ShellGroup } from "@/components/shell/shell-types"
import { siteShellData } from "./site-shell-data"

// The header and footer of this element's PUBLIC face (step 988-fin; Roma, Telegram 3035, 2026-12-19): «сделать правильный подвал и
// шапку ровно так как сделано на проектах … в шапку добавь новую кнопку … Геохрон … между кнопкой проекты и кнопкой дизайн». The same
// data as projects.fractera.ai (read live 2026-12-19): the Fractera logo, links across the Fractera sites, the four legal pages of
// fractera.ai, theme, width and language switches in the footer. No account: core step 925's reason — a sign-in on a native element's
// public page led into the author's accounts — still holds, so the public face never signs anyone in.

const LOGO = "https://config.fractera.ai/api/media/30cfec1c-3bfb-4148-afba-b5cea79e39e3/file"

const WORDS = {
  ru: { brand: "Геохрон", start: "Старт", home: "Начало", projects: "Проекты", geochron: "Геохрон", design: "Дизайн", privacy: "Конфиденциальность", terms: "Условия", cookies: "Cookies", accessibility: "Доступность" },
  en: { brand: "Geochron", start: "Start", home: "Home", projects: "Projects", geochron: "Geochron", design: "Design", privacy: "Privacy", terms: "Terms", cookies: "Cookies", accessibility: "Accessibility" },
} as const

const link = (slug: string, label: string, href: string, order: number): ShellGroup => ({ slug, label, href, order, childrenAsDropdown: false, roles: "", children: [] })

export function publicShellData(lang: string): ShellData {
  const l = lang === "ru" ? "ru" : "en"
  const w = WORDS[l]
  const base = siteShellData(lang)
  // Geochron is this element: a link relative to its own address, so it holds on the temporary address, a rename and an own domain.
  const sites = (first: ShellGroup) => [first, link("projects", w.projects, `https://projects.fractera.ai/${l}`, 1), link("geochron", w.geochron, `/${lang}`, 2), link("design", w.design, `https://design.fractera.ai/${l}`, 3)]
  const legal = (["privacy", "terms", "cookies", "accessibility"] as const).map((slug, i) => link(slug, w[slug], `https://fractera.ai/${l}/${slug}`, 4 + i))
  return {
    ...base,
    brand: w.brand,
    logo: LOGO,
    home: `https://fractera.ai/${l}`,
    menuOn: true,
    top: sites(link("start", w.start, `https://fractera.ai/${l}`, 0)),
    footer: [...sites(link("home", w.home, `https://fractera.ai/${l}`, 0)), ...legal],
    account: null,
    toggles: { theme: true, width: true, language: true },
    socials: [],
    address: null,
    // the legal links stand without a heading, as on projects.fractera.ai
    words: { ...base.words, footerPages: "" },
  }
}
