// @local — Round 7: the section «Сегодня · План и Дела» right after screen one. The two phones are fractera-projects' own (e108a75,
// widget-static-fractera-projects: `Phone` of index.tsx and its CSS, 1:1 — now the shared real-phone.tsx); their callouts are its callout changed by the architect's 2566
// (an angled rise, a turn, the shelf, the words wiped in left to right). The page is finished without JavaScript; `TodayMotion` adds the
// desktop play over it: the phones arrive, «План» lights up, then «Дела», then both stay normal; the pointer turns them.
import Link from "next/link"
import { ArrowDown } from "lucide-react"
import { StaticImage } from "@/components/media/static-image.server"
import { buttonVariants } from "@/components/ui/button"
import { H2, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import type { Words } from "./lang-data"
import { TodayMotion } from "./today-motion.client"
import { RealPhone } from "./real-phone"
import s from "./today.module.css"

/** The callout of his 2566: a gold dot on the bezel → a line rising at an angle → the turn → the shelf → the words wiped in left to right. */
function Callout({ side, words, n }: { side: "l" | "r"; words: readonly [string, string]; n: 1 | 2 }) {
  const l = side === "l"
  const w = l ? 216 : 184
  return (
    <div data-block="gt110" aria-hidden className={cn(s.call, l ? s.cl : s.cr, n === 1 ? s.c1 : s.c2)} data-callout={n}>
      <svg viewBox={`0 0 ${w} 116`} preserveAspectRatio="none" className={s.callSvg}>
        <polyline className={s.up} points={l ? "216,116 149,0" : "0,116 67,0"} pathLength={1} vectorEffect="non-scaling-stroke" />
        <polyline className={s.shelf} points={l ? "149,0 0,0" : "67,0 184,0"} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <i className={s.dot} />
      <p data-block="gt111" className={s.txt}><b>{words[0]}</b><small>{words[1]}</small></p>
    </div>
  )
}

export function Today({ words }: { words: Words }) {
  const T = words.today
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  return (
    <section data-block="gt100" id="today" className={s.root} data-today aria-label={T.kicker}>
      <TodayMotion />
      <div data-block="gt120" className={s.inner}>
        <div data-block="gt121" className={s.duoBox}>
          <div data-block="gt122" className={s.duo}>
            <RealPhone side="l" glass="#efeff4" className={cn(s.stage, s.stageL)} phoneClass={s.pl}>
              <StaticImage src={T.planSrc} alt={T.altPlan} sizes="(max-width: 1088px) 232px, 304px" className={s.shot} />
            </RealPhone>
            <RealPhone side="r" glass="#2b1660" className={cn(s.stage, s.stageR)} phoneClass={s.pr}>
              <StaticImage src={T.deedsSrc} alt={T.altDeeds} sizes="(max-width: 1088px) 232px, 304px" className={s.shot} />
            </RealPhone>
            <Callout side="l" words={T.plan as [string, string]} n={1} />
            <Callout side="r" words={T.deeds as [string, string]} n={2} />
          </div>
          <p data-block="gt123" className={s.duoCap}>{T.caption}</p>
        </div>
        <div data-block="gt130" className={s.copy}>
          <p data-block="gt131" className={s.kick}><span aria-hidden>🗓️</span>{T.kicker}</p>
          <H2 data-block="gt132" className={s.h2}>{T.title}</H2>
          <P data-block="gt133" className={s.lead}>{T.lead1}</P>
          <P data-block="gt134" className={s.lead}>{T.lead2[0]}<b>{T.lead2[1]}</b>{T.lead2[2]}</P>
          <div data-block="gt135" className={s.btns}>
            <Link data-block="gt136" href="#day" className={cn(btn, s.btn, s.btnP)}>{T.toPlan}<ArrowDown aria-hidden /></Link>
            <Link data-block="gt137" href="#deeds" className={cn(btn, s.btn)}>{T.toDeeds}<ArrowDown aria-hidden /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}
