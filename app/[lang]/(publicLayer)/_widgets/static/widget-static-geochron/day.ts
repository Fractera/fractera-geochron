// The data of screen two, typed. ALL its texts are in day-<lang>.json: a language is that one file (the phone's scenes: scenes-<lang>.json,
// the same rule). The server picks the files of the visitor's language (lang-data.ts) and hands them to the islands (geo.client.tsx):
// only one language reaches the browser.
import type { Scenes, Slide } from "./feed"

export type Tag = [kind: string, label: string, value: string]
// addr — «<area>, <postcode>, <street or landmark>» for the time line of screen two (round 5, D): its last part is never cut
export type Place = { name: string; addr?: string; ll: [number, number] }
export type Leg = { from: string; to: string; mode: string; depart: string; min: number; coords: [number, number][] }
// legs: indices into DAY.legs (the trips of the event); a call has no trips but `where` (the place Claire is at) and goes home
export type RawEvent = { t: string; at: string; call?: boolean; where?: Place; leg?: string; legs?: number[]; h: string; p: string; tags: Tag[] }
export type DayEvent = RawEvent & { place: Place }
export type DayData = {
  day: string
  key: string[]
  places: Record<string, Place>
  dayPlaces: string[]
  legs: Leg[]
  phone: { cap: string; q: string; keys: string[]; cls: "old" | "now" }[]
  events: RawEvent[]
  intro: { kicker: string; title: string; text: string }
  ui: Record<string, string> & { scaleLabels: string[]; kbdRows: string[]; decimal?: string }
  person: { name: string; line: string; sections: [string, string][]; note: string }
  board: Board
}

// screen three (round 4): the board of Claire's matters — minutes from Thursday 00:00 (1440 = Friday 00:00); a dot is [minute, step,
// born?] — a born dot appears only at its birth minute; 1e5 / -1e5 are «beyond the window» (an open end)
export type Track = { m: string; name: string; sec: string; from: number; to: number; born?: number; dots: [number, string, number?][]; runs: [number, number, string][]; first: number }
export type TripLeg = { from: string; to: string; mode: string; words: string; min: number; km: number; dep: string; arr: string }
export type BoardEvent = { t: number; hm: string; title: string; text: string; remAt: string; key: boolean; matter: string; trip?: { img: string; legs: TripLeg[]; dashed: string[] } }
export type Board = {
  intro: { title: string; text: string }
  days: string[]
  wd: string[]
  ui: Record<"play" | "pause" | "noteCap" | "toProjects" | "trip" | "mapAlt" | "km" | "min" | "dashed" | "label" | "ruler", string>
  day: string
  start: number
  end: number
  tracks: Track[]
  events: BoardEvent[]
}

/** Everything the islands read of one language: the day, its events, the phone's scenes and the matters' snippets. */
export function makeGeo(lang: string, raw: unknown, scenesRaw: unknown, snippets: Record<string, string>, snippetDir: string) {
  const DAY = raw as DayData
  /** The slide the phone's feed opens with (round 3): the morning card at 06:00 and the reminder's caption — the words of `phone`. */
  const SLIDE: Slide = { morning: { cap: DAY.phone[0].cap, text: DAY.phone[0].q, keys: DAY.phone[0].keys }, reminderCap: DAY.phone[1].cap }
  const EVENTS: DayEvent[] = DAY.events.map((e) => ({ ...e, place: DAY.places[e.at] }))
  // the event whose trip(s) each leg is: the trips before it are «behind her», after it «ahead»
  const LEG_OWNER = DAY.legs.map((_, k) => EVENTS.findIndex((e) => (e.legs ?? []).includes(k)))
  const N = EVENTS.length
  const KEY_INDEX = EVENTS.map((e, i) => (DAY.key.includes(e.t) ? i : -1)).filter((i) => i >= 0)
  const SCENES = (scenesRaw as Scenes).scenes
  const snippetOf = (matter: string) => (snippets[matter] ? `/geochron/${snippetDir}/${snippets[matter]}.webp` : null)
  /** a number with the language's decimal mark (2.4 km · 2,4 км) */
  const num = (n: number) => String(n).replace(".", DAY.ui.decimal ?? ".")
  return { lang, DAY, SLIDE, EVENTS, LEG_OWNER, N, KEY_INDEX, SCENES, snippetOf, num }
}
export type Geo = ReturnType<typeof makeGeo>

// the scale: the page's one day, 06:00–23:00 on 660 px (round 5, G — as screen three and the mobile tuner), the first mark 110 px from the top of the column
export const T0 = 360
export const T1 = 1380
export const TOP = 110
export const H = 660

export const tm = (s: string) => {
  const [h, m] = s.split(":").map(Number)
  return h * 60 + m
}
export const fmt = (t: number) => String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(Math.floor(t % 60)).padStart(2, "0")
export const yAt = (t: number) => Math.max(TOP, TOP + ((t - T0) / (T1 - T0)) * H)
