// @local — the landing's one drawn iPhone (fractera-projects' `Phone`, e108a75, 1:1): ghost plate, tilted group, metal edge, bezel, glass,
// island, glare. Round 7 («Сегодня · План и Дела») and Round 8 (the artifacts) stand on this one component — never a second copy. The caller
// gives the stage its size and its tilt (--ry, --rz) and may shrink the phone through --pw, --pr, --br, --bp, --gr, --ih, --it, --edge.
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import s from "./real-phone.module.css"

type Props = {
  /** the ghost plate's side: left of a phone turned right («l»), right of a phone turned left («r») */
  side: "l" | "r"
  /** the glass background behind the screen (the screen's top colour) */
  glass: string
  /** classes of the stage (its size, its tilt) and of the phone (its light) */
  className?: string
  phoneClass?: string
  /** what stands over the glass but inside the phone's tilt (a message lifted out of the screen) */
  over?: ReactNode
  children: ReactNode
  "data-art"?: string
}

export function RealPhone({ side, glass, className, phoneClass, over, children, ...rest }: Props) {
  return (
    <div data-block="gt101" {...rest} className={cn(s.stage, side === "l" ? s.l : s.r, className)}>
      <div data-block="gt102" aria-hidden className={s.plate} />
      <div data-block="gt103" className={s.group}>
        <div data-block="gt104" className={cn(s.phone, phoneClass)}>
          <div data-block="gt105" className={s.bezel}>
            <div data-block="gt106" className={s.screenGlass} style={{ background: glass }}>
              <span aria-hidden className={s.island} />
              {children}
              <span aria-hidden className={s.glare} />
            </div>
          </div>
          {over}
        </div>
      </div>
    </div>
  )
}
