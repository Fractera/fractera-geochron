// @local — the one clock of the secretary section (core step 988, SPEC.md §2.9; the approved mock secretary.ru.html): its beats T (44 s),
// the minutes late after the planned 15:30, Telegram's relative date in Russian, the slide's analog clock face. Pure: the server draws the
// still (the moment STILL) with it, the island plays the same functions.
export const T = {
  rem1: 2.4, hl0: 2.6, shr0: 2.8, shr1: 3.4, call0: 3.4, call1: 4.0, w0: 4.0, w1: 6.6, out0: 11.6,
  s1a: 12.4, c6: 13.4, c7: 15.4, s1b: 17.6, rem2: 17.8, th2: 18.0, s2a: 20.6, c8: 21.6, c9: 23.6, s2b: 25.8, rem3: 26.2, th3: 26.4,
  p0: 28.8, p1: 30.8, think: 31.4, ans: 33.0, pick: 36.0, think2: 36.5, done: 37.8, total: 44,
}
/** the still of a page without JavaScript (and under reduced motion): the second copy of the reminder, «15 минут назад» */
export const STILL = 19

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const run = (t: number, s: number, d: number) => clamp((t - s) / d)
export const out = (p: number) => 1 - Math.pow(1 - p, 3)
export const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
export const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`

/** minutes late after 15:30: seconds ×5 while the callout reads, then a linear run to 15 and to 30 during the two talks */
export function lateAt(t: number) {
  if (t < T.rem1) return -0.5
  const a = ((T.s1a - T.rem1) * 5) / 60
  if (t < T.s1a) return ((t - T.rem1) * 5) / 60
  if (t < T.s1b) return a + ((15 - a) * (t - T.s1a)) / (T.s1b - T.s1a)
  if (t < T.s2a) return 15
  if (t < T.s2b) return 15 + (15 * (t - T.s2a)) / (T.s2b - T.s2a)
  return 30
}

type Units = { s: string[]; m: string[]; ago: string; en?: boolean }
// Russian has three forms by the last digits; English (units.en) two: one and the rest
const plural = (n: number, [one, few, many]: string[], en?: boolean) => { if (en) return n === 1 ? one : many; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many }
/** Telegram's relative date (MessageEntity date_time, format r), rounded down to the closest unit */
export function rel(sec: number, u: Units) {
  if (sec < 60) { const n = Math.max(1, Math.floor(sec)); return `${n} ${plural(n, u.s, u.en)} ${u.ago}` }
  const m = Math.floor(sec / 60)
  return `${m} ${plural(m, u.m, u.en)} ${u.ago}`
}

/** the face: ticks, numerals, a red wedge from the planned 15:30 to now (a quarter at +15, a half at +30), the hands at the scene time */
export function face(min: number) {
  const C = 66, R = 60
  const pt = (deg: number, r: number) => [C + r * Math.sin((deg * Math.PI) / 180), C - r * Math.cos((deg * Math.PI) / 180)]
  const a0 = 180, a1 = 180 + (min / 30) * 180
  const [x0, y0] = pt(a0, R - 4), [x1, y1] = pt(a1, R - 4), large = a1 - a0 > 180 ? 1 : 0
  const wedge = min > 0.2 ? `<path d="M${C} ${C} L${x0} ${y0} A${R - 4} ${R - 4} 0 ${large} 1 ${x1} ${y1} Z" fill="#dc2626" fill-opacity=".85"/>` : ""
  const ticks = Array.from({ length: 60 }, (_, i) => { const big = i % 5 === 0, [a, b] = pt(i * 6, R - (big ? 9 : 5)), [c, d] = pt(i * 6, R - 2); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#1b1f1c" stroke-width="${big ? 2.4 : 1.1}"/>` }).join("")
  const nums = ([[0, "12"], [90, "3"], [180, "6"], [270, "9"]] as [number, string][]).map(([d, s]) => { const [x, y] = pt(d, R - 20); return `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#1b1f1c" font-family="-apple-system,Arial">${s}</text>` }).join("")
  const hh = ((15 + (30 + min) / 60) * 30) % 360, mm = (30 + min) * 6
  const [hx, hy] = pt(hh, 30), [mx, my] = pt(mm, 46)
  return `${wedge}${ticks}${nums}<line x1="${C}" y1="${C}" x2="${hx}" y2="${hy}" stroke="#1b1f1c" stroke-width="5" stroke-linecap="round"/><line x1="${C}" y1="${C}" x2="${mx}" y2="${my}" stroke="#1b1f1c" stroke-width="3" stroke-linecap="round"/><circle cx="${C}" cy="${C}" r="4.5" fill="#dc2626"/>`
}
