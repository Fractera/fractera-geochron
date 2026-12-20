// @local — core step 988, part two of the landing «Как это работает» (SPEC.md «Part 2»; the approved stills part2-shots/): B1 the bridge,
// B2 what can be done at once (Wickens), B3 groups, B4 the road, BS «Точность», B7 the live day diagram (flow-*.tsx), B8 the limits, the
// finale. Every word lives in how-<lang>.json; the page is whole without JavaScript, the islands play over it.
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowDown, Github } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H2, H3, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { REPO, WHY } from "./words"
import type { How } from "./how-data"
import { Pairs } from "./how-pairs.client"
import { InView } from "./how-inview.client"
import { Sources } from "./how-sources.client"
import { FlowIsland } from "./flow-island.client"
import { Secretary } from "./secretary"
import s from "./how.module.css"

type Copy = { kick: string; h2: string; h3a: string; pa: string; h3b: string; pb: string; ex: string }

/** the copy of every block: the kicker, the heading, two subheadings with their paragraphs, the lined «Например,» card */
function Copy({ k, emoji, label, wide }: { k: Copy; emoji: string; label: string; wide?: boolean }) {
  return (
    <div data-block="gh020" className={cn(s.copy, wide && s.copyWide)}>
      <p data-block="gh021" className={s.kick}><span aria-hidden>{emoji}</span>{k.kick}</p>
      <H2 data-block="gh022" className={s.h2}>{k.h2}</H2>
      <H3 data-block="gh023" className={s.h3}>{k.h3a}</H3>
      <P data-block="gh024" className={s.lead}>{k.pa}</P>
      <H3 data-block="gh025" className={s.h3}>{k.h3b}</H3>
      <P data-block="gh026" className={s.lead}>{k.pb}</P>
      <div data-block="gh027" className={s.recipe}>
        <p data-block="gh028" className={s.recipeLabel}>{label}</p>
        <p data-block="gh029" className={s.recipeText}>{k.ex}</p>
      </div>
    </div>
  )
}

const min = (x: string) => { const [h, m] = x.split(":").map(Number); return h * 60 + m }

function Groups({ H }: { H: How }) {
  return (
    <div data-block="gh340" className={s.wkBox}>
      <div data-block="gh341" className={s.wk}>
        <div data-block="gh342" className={s.wkTop}><span>{H.B3.panel.top}</span><span>{H.B3.panel.day}</span></div>
        <InView className={s.gpGrid}>
          {H.GROUPS.map((g, gi) => {
            const [a, b] = g.win.map(min), L = b - a
            return (
              <div data-block="gh343" key={g.kind} className={s.gpFrame} style={{ "--gi": gi } as React.CSSProperties}>
                <div data-block="gh344" className={s.gpKind}>{g.kind}</div>
                <div data-block="gh345" className={s.gpWhere}>{g.where}<span>{g.win[0]}–{g.win[1]}</span></div>
                {g.rows.map((r, ri) => ("leg" in r && r.leg ? (
                  <div data-block="gh346" key={ri} className={s.gpLeg}>{r.leg}</div>
                ) : (
                  <div data-block="gh347" key={ri} className={s.gpRow}>
                    <div data-block="gh348" className={cn(s.gpCard, r.auto && s.gpAuto)}>
                      <span className={s.gpTm}>{r.t}</span>{r.h}{r.p ? ` · ${r.p}` : ""}{r.auto && <span className={s.gpTag}>{H.B3.panel.without}</span>}
                    </div>
                    {r.s && r.e && (
                      <div data-block="gh349" className={s.gpTrack}>
                        <i className={cn(s.gpSpan, r.auto && s.gpSpanAuto)} style={{ left: `${((min(r.s) - a) / L) * 100}%`, width: `${((min(r.e) - min(r.s)) / L) * 100}%`, "--ri": ri } as React.CSSProperties} />
                      </div>
                    )}
                  </div>
                )))}
                {!g.route && <div data-block="gh34a" className={s.gpAxis}><span>{g.win[0]}</span><span>{g.win[1]}</span></div>}
                <div data-block="gh34b" className={s.gpFoot}>→ {g.foot}</div>
              </div>
            )
          })}
        </InView>
      </div>
    </div>
  )
}

