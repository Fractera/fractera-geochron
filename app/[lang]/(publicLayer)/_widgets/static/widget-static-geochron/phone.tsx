// @local — the screen of the phone of screen two (round 3): the REAL Личный Штаб in Telegram, iOS light — the status bar, the bot's header, the feed, the
// input bar, the keyboard and the Mini App's sheet. Pure drawing, no state: the server draws it still (the morning card), the player draws it live.
// A drawing of Telegram (aria-hidden by its frame), not a messenger of this element. The matter's card is the one the projects element sends (lib/projects/feed-card.mjs there, a copy in this folder).
import { memo, type ReactNode, type Ref } from "react"
import { ArrowBigUp, ArrowUp, BatteryFull, CheckCheck, ChevronLeft, Delete, Ellipsis, Globe, Mic, Paperclip, Signal, Smile, Sticker, Wifi, X } from "lucide-react"
import { feedCardOf, fitPath } from "./feed-card.mjs"
import { keepTogether } from "./typeset.mjs"
import { tail, type Card, type Msg } from "./feed"
import { useGeo } from "./geo.client"
import s from "./phone.module.css"

export type PhoneWords = { name: string; kind: string; day: string; back: string; input: string; typing: string; rows: string[]; num: string; space: string; enter: string }
export type ScreenState = {
  feed: Msg[]; clock: string; typing?: boolean; kbd?: boolean; input?: string | null; glow?: string | null
  sheet?: ReactNode; sheetOpen?: boolean; closing?: boolean; scene?: number; phase?: string
}

// the words of the card are the card's own: its buttons and its second line, read from the function that sends it to Telegram, in the
// page's language
const cardWords = (lang: string) => {
  const probe = feedCardOf({ lang, section: "life", levels: ["·"], created: 0, steps: 0, gist: "·", answer: "", chatHref: "", artifacts: [{ id: "·" }] })
  const [toChat, toArtifacts] = probe.buttons.map((b: { label: string }) => b.label)
  const line2 = /📅 <i>(\S+) \S+ · (\S+) \d+<\/i>/.exec(probe.caption)
  return { toChat, toArtifacts, created: line2?.[1] ?? "", steps: line2?.[2] ?? "" }
}

function Meta({ at, out = false }: { at: string; out?: boolean }) {
  return (
    <>
      <span aria-hidden className={s.pad} />
      <span className={s.meta}>{at}{out && <CheckCheck aria-hidden />}</span>
    </>
  )
}

