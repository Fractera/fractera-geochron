// @local — the landing of Geochron (the architect): screen one = the README hero (first-screen.md), «Сегодня · План и Дела» (today.tsx),
// screen two = the day engine (a client island, always on the page), the artifacts section (artifacts.tsx, Round 8), screen three = the board of Claire's matters right under it. A look of its own over shadcn behaviour. The old live-film hero of the projects element did not move here.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/shantell-sans/wght.css"
import Link from "next/link"
import { ArrowDown, Compass, Github } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H1, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { DayEngine } from "./day-engine.client"
import { Board } from "./board.client"
import { Today } from "./today"
import { Artifacts } from "./artifacts"
import { HeroArt } from "./hero-art.client"
import { REPO, WHY } from "./words"
import { langData } from "./lang-data"
import { GeoProvider } from "./geo.client"
import { HowItWorks } from "./how"
import { howOf } from "./how-data"
import { Compare, Faq, MAIN_REPO } from "./compare"
import { compareOf } from "./compare-data"
import homeEn from "@/app/[lang]/(publicLayer)/_data/en.json"
import homeRu from "@/app/[lang]/(publicLayer)/_data/ru.json"
import s from "./geochron.module.css"

export function Geochron({ lang }: { lang: string }) {
  const L = langData(lang)
  const how = howOf(L.lang)
  const cmp = compareOf(L.lang)
  const meta = L.lang === "ru" ? homeRu : homeEn
  // structured data as on projects.fractera.ai: the page, what it is about, and its questions
  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": "WebPage", name: `${L.lang === "ru" ? "Геохрон" : "Geochron"}: ${meta.title}`, description: meta.description, inLanguage: L.lang,
    about: { "@type": "SoftwareApplication", name: L.lang === "ru" ? "Геохрон" : "Geochron", applicationCategory: "BusinessApplication", operatingSystem: "macOS, Linux", isAccessibleForFree: true, isPartOf: { "@type": "SoftwareApplication", name: "Fractera", sameAs: MAIN_REPO } },
  })
  const faqLd = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: L.lang, mainEntity: cmp.faq.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a.join("") } })) })
  const w = L.words.hero
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  return (
    <GeoProvider lang={L.lang} day={L.day} scenes={L.scenes} snippets={L.snippets} snippetDir={L.snippetDir}>
    <div data-block="gc001" className={`${s.root} dark`} data-landing lang={L.lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqLd }} />
      <section data-block="gc010" id="top" className={s.hero}>
        <div data-block="gc011" data-app-column className={s.inner}>
          <div data-block="gc020" className={s.copy}>
            <p data-block="gc021" className={s.badges}>
              <span data-block="gc022" className={s.badge}><span data-block="gc023" aria-hidden className={s.tile}><Compass /></span>{w.brand}</span>
              <a data-block="gc024" href={REPO} className={s.pill}><Github aria-hidden />{w.pill}</a>
            </p>
            <H1 data-block="gc025" className={s.h1}>{w.title}</H1>
            <P data-block="gc026" className={s.lead1}>{w.lead1}</P>
            <P data-block="gc027" className={s.lead2}>{w.lead2}</P>
            <div data-block="gc028" className={s.buttons}>
              <Link data-block="gc029" href="#day" className={cn(btn, s.btn, s.btnPrimary)}>{w.primary}<ArrowDown aria-hidden /></Link>
              <a data-block="gc032" href={WHY} className={cn(btn, s.btn, s.btnGhost)}>{w.why}</a>
              <a data-block="gc030" href={REPO} aria-label={w.source} className={cn(btn, s.btn, s.btnGhost, s.btnGit)}><Github aria-hidden /></a>
            </div>
            <div data-block="gc031" className={s.recipe}>
              <p data-block="gc033" className={s.recipeLabel}>{w.exampleLabel}</p>
              <p data-block="gc034" className={s.recipeText}>{w.example}</p>
            </div>
          </div>
          <div data-block="gc040" className={s.art}>
            {/* F: the picture arrives with its blur in the HTML; L.4: from 1024 px only — below it is neither shown nor fetched */}
            <HeroArt className={s.artImg} />
          </div>
        </div>
      </section>

      {/* Round 7: «Сегодня · План и Дела» — the two phones of the Mini App, right after screen one */}
      <Today words={L.words} />

      <DayEngine />

      {/* Round 8: where the artifact of every event comes from — one message, three matters, three artifacts */}
      <Artifacts words={L.words} scenes={L.scenes} />

      {/* screen three (round 4 + round 5 A): the board of Claire's matters, right under screen two (the interlude is gone, I) */}
      <Board />

      {/* core step 988: part two «Как это работает»; step 988-fin: the comparison before its finale, the questions close the page */}
      {how ? <HowItWorks H={how} beforeFin={<Compare c={cmp.compare} />} /> : <Compare c={cmp.compare} />}
      <Faq f={cmp.faq} />
    </div>
    </GeoProvider>
  )
}
