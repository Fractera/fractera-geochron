// @local — the secretary section «BSec» (core step 988, SPEC.md §2.9; Roma 2947 the storyboard, 2949 «в работу», 2958 «прекрасно»), after
// B8 and before the finale. ONE real phone of part one with the Telegram chat of the bot «Личный Штаб»: Claire plans Barcelona with the
// secretary, the overdue 15:30 reminder comes again at the bottom with a new lateness (the old copy deleted), «Выполнено» held, the replan.
// The analog clock hangs in the slide at the phone's top left. Without JavaScript the moment STILL stands (the second copy, «15 минут
// назад»); secretary-motion.client.tsx plays the one clock over it. Words: how-ru.json → SEC, word for word from secretary.ru.html.
import { H2, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import type { How } from "./how-data"
import { RealPhone } from "./real-phone"
import { STILL, face, hm, lateAt, rel } from "./secretary-clock"
import { SecretaryMotion } from "./secretary-motion.client"
import h from "./how.module.css"
import s from "./secretary.module.css"

type Sec = How["SEC"]

const Sig = () => (
  <svg width="70" height="13" viewBox="0 0 70 13" aria-hidden>
    <g fill="#000"><rect x="0" y="8" width="3" height="5" rx="1" /><rect x="5" y="6" width="3" height="7" rx="1" /><rect x="10" y="3" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="13" rx="1" /></g>
    <path d="M27 4.5a10 10 0 0 1 13 0M29.5 7.3a6 6 0 0 1 8 0M32 10a2 2 0 0 1 3 0" stroke="#000" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <rect x="46" y="1" width="21" height="11" rx="3" fill="none" stroke="#000" strokeOpacity=".4" /><rect x="48" y="3" width="15" height="7" rx="1.5" fill="#000" />
  </svg>
)

/** a message of the talk: Claire's (green, right) or the secretary's (white, left, its own bold first line «🗂 Секретарь») */
function Msg({ S, m, k, on }: { S: Sec; m: string[]; k: string; on: boolean }) {
  const [who, text, tm] = m
  return who === "out" ? (
    <div data-block="gs101" className={cn(s.m, s.outW, on && s.on)} data-sec-m={k}><div data-block="gs102" className={s.outb}>{text}<i className={s.tm}>{tm} ✓✓</i></div></div>
  ) : (
    <div data-block="gs103" className={cn(s.m, s.inW, on && s.on)} data-sec-m={k}><div data-block="gs104" className={s.in}><span className={s.who}>{S.who}</span>{text}<i className={s.tm}>{tm}</i></div></div>
  )
}

/** the reminder: ONE matter, re-sent at the bottom while unpressed; its header keeps the planned 15:30, its live line is Telegram's relative date */
function Rem({ S, n, tm, on, late }: { S: Sec; n: number; tm: string; on: boolean; late: string }) {
  return (
    <div data-block="gs105" className={cn(s.m, s.inW, on && s.on)} data-sec-m={`rem${n}`}>
      <span className={s.hlbg} data-sec={`hl${n}`} />
      <div data-block="gs106" className={s.in}>
        <span className={s.rem}><b>{S.rem.head}</b>{S.rem.body}<span className={s.live} data-sec={`live${n}`}>{S.rem.late} <span className={s.rel} data-sec={`rel${n}`}>{late}</span></span></span>
        <i className={s.tm}>{tm}</i>
      </div>
      <div data-block="gs107" className={s.ikb} data-sec={`okb${n}`}>
        <span className={s.ib} data-sec={`ok${n}`}><i className={s.pbar} data-sec={`pb${n}`} /><span>{S.rem.ok}</span></span>
        {n === 3 && <span className={s.touch} data-sec="touch" />}
      </div>
    </div>
  )
}

export function Secretary({ H }: { H: How }) {
  const S = H.SEC
  const t = STILL, late = lateAt(t), lateTxt = rel(Math.max(1, late * 60), S.units)
  const shown = (k: string) => ({ t0: true, t1: true, t2: true, t3: true, t4: t >= 13.4, t5: t >= 15.4, t6: t >= 21.6, t7: t >= 23.6 } as Record<string, boolean>)[k]
  const talk = (i: number) => <Msg S={S} m={S.talk[i]} k={`t${i}`} on={!!shown(`t${i}`)} />
  return (
    <section data-block="gs100" id="secretary" className={cn(h.sec, s.root)} aria-label={S.kick} data-sec="root">
      <div data-block="gs110" className={s.inner}>
        <div data-block="gs120" className={s.copy}>
          <p data-block="gs121" className={h.kick}><span aria-hidden>🗂</span>{S.kick}</p>
          <H2 data-block="gs122" className={h.h2}>{S.h2}</H2>
          <P data-block="gs123" className={h.lead}>{S.lead}</P>
          <div data-block="gs124" className={h.recipe} data-sec="recipe">
            <p data-block="gs125" className={h.recipeLabel}>{H.example}</p>
            <p data-block="gs126" className={h.recipeText}>{S.ex}</p>
          </div>
        </div>
        <div data-block="gs130" className={s.wrap}>
          <div data-block="gs131" className={s.stage} data-sec="stage" aria-hidden>
            <div data-block="gs132" className={s.clk} data-sec="clk" aria-label={S.clock}>
              <div data-block="gs133" className={s.face}><svg viewBox="0 0 132 132" data-sec="clksvg" dangerouslySetInnerHTML={{ __html: face(late) }} /></div>
              <span className={s.lbl} data-sec="clkl">+{Math.floor(late)} {S.units.min}</span>
            </div>
            <div data-block="gs134" className={s.slot} data-sec="slot">
              <RealPhone side="r" glass="#dcedc0" className={s.tilt}>
                <div data-block="gs140" className={s.scr}>
                  <div data-block="gs141" className={s.sb}><span data-sec="sbt">{hm(15 * 60 + 30 + late)}</span><Sig /></div>
                  <div data-block="gs142" className={s.nav}>
                    <span className={s.back}>{S.chats}</span><span className={s.ttl}><b>{S.hq}</b><i>{S.bot}</i></span><span className={s.ava}>🧭</span>
                  </div>
                  <div data-block="gs143" className={s.msgs} data-sec="msgs">
                    <div data-block="gs144" className={cn(s.m, s.on, s.mid)}><span className={s.chip}>{S.day}</span></div>
                    {talk(0)}{talk(1)}{talk(2)}{talk(3)}
                    <Rem S={S} n={1} tm="15:30" on={false} late={lateTxt} />
                    {talk(4)}{talk(5)}
                    <Rem S={S} n={2} tm="15:45" on late={lateTxt} />
                    {talk(6)}{talk(7)}
                    <Rem S={S} n={3} tm="16:00" on={false} late={lateTxt} />
                    <div data-block="gs145" className={cn(s.m, s.inW)} data-sec-m="think"><span className={s.typing}>{S.think}</span></div>
                    <div data-block="gs146" className={cn(s.m, s.inW)} data-sec-m="ans">
                      <div data-block="gs147" className={s.in}><span className={s.who}>{S.who}</span>{S.ans[0]}<i className={s.tm}>{S.ans[1]}</i></div>
                      <div data-block="gs148" className={s.ikb}><span className={s.tapr} data-sec="tapr" />
                        <span className={s.ib} data-sec="opt1">{S.opts[0]}</span><span className={s.ib}>{S.opts[1]}</span></div>
                    </div>
                    <div data-block="gs149" className={cn(s.m, s.inW)} data-sec-m="think2"><span className={s.typing}>{S.think2}</span></div>
                    <div data-block="gs14a" className={cn(s.m, s.inW)} data-sec-m="done">
                      <div data-block="gs14b" className={s.in}><span className={s.who}>{S.who}</span>{S.done[0]}<i className={s.tm}>{S.done[1]}</i></div>
                      <div data-block="gs14c" className={s.ikb}>{S.sends.map((x) => <span key={x} className={s.ib}>{x}</span>)}</div>
                    </div>
                  </div>
                  <div data-block="gs14d" className={s.low}>
                    <div data-block="gs14e" className={s.bar}>
                      <span className={s.clip}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M21 11.5l-8.8 8.8a5.6 5.6 0 0 1-8-8l8.9-8.8a3.8 3.8 0 0 1 5.4 5.4l-8.9 8.8a1.9 1.9 0 0 1-2.7-2.7l8.2-8.1" /></svg></span>
                      <div data-block="gs14f" className={s.field}>{S.field}</div>
                      <span className={s.send}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20V5M5 11l7-7 7 7" /></svg></span>
                    </div>
                  </div>
                </div>
              </RealPhone>
            </div>
            <svg className={s.ycall} data-sec="ycall"><polyline data-sec="yline" points="" /><circle data-sec="ydot" r="4" cx="-10" cy="-10" /></svg>
            <p data-block="gs135" className={s.ytext} data-sec="ytext" />
          </div>
          <SecretaryMotion callout={S.callout} units={S.units} done={S.rem.done} late={S.rem.late} pause={H.pause} play={H.play} />
        </div>
        <p data-block="gs160" className={cn(h.cap, s.cap)}>{S.cap}</p>
      </div>
    </section>
  )
}
