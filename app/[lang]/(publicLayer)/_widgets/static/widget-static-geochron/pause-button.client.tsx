"use client"
// @local — the one pause of the landing's screens two and three (J, K): stands right of a remote, outside its pill; its word is the
// aria-label and a shadcn Tooltip, never title=.
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import s from "./pause-button.module.css"

type Props = { paused: boolean; onToggle: () => void; pause: string; play: string; className?: string; "data-block"?: string }

export function PauseButton({ paused, onToggle, pause, play, className, ...rest }: Props) {
  const word = paused ? play : pause
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button {...rest} type="button" variant="bare" size="bare" className={cn(s.btn, className)} aria-pressed={paused} aria-label={word} onClick={onToggle}>
            {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
          </Button>
        </TooltipTrigger>
        <TooltipContent data-block="gq001" side="bottom">{word}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