function Road({ H }: { H: How }) {
  const R = H.B4.panel
  return (
    <div data-block="gh440" className={s.wkBox}>
      <div data-block="gh441" className={s.wk}>
        <div data-block="gh442" className={s.wkTop}><span>{R.top}</span><span>{R.when}</span></div>
        <div data-block="gh443" className={s.rdLeg}>
          <div data-block="gh444" className={s.rdTm}>{R.tm}</div>
          <div data-block="gh445" className={s.rdH}>{R.h}</div>
          <div data-block="gh446" className={s.rdL}>{R.l}</div>
          <div data-block="gh447" className={s.rdBar}><i className={s.rdDrive} /><i className={s.rdGap} /></div>
          <div data-block="gh448" className={s.rdLab}><span>{R.drive}</span><span>{R.spare}</span></div>
        </div>
        <div data-block="gh449" className={s.rdWarn}>
          <span className={s.rdBang} aria-hidden>!</span><span className={s.rdWt}>{R.warnT}</span><span className={s.rdWd}>{R.warnD}</span>
        </div>
        <p data-block="gh44a" className={s.rdH4}>{R.srcH}</p>
        <ul data-block="gh44b" className={s.rdTiers}>
          {H.B4.tiers.map(([n, d, st, on]) => (
            <li data-block="gh44c" key={n} className={cn(s.rdTier, on && s.rdTierOn)}>
              <span className={s.rdTn}>{n}</span><span className={cn(s.rdSt, on && s.rdStOk)}>{st}</span><span className={s.rdTd}>{d}</span>
            </li>
          ))}
        </ul>
        <p data-block="gh44d" className={s.rdH4}>{R.placesH}</p>
        <ul data-block="gh44e" className={s.rdPlaces}>{H.B4.places.map((x) => <li data-block="gh44f" key={x} className={s.rdPl}>{x}</li>)}</ul>
        <p data-block="gh44g" className={s.rdCache}>{R.cache}</p>
      </div>
    </div>
  )
}

function Limits({ H }: { H: How }) {
  const L = H.B8.panel
  let n = 0
  return (
    <div data-block="gh840" className={s.wkBox}>
      <div data-block="gh841" className={s.wk}>
        <div data-block="gh842" className={s.wkTop}><span>{L.top}</span><span className={s.hbSrc}>{L.page}</span></div>
        <p data-block="gh843" className={s.hbH4}>{L.scaleH}</p>
        <div data-block="gh844" className={s.hbScale} aria-hidden>
          {Array.from({ length: 9 }, (_, i) => <span key={i} className={cn(s.hbC, i <= 3 ? s.hbG : i <= 5 ? s.hbO : s.hbR)}>{i}</span>)}
          <i className={s.hbCut} style={{ "--at": 4 } as React.CSSProperties} /><i className={s.hbCut} style={{ "--at": 6 } as React.CSSProperties} />
        </div>
        <div data-block="gh845" className={s.hbZones}>{L.zones.map((z, i) => <span key={z} style={{ flex: [4, 2, 3][i] }}>{z}</span>)}</div>
        <p data-block="gh846" className={s.hbNote}><i className={s.hbDash} aria-hidden /><span>{L.note}</span></p>
        <ol data-block="gh847" className={s.hbSheet}>
          {H.SRC.map((e) => ("h" in e && e.h ? (
            <li data-block="gh848" key={e.h} className={s.hbSh}>{e.h}</li>
          ) : (
            <li data-block="gh849" key={e.a} className={s.hbE}>
              <span className={s.hbN}>{++n}.</span>
              <div data-block="gh84a">
                <p data-block="gh84b" className={s.hbA}><b>{e.a}</b> {e.t}</p>
                <p data-block="gh84c" className={s.hbJ}>
                  {e.j}
                  {(e.links ?? []).map(([href, t]) => <span key={href}> · <a href={href} rel="noopener" data-src-link>{t}</a></span>)}
                </p>
                {e.took && <p data-block="gh84d" className={s.hbL}><b>{L.took}</b> {e.took}</p>}
                {e.lim && <p data-block="gh84e" className={cn(s.hbL, s.hbLim)}><b>{e.limL ?? L.lim}</b> {e.lim}</p>}
              </div>
            </li>
          )))}
        </ol>
        <a data-block="gh84f" className={s.hbMore} href={L.moreHref} rel="noopener" data-src-link>{L.more}</a>
      </div>
    </div>
  )
}

