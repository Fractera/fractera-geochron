// Round 8: the clock of the artifacts scene (artifacts.ru.html `B`, seconds) and the two layouts of its stage, in stage pixels. Light on
// purpose: the client island needs only these, never the scenes' data.
export const COLORS = ["#ffd65c", "#6fe3a1", "#b99bff"] as const
/** «Шаги» of each matter before and after the message */
export const STEPS = [[4, 5], [3, 4], [2, 3]] as const

/** the clock of the scene, seconds (artifacts.ru.html `B`) */
export const B = (() => {
  const b = { type0: 0.6, type1: 3.6, sent: 3.75, mark: 4.5, markStep: 0.6, call: 6.1, callStep: 0.45, off: 9.4, aside: 9.65, m0: 10.6, md: 8.4 }
  const end = b.m0 + 3 * b.md
  const home = end + 0.2
  const sweep = home + 2.2
  return { ...b, end, home, sweep, total: sweep + 2.6 }
})()
/** the still for no JavaScript and less motion: the marked message with its three callouts */
export const STILL = 8.95

export type Pose = { x: number; y: number; s: number; r?: number }
export type Layout = {
  w: number
  h: number
  talk: Pose
  aside: Pose
  show: Pose
  pile: Pose[]
  /** the callouts: the shelves' heights, how far a rise leans per pixel, where a shelf ends, the label's height above its shelf */
  shelves: number[]
  lean: number
  end: number
  lift: number
}
/** ≥ 1024 px: the mock's stage at 1440 (its x − 600, y − 80) */
export const WIDE: Layout = {
  w: 800, h: 800,
  talk: { x: 200, y: 372, s: 1 }, aside: { x: 112, y: 592, s: 0.5 }, show: { x: 518, y: 372, s: 1 },
  pile: [{ x: 148, y: 610, s: 0.4, r: -7 }, { x: 177, y: 622, s: 0.4, r: -1 }, { x: 206, y: 634, s: 0.4, r: 5 }],
  shelves: [212, 302, 392], lean: 0.55, end: 770, lift: 54,
}
/** < 1024 px, the routing scene's NARROW model: the main phone talks with its callouts on its right; then it steps to the top-left small
 *  with the pile beside it, and the matter's phone plays under them */
export const NARROW: Layout = {
  w: 360, h: 790,
  talk: { x: 104, y: 400, s: 0.66 }, aside: { x: 54, y: 112, s: 0.3 }, show: { x: 180, y: 490, s: 0.78 },
  pile: [{ x: 152, y: 118, s: 0.24, r: -7 }, { x: 182, y: 124, s: 0.24, r: -1 }, { x: 212, y: 130, s: 0.24, r: 5 }],
  shelves: [318, 408, 498], lean: 0.06, end: 356, lift: 66,
}
