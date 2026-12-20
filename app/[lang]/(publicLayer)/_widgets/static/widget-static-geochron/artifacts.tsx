// @local — Round 8: the section «Откуда берутся артефакты для каждого события?» between screen two and screen three (artifacts.ru.html).
// The routing scene of the core's phone-film (one message, a marker, a callout per matter, the matter shown, the pile, home) with BIG
// phones: Round 7's own RealPhone, never a second copy. The page is finished without JavaScript — the still of the marked message with its
// three callouts; `ArtifactsMotion` plays the scene over it while the stage is in view and owns the round pause.
import type { CSSProperties } from "react"
import { H2, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import type { Words } from "./lang-data"
import { mattersOf, type Matter, type Sk } from "./artifacts-data"
import { COLORS, NARROW, WIDE } from "./artifacts-clock"
import { ArtifactsMotion } from "./artifacts-motion.client"
import { RealPhone } from "./real-phone"
import s from "./artifacts.module.css"

type A = Words["artifacts"]

function Status({ A }: { A: A }) {
  return (
    <div data-block="ga201" className={s.sb}>
      <span>{A.clock}</span>
      <svg width="70" height="13" viewBox="0 0 70 13" aria-hidden>
        <g fill="#000"><rect x="0" y="8" width="3" height="5" rx="1" /><rect x="5" y="6" width="3" height="7" rx="1" /><rect x="10" y="3" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="13" rx="1" /></g>
        <path d="M27 4.5a10 10 0 0 1 13 0M29.5 7.3a6 6 0 0 1 8 0M32 10a2 2 0 0 1 3 0" stroke="#000" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <rect x="46" y="1" width="21" height="11" rx="3" fill="none" stroke="#000" strokeOpacity=".4" /><rect x="48" y="3" width="15" height="7" rx="1.5" fill="#000" />
      </svg>
    </div>
  )
}

/** the main chat: Telegram, the bot «Личный Штаб»; Claire types, the keyboard lights its keys, the message is sent */
function MainScreen({ A }: { A: A }) {
  return (
    <div data-block="ga210" className={cn(s.scr, s.tg)}>
      <Status A={A} />
      <div data-block="ga211" className={s.nav}>
        <span className={s.back}>‹ {A.chats}</span>
        <span className={s.ttl}><b>{A.hq}</b><i>{A.bot}</i></span>
        <span className={s.ava}>🧭</span>
      </div>
      <div data-block="ga212" className={s.msgs} data-art="msgs">
        <span className={s.chip}>{A.day}</span>
        {A.earlier.map((m) => (
          <div data-block="ga213" key={m.at} className={m.who === "me" ? s.outb : s.inb}>{m.text}<i className={s.tm}>{m.at}</i></div>
        ))}
      </div>
      <div data-block="ga214" className={s.low} data-art="low">
        <div data-block="ga215" className={s.bar}>
          <span className={s.clip}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M21 11.5l-8.8 8.8a5.6 5.6 0 0 1-8-8l8.9-8.8a3.8 3.8 0 0 1 5.4 5.4l-8.9 8.8a1.9 1.9 0 0 1-2.7-2.7l8.2-8.1" /></svg></span>
          <div data-block="ga216" className={s.field}><span className={s.hint} data-art="hint">{A.hint}</span><span data-art="typed" /><span className={s.caret} data-art="caret" /></div>
          <span className={s.send} data-art="send"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20V5M5 11l7-7 7 7" /></svg></span>
          <span className={s.mic} data-art="mic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><rect x="9" y="2.5" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" /></svg></span>
        </div>
        <div data-block="ga217" className={s.kb} data-art="kb">
          {A.keys.map((r, i) => (
            <div data-block="ga218" key={r} className={s.row}>
              {i === 2 && <i className={s.dk}>⇧</i>}
              {[...r].map((c) => <i key={c} data-k={c}>{c}</i>)}
              {i === 2 && <i className={s.dk}>⌫</i>}
            </div>
          ))}
          <div data-block="ga219" className={s.row}><i className={s.wd} data-k="123">123</i><i className={s.sp} data-k="space">{A.space}</i><i className={s.wd}>{A.enter}</i></div>
        </div>
      </div>
    </div>
  )
}

/** the sent message, over the glass: the marker colours its three parts */
function Bubble({ A }: { A: A }) {
  return (
    <div data-block="ga220" className={s.over}>
      <div data-block="ga221" className={cn(s.scr, s.scrOver)}>
        <div data-block="ga222" className={s.bub} data-art="bub">
          {A.phrase.map((x, i) => (typeof x === "number"
            ? <span key={i} className={s.pt} data-art="pt" style={{ "--c": `color-mix(in srgb, ${COLORS[x]} 62%, transparent)` } as CSSProperties}>{A.parts[x]}</span>
            : <span key={i}>{x}</span>))}
          <i className={s.tm}>{A.sent}</i>
        </div>
      </div>
    </div>
  )
}

function Bars({ b }: { b: Sk }) {
  if (b.k === "map") {
    return (
      <>
        <div data-block="ga240" className={s.skMap}>
          <svg viewBox="0 0 330 168" preserveAspectRatio="none" aria-hidden><path d="M20 140 C 80 120, 90 60, 150 70 S 240 40, 300 30" stroke="#c6ccd5" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="20" cy="140" r="7" fill="#b8bfca" /><circle cx="300" cy="30" r="9" fill="#a9b1bd" /></svg>
        </div>
        <i className={s.skCap} />
      </>
    )
  }
  if (b.k === "add") {
    return (
      <div data-block="ga241" className={s.skAdd} data-art="ins">
        <div data-block="ga242" className={s.skIn}>{b.in.map((x, i) => <Bars key={i} b={x} />)}</div>
      </div>
    )
  }
  if (b.k === "h") return <i className={s.skH} style={{ width: `${b.w}%` }} />
  if (b.k === "p") return <>{b.w.map((x, i) => <i key={i} className={s.skL} style={{ width: `${x}%` }} />)}</>
  if (b.k === "facts") {
    return <>{b.w.map((x, i) => <div data-block="ga243" key={i} className={s.skF}><i className={s.k} style={{ width: `${x}%` }} /><i className={s.v} style={{ width: `${b.v?.[i]}%` }} /></div>)}</>
  }
  const cls = b.k === "list" ? s.skLi : s.skCk
  return <>{b.w.map((x, i) => <div data-block="ga244" key={i} className={cls}><b /><i style={{ width: `${x}%` }} /></div>)}</>
}

/** the matter's chat in the Mini App, the message from the main chat, the AI at work, and the artifact sheet with its skeleton */
function MatterScreen({ A, m, i }: { A: A; m: Matter; i: number }) {
  return (
    <div data-block="ga230" className={cn(s.scr, s.ma)} style={{ "--c": m.c } as CSSProperties}>
      <Status A={A} />
      <div data-block="ga231" className={s.mabar}><span className={s.rd}>✕</span><b>{A.hq}</b><span className={s.rd}>⋯</span></div>
      <div data-block="ga232" className={s.mw}>
        <div data-block="ga233" className={s.crumb}>‹ {m.crumb}</div>
        <div data-block="ga234" className={s.mhead}><span className={s.burger}><i /><i /><i /></span><b className={s.mname}>{m.name}</b></div>
        <div data-block="ga235" className={s.msub}>{m.sub}</div>
        <div data-block="ga236" className={s.tabs}>
          <span>☑︎ {A.stepsTab} <b data-art="stp">{m.steps[0]}</b><i className={s.td} /></span><span className={s.sep} /><span>📄 {A.artsTab} <b>1</b></span>
        </div>
        <div data-block="ga237" className={s.mchat}>
          <span className={s.chip}>{m.chip}</span>
          <div data-block="ga238" className={s.agent}><em>{A.agent}</em>{m.earlier}</div>
          <span className={s.chip}>{A.today}</span>
          <div data-block="ga239" className={s.blk} data-art="blk">
            <div data-block="ga23a" className={s.bh}>{A.from}</div>
            <div data-block="ga23b" className={s.bq}><span className={s.mk} data-art="mk" style={{ "--c": `color-mix(in srgb, ${m.c} 62%, transparent)` } as CSSProperties}>{A.parts[i]}</span></div>
            <div data-block="ga23c" className={s.adds} data-art="adds"><div data-block="ga23d" className={s.addin} data-art="addin">{m.adds.map((a) => <p data-block="ga23e" key={a}>{a}</p>)}</div></div>
          </div>
          <div data-block="ga23f" className={s.ai} data-art="ai"><span>✨ {m.model} · {A.adds}</span><i /><i /><i /></div>
        </div>
      </div>
      <div data-block="ga250" className={s.sheet} data-art="sheet">
        <span className={s.grab} />
        <div data-block="ga251" className={s.shh}><span className={s.rd}>✕</span><b>{A.hq}</b><span className={s.rd}>⋯</span></div>
        <div data-block="ga252" className={s.sht}><b className={s.title}>{m.title}</b><p data-block="ga253">{m.when}<span className={s.fresh} data-art="fresh">{A.fresh}</span></p></div>
        <div data-block="ga254" className={s.vp}><div data-block="ga255" className={s.cont} data-art="cont">{m.body.map((b, k) => <Bars key={k} b={b} />)}</div></div>
      </div>
    </div>
  )
}

/** a still callout for the page without JavaScript (the scene at STILL, measured once per layout) */
function StillCalls({ calls, className }: { calls: number[][]; className: string }) {
  return (
    <svg className={cn(s.calls, className)} aria-hidden>
      {calls.map(([x0, y0, kx, sy], k) => (
        <g key={k} stroke={COLORS[k]}>
          <polyline points={`${x0},${y0} ${kx},${sy}`} />
          <polyline points={`${kx},${sy} ${className === s.stillW ? WIDE.end : NARROW.end},${sy}`} />
          <circle cx={x0} cy={y0} r="4.5" fill={COLORS[k]} stroke="none" />
        </g>
      ))}
    </svg>
  )
}

export function Artifacts({ words, scenes }: { words: Words; scenes: unknown }) {
  const A = words.artifacts
  const MATTERS = mattersOf(A, scenes)
  const still = { "--bub-top": `${A.still.bubTop}px`, "--msgs-bottom": `${A.still.msgsBottom}px` } as CSSProperties
  return (
    <section data-block="ga100" id="artifacts" className={s.root} style={still} data-artifacts aria-label={A.kicker}>
      <div data-block="ga110" className={s.inner}>
        <div data-block="ga120" className={s.copy}>
          <p data-block="ga121" className={s.kick}><span aria-hidden>📄</span>{A.kicker}</p>
          <H2 data-block="ga122" className={s.h2}>{A.title}</H2>
          <P data-block="ga123" className={s.lead}>{A.lead1}</P>
          <P data-block="ga124" className={s.lead}>{A.lead2[0]}<b>{A.lead2[1]}</b>{A.lead2[2]}</P>
        </div>
        <div data-block="ga130" className={s.side}>
          <div data-block="ga131" className={s.box} data-art="box">
            <div data-block="ga132" className={s.stage} data-art="stage" aria-hidden>
              {MATTERS.map((m, i) => (
                <div data-block="ga140" key={m.name} className={cn(s.slot, s.mslot)} data-art="slot">
                  <RealPhone side="r" glass="#d5e9b8" className={s.tiltR}><MatterScreen A={A} m={m} i={i} /></RealPhone>
                </div>
              ))}
              <div data-block="ga141" className={cn(s.slot, s.main)} data-art="main">
                <RealPhone side="l" glass="#dcedc0" className={s.tiltL} over={<Bubble A={A} />}><MainScreen A={A} /></RealPhone>
              </div>
              <svg className={cn(s.calls, s.engine)} data-art="calls">
                {MATTERS.map((m) => (
                  <g key={m.name} stroke={m.c} data-art="call">
                    <polyline className={s.up} pathLength={1} />
                    <polyline className={s.shelf} pathLength={1} />
                    <circle r="4.5" fill={m.c} stroke="none" style={{ filter: `drop-shadow(0 0 5px ${m.c})` }} />
                  </g>
                ))}
              </svg>
              <StillCalls calls={A.still.wide} className={s.stillW} />
              <StillCalls calls={A.still.narrow} className={s.stillN} />
              {MATTERS.map((m, k) => {
                const [, , kw, sw] = A.still.wide[k]
                const [, , kn, sn] = A.still.narrow[k]
                const pos = { color: m.c, "--lxw": `${kw + 6}px`, "--lyw": `${sw - WIDE.lift}px`, "--lxn": `${kn + 6}px`, "--lyn": `${sn - NARROW.lift}px` } as CSSProperties
                return <p data-block="ga150" key={m.name} className={s.lab} data-art="lab" style={pos}><b>{m.name}</b><small>{m.path}</small></p>
              })}
            </div>
            <ArtifactsMotion pause={A.pause} play={A.play} text={A.phrase.map((x) => (typeof x === "number" ? A.parts[x] : x)).join("")} />
          </div>
          <p data-block="ga160" className={s.cap}>{A.caption}</p>
        </div>
      </div>
    </section>
  )
}
