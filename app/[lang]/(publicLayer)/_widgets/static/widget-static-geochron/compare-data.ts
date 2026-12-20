// The words of the last two sections (step 988-fin): compare-<lang>.json beside the other language files.
import ru from "./compare-ru.json"
import en from "./compare-en.json"

type Row = [string, string, string]
type Column = { name: string; tag: string; items: Row[] }
export type CompareWords = {
  compare: { kicker: string; title: string; text: string[]; source: string; hq: Column; both: Column; geo: Column }
  faq: { title: string; items: { q: string; a: string[] }[] }
}

const LANGS: Record<string, CompareWords> = { ru: ru as CompareWords, en: en as CompareWords }

export const compareOf = (lang: string): CompareWords => LANGS[lang] ?? LANGS.ru
