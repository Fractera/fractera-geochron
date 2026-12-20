"use client"
// @local — B7's island (core step 988): the live day diagram loads only when it nears the viewport; until then (and without JavaScript)
// its skeleton holds the place. React Flow never reaches a visitor who does not scroll here.
import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { flowSet, setFlowLang } from "./flow-words"
import { useGeo } from "./geo.client"
import s from "./flow.module.css"

const Wait = ({ lang }: { lang: string }) => <div data-block="gh741" className={`${s.gf} ${s.wait}`}>{flowSet(lang).UI.wait}</div>
const FlowApp = dynamic(() => import("./flow-app.client"), { ssr: false, loading: () => <Wait lang={document.documentElement.lang || "ru"} /> })

export function FlowIsland() {
  const ref = useRef<HTMLDivElement>(null)
  const { lang } = useGeo()
  const [near, setNear] = useState(false)
  useEffect(() => {
    // the diagram's words are chosen here, in the browser, before it mounts (flow-words.ts)
    setFlowLang(lang)
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: "600px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [lang])
  return <div data-block="gh740" ref={ref} data-flow>{near ? <FlowApp /> : <Wait lang={lang} />}</div>
}
