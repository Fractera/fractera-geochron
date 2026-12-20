"use client"
// @local — the language of the landing's islands (EN): the server picks the files of the visitor's language (lang-data.ts) and hands them
// here as props; every island reads them through useGeo(). No island imports a language file itself: only one language reaches the browser.
import { createContext, useContext, useMemo, type ReactNode } from "react"
import { makeGeo, type Geo } from "./day"

const Ctx = createContext<Geo | null>(null)

type Props = { lang: string; day: unknown; scenes: unknown; snippets: Record<string, string>; snippetDir: string; children: ReactNode }

export function GeoProvider({ lang, day, scenes, snippets, snippetDir, children }: Props) {
  const geo = useMemo(() => makeGeo(lang, day, scenes, snippets, snippetDir), [lang, day, scenes, snippets, snippetDir])
  return <Ctx.Provider value={geo}>{children}</Ctx.Provider>
}

export function useGeo(): Geo {
  const geo = useContext(Ctx)
  if (!geo) throw new Error("geochron: an island outside GeoProvider")
  return geo
}