function CardView({ id, at, card, art, glow }: { id: string; at: string; card: Card; art: boolean; glow: boolean }) {
  const { snippetOf, lang } = useGeo()
  const src = snippetOf(card.matter)
  const { toChat: TO_CHAT, toArtifacts: TO_ARTIFACTS, created: CREATED, steps: STEPS } = cardWords(lang)
  return (
    <div data-block="gp040" data-gc-msg="card" data-id={id} data-matter={card.matter} className={`${s.msg} ${s.card}`}>
      <div data-block="gp041" className={s.bubble}>
        <div data-block="gp042" className={s.capbox}>
          <div data-block="gp043" className={s.capl}>{card.emoji} <b>{keepTogether(fitPath(card.path))}</b></div>
          <div data-block="gp044">📅 <i>{CREATED} {card.created} · {STEPS} {card.steps}</i></div>
          <div data-block="gp045" className={s.quote}>{keepTogether(card.quote)}</div>
        </div>
        <div data-block="gp046" className={s.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a 6 KB snippet of the page's own static folder, drawn inside a drawing of a phone */}
          {src && <img src={src} alt="" width={720} height={378} loading="lazy" decoding="async" />}
          <span className={s.stamp}>{at}</span>
        </div>
      </div>
      <div data-block="gp047" className={s.keys}>
        <span className={s.key}>{TO_CHAT}</span>
        {art && <span className={s.key} data-gc-art data-glow={glow ? "1" : "0"}>{TO_ARTIFACTS}</span>}
      </div>
    </div>
  )
}

export const MsgView = memo(function MsgView({ m, glow = false }: { m: Msg; glow?: boolean }) {
  if (m.kind === "card") return <CardView id={m.id} at={m.at} card={m.card} art={m.art} glow={glow} />
  if (m.kind === "out" || m.kind === "in") {
    return (
      <div data-block="gp030" data-gc-msg={m.kind} data-id={m.id} className={`${s.msg} ${m.kind === "out" ? s.out : ""}`}>
        <div data-block="gp031" className={s.bubble}>{m.text}<Meta at={m.at} out={m.kind === "out"} /></div>
      </div>
    )
  }
  return (
    <div data-block="gp020" data-gc-msg={m.kind} data-id={m.id} className={s.msg}>
      <div data-block="gp021" className={`${s.bubble} ${s.tall}`}>
        <div data-block="gp022" className={s.cap}>{m.cap}</div>
        <div data-block="gp023" className={s.quote}>{keepTogether(m.text)}</div>
        <span className={s.meta}>{m.at}</span>
      </div>
      {m.kind === "morning" && <div data-block="gp024" className={s.keys}>{m.keys.map((k) => <span key={k} className={s.key}>{k}</span>)}</div>}
    </div>
  )
})

function Keyboard({ w }: { w: PhoneWords }) {
  const [r1, r2, r3] = w.rows.map((r) => [...r])
  return (
    <div data-block="gp060" data-gc-kbd className={s.kbd}>
      <div data-block="gp061" className={s.row}>{r1.map((c) => <span key={c} className={s.k}>{c}</span>)}</div>
      <div data-block="gp062" className={s.row}>{r2.map((c) => <span key={c} className={s.k}>{c}</span>)}</div>
      <div data-block="gp063" className={s.row}>
        <span className={`${s.k} ${s.dark} ${s.wideKey}`}><ArrowBigUp aria-hidden /></span>
        {r3.map((c) => <span key={c} className={s.k}>{c}</span>)}
        <span className={`${s.k} ${s.dark} ${s.wideKey}`}><Delete aria-hidden /></span>
      </div>
      <div data-block="gp064" className={s.row}>
        <span className={`${s.k} ${s.dark} ${s.wideKey}`}>{w.num}</span>
        <span className={`${s.k} ${s.dark}`}><Smile aria-hidden /></span>
        <span className={`${s.k} ${s.space}`}>{w.space}</span>
        <span className={`${s.k} ${s.dark} ${s.enter}`}>{w.enter}</span>
      </div>
      <div data-block="gp065" className={s.kfoot}><Globe aria-hidden /><Mic aria-hidden /></div>
    </div>
  )
}

/** The whole screen. `feedRef` — the feed's column, which the player moves (a new message rises from under the input bar). */
export function Screen({ st, w, feedRef, docRef }: { st: ScreenState; w: PhoneWords; feedRef?: Ref<HTMLDivElement>; docRef?: Ref<HTMLDivElement> }) {
  const shown = tail(st.feed)
  return (
    <div
      data-block="gp001" data-gc-phone data-scene={st.scene ?? 0} data-phase={st.phase ?? "still"}
      data-kbd={st.kbd ? "1" : "0"} data-sheet={st.sheetOpen ? "1" : "0"} data-closing={st.closing ? "1" : "0"} className={s.phone}
    >
      <div data-block="gp002" className={s.status}><span>{st.clock}</span><span className={s.icons}><Signal aria-hidden /><Wifi aria-hidden /><BatteryFull aria-hidden /></span></div>
      <div data-block="gp003" className={s.head}>
        <span className={s.back}><ChevronLeft aria-hidden />{w.back}</span>
        <span className={s.title}>
          <b>{w.name}</b>
          {st.typing ? <span className={s.typing}><span className={s.dots}><i /><i /><i /></span>{w.typing}</span> : <span>{w.kind}</span>}
        </span>
        <span className={s.ava}>🧭</span>
      </div>
      <div data-block="gp010" className={s.lift}>
        <div data-block="gp011" ref={feedRef} className={s.feed}>
          {shown[0]?.kind === "morning" && <div data-block="gp012" className={s.day}>{w.day}</div>}
          {shown.map((m) => <MsgView key={m.id} m={m} glow={st.glow === m.id} />)}
        </div>
        <div data-block="gp050" className={s.bar}>
          <Paperclip aria-hidden />
          <div data-block="gp051" data-gc-input className={s.field}>
            {st.input ? st.input : !st.kbd && <span className={s.hint}>{w.input}</span>}
            {st.kbd && <span className={s.caret} />}
            {!st.input && <Sticker aria-hidden />}
          </div>
          {st.input ? <span className={s.send}><ArrowUp aria-hidden /></span> : <Mic aria-hidden />}
        </div>
      </div>
      <Keyboard w={w} />
      <span className={s.home} />
      <div data-block="gp070" className={s.dim} />
      <div data-block="gp071" data-gc-sheet data-open={st.sheetOpen ? "1" : "0"} className={s.sheet}>
        <span className={s.grab} />
        <div data-block="gp072" className={s.sheetHead}>
          <span className={s.round}><X aria-hidden /></span>
          <span className={s.sheetTitle}>{w.name}</span>
          <span className={s.round}><Ellipsis aria-hidden /></span>
        </div>
        <div data-block="gp073" ref={docRef} data-gc-doc className={s.doc}>{st.sheet}</div>
      </div>
    </div>
  )
}

/** The words of the phone, from the one file of screen two's words. */
export const phoneWords = (ui: Record<string, string> & { kbdRows: string[] }): PhoneWords => ({
  name: ui.phoneName, kind: ui.phoneKind, day: ui.phoneDay, back: ui.phoneBack, input: ui.phoneInput, typing: ui.phoneTyping,
  rows: ui.kbdRows, num: ui.kbdNum, space: ui.kbdSpace, enter: ui.kbdEnter,
})
