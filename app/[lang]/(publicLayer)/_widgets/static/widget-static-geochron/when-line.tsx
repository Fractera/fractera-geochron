// @local — the line «<lead> HH:MM · четверг, 17 декабря │ 📍 <address>» (round 5 D), one markup for screen two (the clock emoji) and screen
// three (Claire's avatar, H): the time and the address's last part never cut, its first part shrinks with «…»; ≤ 600 px the date and the
// address's first part step aside — one short part, whole (the core, 16:50: «Highb… Highbury New Park» was cut in the middle).
import type { ReactNode } from "react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { DayEvent } from "./day"
import { useGeo } from "./geo.client"
import s from "./day-engine.module.css"

/** Where Claire IS at the event (a call names where she stands, not the place it is about), split so its last part is never cut. */
export function addrOf(ev: DayEvent) {
  const addr = (ev.where?.addr ?? ev.place.addr ?? "").trim()
  const cut = addr.lastIndexOf(",")
  return { addr, head: cut > 0 ? addr.slice(0, cut + 1) : "", tail: cut > 0 ? addr.slice(cut + 1).trim() : addr }
}

/** Claire's round photo, as by screen two's remote. */
export function ClaireAvatar() {
  const { DAY } = useGeo()
  return <span role="img" aria-label={DAY.ui.personName} className={s.whenAva} />
}

export function WhenLine({ ev, lead, className }: { ev: DayEvent; lead: ReactNode; className?: string }) {
  const { addr, head, tail } = addrOf(ev)
  const { DAY } = useGeo()
  return (
    <div data-block="gx062" className={cn(s.kicker, s.when, className)}>
      {lead}<span data-block="gx068" className={s.whenTime}>{ev.t}<span data-block="gx06a" className={s.whenDate}> · {DAY.ui.dateLabel}</span></span>
      {addr && <>
        <Separator data-block="gx069" orientation="vertical" className={s.whenSep} />
        <span data-block="gx07a" className={s.addr}>
          <span aria-hidden className={s.addrPin}>📍</span>
          <span data-block="gx07b" className={s.addrHead}>{head}</span>
          <span data-block="gx07c" className={s.addrTail}>{tail}</span>
        </span>
      </>}
    </div>
  )
}
