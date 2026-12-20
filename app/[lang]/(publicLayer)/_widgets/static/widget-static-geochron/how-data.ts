// Part two of the landing (core step 988): its words are how-<lang>.json — Russian and, since step 988-fin (Roma 3061), English. A
// language without its file gets no part two rather than another language's words.
import howRu from "./how-ru.json"
import howEn from "./how-en.json"

type Row = { t?: string; h?: string; p?: string; auto?: boolean; s?: string; e?: string; leg?: string }
type Src = { h?: string; a?: string; t?: string; j?: string; links?: [string, string][]; took?: string; lim?: string; limL?: string }
type Lv = { st: string[]; mo: string[]; vi: string[]; co: string[] }
export type Side = { t: string; h: string; d: number; auto?: string; lv: Lv }
export type Pair = { a: Side; b: Side; note: string }
export type SrcState = { on: string[]; spare: string[]; travel: number; label: string; status: "ok" | "warn"; push: string }

export type How = Omit<typeof howRu, "GROUPS" | "SRC" | "PAIRS" | "BS" | "B4"> & {
  GROUPS: { kind: string; where: string; win: string[]; foot: string; route?: boolean; rows: Row[] }[]
  SRC: Src[]
  PAIRS: Pair[]
  BS: Omit<typeof howRu.BS, "states" | "rows"> & { states: SrcState[]; rows: string[][] }
  B4: Omit<typeof howRu.B4, "tiers"> & { tiers: [string, string, string, boolean][] }
}

const LANGS: Record<string, How> = { ru: howRu as unknown as How, en: howEn as unknown as How }

export const howOf = (lang: string): How | null => LANGS[lang] ?? null
