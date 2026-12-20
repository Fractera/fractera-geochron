// @local — the landing's last two sections (step 988-fin): «Геохрон и Личный Штаб», built like the compare section of projects.fractera.ai,
// and the questions closing the page. Static, no JavaScript; words in compare-<lang>.json; the typography primitives of the element.
import { Equal, Minus, Plus, Scale } from "lucide-react"
import { H2, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import type { CompareWords } from "./compare-data"
import s from "./compare.module.css"

export const MAIN_REPO = "https://github.com/Fractera/web4-node-starter-kit"

export function Compare({ c }: { c: CompareWords["compare"] }) {
  return (
    <section data-block="gv100" id="compare" className={s.sec} aria-labelledby="compare-heading">
      <div data-block="gv110" className={s.head}>
        <div data-block="gv111" className={s.copy}>
          <p data-block="gv112" className={s.kick}><span data-block="gv113" aria-hidden className={s.tile}><Scale /></span>{c.kicker}</p>
          <H2 data-block="gv114" id="compare-heading" className={s.h2}>{c.title}</H2>
        </div>
        <div data-block="gv115" className={s.text}>
          {c.text.map((p) => <P data-block="gv116" key={p} className={s.lead}>{p}</P>)}
        </div>
      </div>
      <div data-block="gv120" className={s.fan}>
        {([["hq", c.hq], ["both", c.both], ["geo", c.geo]] as const).map(([k, col]) => (
          <div data-block="gv121" key={k} className={cn(s.card, s[`card_${k}`])}>
            <p data-block="gv122" className={s.tag}>{col.tag}</p>
            <p data-block="gv123" className={s.name}>{col.name}</p>
            <ul data-block="gv124" className={s.list}>
              {col.items.map(([sign, point, line]) => {
                const Mark = sign === "+" ? Plus : sign === "-" ? Minus : Equal
                return (
                  <li data-block="gv125" key={point} className={s.row}>
                    <span data-block="gv126" role="img" aria-label={sign === "-" ? "−" : sign} className={s.mark} data-sign={sign}><Mark aria-hidden /></span>
                    <span data-block="gv127" className={s.point}><b data-block="gv128">{point}</b><span data-block="gv129">{line}</span></span>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <p data-block="gv130" className={s.source}>{c.source}</p>
    </section>
  )
}

export function Faq({ f }: { f: CompareWords["faq"] }) {
  return (
    <section data-block="gq100" id="faq" className={s.faqSec} aria-labelledby="faq-heading">
      <div data-block="gq110" className={s.faq}>
        <H2 data-block="gq111" id="faq-heading" className={s.h2}>{f.title}</H2>
        <dl data-block="gq112" className={s.qs}>
          {f.items.map((it) => (
            <div data-block="gq113" key={it.q} className={s.q}>
              <dt data-block="gq114" className={s.qT}>{it.q}</dt>
              <dd data-block="gq115" className={s.qA}>
                {it.a.length === 3
                  ? <>{it.a[0]}<a data-block="gq116" href={MAIN_REPO} rel="noopener" className={s.qLink}>{it.a[1]}</a>{it.a[2]}</>
                  : it.a[0]}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