export function HowItWorks({ H, beforeFin }: { H: How; beforeFin?: ReactNode }) {
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  const ex = H.example
  return (
    <div data-block="gh000" className={s.part} data-how>
      {/* B1 — the bridge into the technical part, exactly as approved (2692) */}
      <section data-block="gh100" id="how" className={s.sec} aria-label={H.B1.kick}>
        <div data-block="gh110" className={cn(s.inner, s.innerWide)}>
          <div data-block="gh101" className={s.bridge}>
            <div data-block="gh102" className={s.buttons}>
              <Link data-block="gh103" href="#how-model" className={cn(btn, s.btn, s.btnPrimary)}>{H.B1.buttons.primary}<ArrowDown aria-hidden /></Link>
              <a data-block="gh104" href={WHY} className={cn(btn, s.btn, s.btnGhost)}>{H.B1.buttons.why}</a>
              <a data-block="gh105" href={REPO} aria-label={H.B1.buttons.source} className={cn(btn, s.btn, s.btnGhost, s.btnGit)}><Github aria-hidden /></a>
            </div>
            <p data-block="gh106" className={s.note}>{H.B1.note}</p>
          </div>
          <div data-block="gh107" id="how-model" className={s.anchor}>
            <Copy k={H.B1} emoji="⚙️" label={ex} wide />
          </div>
        </div>
      </section>

      {/* B2 — the Wickens pair machine on the page's own clock */}
      <section data-block="gh200" className={s.sec} aria-label={H.B2.kick}>
        <div data-block="gh210" className={s.inner}>
          <Copy k={H.B2} emoji="🧠" label={ex} />
          <div data-block="gh230" className={s.side}>
            <Pairs H={H} />
            <p data-block="gh260" className={s.cap}>{H.B2.cap}</p>
          </div>
        </div>
      </section>

      {/* B3 — stay, route, parallel, series */}
      <section data-block="gh300" className={s.sec} aria-label={H.B3.kick}>
        <div data-block="gh310" className={s.inner}>
          <Copy k={H.B3} emoji="🧩" label={ex} />
          <div data-block="gh330" className={s.side}>
            <Groups H={H} />
            <p data-block="gh360" className={s.cap}>{H.B3.cap}</p>
          </div>
        </div>
      </section>

      {/* B4 — the road and its precision */}
      <section data-block="gh400" className={s.sec} aria-label={H.B4.kick}>
        <div data-block="gh410" className={s.inner}>
          <Copy k={H.B4} emoji="🗺️" label={ex} />
          <div data-block="gh430" className={s.side}>
            <Road H={H} />
            <p data-block="gh460" className={s.cap}>{H.B4.cap}</p>
          </div>
        </div>
      </section>

      {/* BS — «Точность»: the sources with ticks beside ONE trip in a small React Flow, 3 s a state */}
      <section data-block="gh450" className={s.sec} aria-label={H.BS.kick}>
        <div data-block="gh451" className={s.inner}>
          <Copy k={H.BS} emoji="🎚️" label={ex} />
          <div data-block="gh453" className={s.side}>
            <Sources H={H} />
            <p data-block="gh456" className={s.cap}>{H.BS.cap}</p>
          </div>
        </div>
      </section>

      {/* B7 — the live day diagram of Claire's Thursday morning (real React Flow, the canvas frozen: 2891) */}
      <section data-block="gh700" id="flow" className={s.sec} aria-label={H.B7.kick}>
        <div data-block="gh710" className={cn(s.inner, s.innerWide)}>
          <Copy k={H.B7} emoji="🧵" label={ex} wide />
          <div data-block="gh730" className={s.sideWide}>
            <FlowIsland />
            <p data-block="gh760" className={s.cap}>{H.B7.cap}</p>
          </div>
        </div>
      </section>

      {/* B8 — the limits in words, the 0–8 scale with our thresholds dashed, the primary sources */}
      <section data-block="gh800" className={s.sec} aria-label={H.B8.kick}>
        <div data-block="gh810" className={s.inner}>
          <Copy k={H.B8} emoji="📚" label={ex} />
          <div data-block="gh830" className={s.side}>
            <Limits H={H} />
            <p data-block="gh860" className={s.cap}>{H.B8.cap}</p>
          </div>
        </div>
      </section>

      {/* BSec — the secretary (SPEC §2.9): after B8, before the finale */}
      <Secretary H={H} />

      {/* step 988-fin: «Геохрон и Личный Штаб», before the finale */}
      {beforeFin}

      {/* the finale (2900–2905): two short lines and two buttons */}
      <section data-block="gh900" className={cn(s.sec, s.fin)} aria-label={H.FIN.h2}>
        <div data-block="gh910" className={s.finIn}>
          <H2 data-block="gh911" className={cn(s.h2, s.finH)}>{H.FIN.h2}</H2>
          <P data-block="gh912" className={s.finP}>{H.FIN.p}</P>
          <div data-block="gh913" className={cn(s.buttons, s.finBtns)}>
            <a data-block="gh914" href={H.FIN.install[1]} rel="noopener" data-fin-link className={cn(btn, s.btn, s.btnPrimary)}>{H.FIN.install[0]}</a>
            <a data-block="gh915" href={H.FIN.source[1]} rel="noopener" data-fin-link className={cn(btn, s.btn, s.btnGhost)}><Github aria-hidden />{H.FIN.source[0]}</a>
          </div>
        </div>
      </section>
    </div>
  )
}
