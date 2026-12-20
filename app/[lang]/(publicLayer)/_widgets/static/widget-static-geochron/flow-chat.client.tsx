"use client"
// @local — the chats of B7's drawer (core step 988; stills dv-tabs-sent, dv-edge-ask, road-4): Telegram's look. The event's tab is the
// MATTER's own chat, read and continued in place; the edge's tab is Geochron's own chat of that road. The landing answers from a script:
// in the product a model turns the phrase into strict data once and the code does the rest (SPEC §2.3 p.2).
import { useEffect, useRef, useState } from "react"
import { FileText, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { UI } from "./flow-words"
import s from "./flow.module.css"

export type Reply = { a: string; chip?: string; art?: boolean; act?: () => void }
export type ChatScript = {
  title: string; sub: string; first: string[][]; who: string; ph: string; busy: string; tm: string
  /** a phrase the visitor can send with one tap (his example) */
  hint?: string
  /** quick answers under Geochron's question: [the words, "focus" — only puts the cursor in the field] */
  kb?: [string, string?][]
  reply: (t: string) => Reply
}

export function Chat({ script, onAct }: { script: ChatScript; onAct?: (r: Reply) => void }) {
  const [msgs, setMsgs] = useState<string[][]>(script.first), [busy, setBusy] = useState(false), [text, setText] = useState(""), [kb, setKb] = useState(true)
  const feed = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (feed.current) feed.current.scrollTop = feed.current.scrollHeight }, [msgs, busy])
  const send = (raw = text) => {
    const t = raw.trim()
    if (!t || busy) return
    const r = script.reply(t)
    setMsgs((x) => [...x, ["out", t, script.tm]]); setText(""); setKb(false); setBusy(true)
    setTimeout(() => { setBusy(false); setMsgs((x) => [...x, ["in", r.a, script.tm], ...(r.chip ? [["chip", r.chip]] : [])]); r.act?.(); onAct?.(r) }, 900)
  }
  return (
    <div data-block="gf501" className={s.chat} data-chat>
      <div data-block="gf502" className={s.ch}><b>{script.title}</b><span>{script.sub}</span></div>
      <div data-block="gf503" ref={feed} className={s.feed} aria-live="polite">
        {msgs.map((m, i) => (m[0] === "day" ? <span key={i} className={s.day}>{m[1]}</span>
          : m[0] === "chip" ? <span key={i} className={s.chip} data-chat-chip><FileText size={13} aria-hidden />{m[1]}</span>
            : <p data-block="gf504" key={i} className={cn(s.m, m[0] === "in" ? s.mIn : s.mOut)}>{m[0] === "in" && <span className={s.who}>{script.who}</span>}{m[1]}<span className={s.tm}>{m[2]}</span></p>))}
        {busy && <span className={s.pillBusy}>✨ {script.busy} …</span>}
        {kb && (script.kb?.length || script.hint) && (
          <div data-block="gf505" className={s.kb}>
            {script.kb?.map(([w, how]) => (
              <Button key={w} variant="bare" size="bare" className={s.kbB} onClick={() => (how === "focus" ? (setKb(false), input.current?.focus()) : send(w))}>{w}</Button>
            ))}
            {script.hint && <Button variant="bare" size="bare" className={cn(s.kbB, "col-span-2")} onClick={() => send(script.hint)}>«{script.hint}»</Button>}
          </div>
        )}
      </div>
      <form data-block="gf506" className={s.in} onSubmit={(e) => { e.preventDefault(); send() }}>
        <Input ref={input} className={s.inF} value={text} onChange={(e) => setText(e.target.value)} placeholder={script.ph} aria-label={UI.msg} data-chat-input />
        <Button type="submit" variant="bare" size="bare" className={s.send} disabled={!text.trim() || busy} aria-label={UI.send}><Send size={15} /></Button>
      </form>
    </div>
  )
}
