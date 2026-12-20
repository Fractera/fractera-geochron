// @local — the language of the live day diagram (step 988-fin): flow-ru.ts and flow-en.ts have one shape; the diagram is a client-only
// island (flow-island.client.tsx loads it with ssr: false), so its language is chosen in the browser before it mounts — setFlowLang —
// and every flow file reads these live bindings. The server never calls setFlowLang, so two requests never share a choice.
import * as ru from "./flow-ru"
import * as en from "./flow-en"

type Set = typeof ru
const SETS: Record<string, Set> = { ru, en: en as unknown as Set }

export const flowSet = (lang: string): Set => SETS[lang] ?? ru

export let { minutes, hm, DAY, SRC_I, SRC_G, SRC_H, PRICE, KIND_H, UI } = ru
export type { FlowWords } from "./flow-ru"

export function setFlowLang(lang: string) {
  ;({ minutes, hm, DAY, SRC_I, SRC_G, SRC_H, PRICE, KIND_H, UI } = flowSet(lang))
}
