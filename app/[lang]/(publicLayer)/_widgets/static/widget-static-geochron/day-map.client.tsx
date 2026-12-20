"use client"
// @local — the map of screen two: THE WHOLE DAY ON ONE MAP (the architect): MapLibre GL 4.7.1 over the OpenFreeMap style liberty (no key, no CSS filter).
// The camera is fitted once to the 11 places of the day and never moves; every place is a small dot; the 14 trips (street geometry from OSRM and TfL) form the
// ring home → home: behind her solid violet over white, ahead dashed and faint, the trip(s) of the event bold with their minutes, the destination glowing;
// a call is a pink dotted line from where Claire is to home. The reference is drawMap of engine.ru.html.
// The map zooms and pans (the architect): +/−, a pinch or ⌘/Ctrl + wheel, two fingers, a double click, a drag, «Весь день» back to the frame. A plain wheel over
// it stays the key-moment gesture of the scene: it is caught before MapLibre (capture) and only the zoom wheel (ctrl / ⌘) is let through.
import { useEffect, useRef } from "react"
import { createRoot, type Root } from "react-dom/client"
import type { Map as MlMap, Marker, LngLatBoundsLike } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { DayEvent } from "./day"
import { useGeo } from "./geo.client"
import s from "./day-engine.module.css"

type Lib = typeof import("maplibre-gl")
type Src = { setData: (d: unknown) => void }
type Coords = [number, number][]
const lnglat = (ll: [number, number]): [number, number] => [ll[1], ll[0]]
const el = (cls: string, text?: string) => {
  const d = document.createElement("div")
  d.className = cls
  if (text) d.textContent = text
  return d
}
const fc = (list: Coords[]) => ({ type: "FeatureCollection", features: list.map((c) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: c } })) })

const bare = { variant: "bare", size: "bare" } as const
const PAD = { top: 96, bottom: 92, left: 80, right: 80 }
// the padding of the day's frame shrinks with a small map (L.1: the tuner's 16:9 map is ~180 px high; 96 + 92 px left no room to fit, the
// camera fell back to the whole world)
const padOf = (el: HTMLElement | null) => {
  const w = el?.clientWidth ?? 1000, h = el?.clientHeight ?? 1000
  return { top: Math.min(PAD.top, h * 0.16), bottom: Math.min(PAD.bottom, h * 0.12), left: Math.min(PAD.left, w * 0.1), right: Math.min(PAD.right, w * 0.1) }
}

// the middle of a trip by its length, where its minutes stand
const mid = (c: Coords): [number, number] => {
  const d = (a: number[], b: number[]) => Math.hypot((b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1])
  let t = 0
  for (let k = 1; k < c.length; k++) t += d(c[k - 1], c[k])
  let g = t / 2
  for (let k = 1; k < c.length; k++) {
    const sg = d(c[k - 1], c[k])
    if (g <= sg) {
      const r = sg ? g / sg : 0
      return [c[k - 1][0] + (c[k][0] - c[k - 1][0]) * r, c[k - 1][1] + (c[k][1] - c[k - 1][1]) * r]
    }
    g -= sg
  }
  return c[c.length - 1]
}

// a place of the day: a small dot that is a button (a hit area of 28 px, its name on hover); a press moves the day to that place
function PlaceDot({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button data-block="gx091" type="button" {...bare} aria-label={name} className={s.dotBtn} onClick={onPress}>
          <span aria-hidden className={s.dotMark} />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{name}</TooltipContent>
    </Tooltip>
  )
}

export function DayMap({ event, index, visible, onPick }: { event: DayEvent; index: number; visible: boolean; onPick: (place: string) => void }) {
  const { DAY, LEG_OWNER } = useGeo()
  const DAY_POINTS = DAY.dayPlaces.map((k) => lnglat(DAY.places[k].ll))
  const DAY_BOUNDS: LngLatBoundsLike = [
    [Math.min(...DAY_POINTS.map((p) => p[0])), Math.min(...DAY_POINTS.map((p) => p[1]))],
    [Math.max(...DAY_POINTS.map((p) => p[0])), Math.max(...DAY_POINTS.map((p) => p[1]))],
  ]
  const box = useRef<HTMLDivElement>(null)
  const pick = useRef(onPick)
  pick.current = onPick
  const st = useRef<{ map: MlMap | null; lib: Lib | null; ready: boolean; marks: Marker[]; cur: { e: DayEvent; i: number }; fitted: boolean; zoomGate?: (e: WheelEvent) => void; roots: Root[] }>({ map: null, lib: null, ready: false, marks: [], cur: { e: event, i: index }, fitted: false, roots: [] })

  // the map is decoration: it never takes the page down. A folded map (no size yet) draws when it is shown.
  const draw = (e: DayEvent, i: number) => {
    try {
      drawNow(e, i)
    } catch (err) {
      console.warn("geochron map:", err)
    }
  }
  const drawNow = (e: DayEvent, i: number) => {
    const { map, lib } = st.current
    if (!map || !lib || !st.current.ready || !box.current || box.current.clientWidth < 50) return
    st.current.marks.forEach((m) => m.remove())
    st.current.marks = []
    const add = (m: Marker) => {
      m.addTo(map)
      st.current.marks.push(m)
    }
    const mk = (element: HTMLElement, ll: [number, number], o?: { anchor?: "top" | "bottom" | "left" | "right"; offset?: [number, number] }) =>
      add(new lib.Marker({ element, ...(o ?? {}) }).setLngLat(ll))

    const now = e.legs ?? []
    const src = (id: string) => map.getSource(id) as unknown as Src
    src("past").setData(fc(DAY.legs.filter((_, k) => LEG_OWNER[k] < i && !now.includes(k)).map((l) => l.coords)))
    src("ahead").setData(fc(DAY.legs.filter((_, k) => LEG_OWNER[k] > i && !now.includes(k)).map((l) => l.coords)))
    src("now").setData(fc(now.map((k) => DAY.legs[k].coords)))

    const dest = lnglat(e.place.ll)
    let from: [number, number] | null = null
    if (e.call && e.where) {
      const at = lnglat(e.where.ll)
      from = at
      src("call").setData(fc([[at, dest]]))
      mk(el(`${s.pin} ${s.pinPrev}`), at)
      mk(el(s.lab, DAY.ui.callFrom + e.where.name), at, { anchor: "right", offset: [-14, 0] })
      if (e.leg) mk(el(`${s.lab} ${s.labCall}`, e.leg), [(at[0] + dest[0]) / 2, (at[1] + dest[1]) / 2], { anchor: "top", offset: [0, 18] })
    } else {
      src("call").setData(fc([]))
      if (now.length) {
        const first = DAY.legs[now[0]]
        from = lnglat(DAY.places[first.from].ll)
        mk(el(`${s.pin} ${s.pinPrev}`), from)
        const longest = now.map((k) => DAY.legs[k]).sort((a, b) => b.coords.length - a.coords.length)[0]
        if (e.leg) {
          const m = mid(longest.coords)
          const west = dest[0] < m[0]
          mk(el(`${s.lab} ${s.labLeg}`, e.leg), m, { anchor: west ? "left" : "right", offset: [west ? 14 : -14, 0] })
        }
      }
    }
    mk(el(s.pin), dest)
    const below = !!from && from[1] > dest[1] && !e.call
    mk(el(s.lab, e.place.name), dest, { anchor: below ? "top" : "bottom", offset: [0, below ? 18 : -18] })
    // zoomed in and the destination is out of the view: the camera eases to it at the current zoom
    if (!map.getBounds().contains(dest)) map.easeTo({ center: dest, duration: 700 })
  }

  useEffect(() => {
    let dead = false
    const cur = st.current
    ;(async () => {
      const lib = (await import("maplibre-gl")).default as unknown as Lib
      if (dead || !box.current) return
      cur.lib = lib
      const map = new lib.Map({ container: box.current, style: "https://tiles.openfreemap.org/styles/liberty", bounds: DAY_BOUNDS, fitBoundsOptions: { padding: padOf(box.current) }, interactive: true, dragRotate: false, keyboard: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, attributionControl: { compact: false }, locale: { "NavigationControl.ZoomIn": DAY.ui.zoomIn, "NavigationControl.ZoomOut": DAY.ui.zoomOut } })
      cur.map = map
      map.touchZoomRotate.disableRotation()
      map.addControl(new lib.NavigationControl({ showCompass: false, visualizePitch: false }), "top-right")
      // the wheel: only a pinch or ⌘/Ctrl + wheel zooms the map; a plain one is left to the scene (it jumps to the next key moment)
      cur.zoomGate = (e: WheelEvent) => {
        if (e.ctrlKey || e.metaKey) map.scrollZoom.enable()
        else map.scrollZoom.disable()
      }
      box.current.addEventListener("wheel", cur.zoomGate, { capture: true, passive: true })
      map.on("load", () => {
        const line = (id: string, source: string, paint: Record<string, unknown>, dash?: number[]) =>
          map.addLayer({ id, type: "line", source, layout: { "line-cap": "round", "line-join": "round" }, paint: dash ? { ...paint, "line-dasharray": dash } : paint })
        for (const n of ["ahead", "past", "now", "call"]) map.addSource(n, { type: "geojson", data: fc([]) as never })
        line("ahead", "ahead", { "line-color": "#6d28d9", "line-width": 3, "line-opacity": 0.5 }, [1.2, 1.4])
        line("past-case", "past", { "line-color": "#ffffff", "line-width": 6, "line-opacity": 0.8 })
        line("past", "past", { "line-color": "#6d28d9", "line-width": 3, "line-opacity": 0.7 })
        line("now-case", "now", { "line-color": "#ffffff", "line-width": 10, "line-opacity": 0.95 })
        line("now", "now", { "line-color": "#6d28d9", "line-width": 5.5 })
        line("call-case", "call", { "line-color": "#ffffff", "line-width": 8, "line-opacity": 0.9 }, [0.1, 1.4])
        line("call", "call", { "line-color": "#db2777", "line-width": 4 }, [0.1, 2.2])
        // the places stand once, below everything that is drawn later; each is a button with its tooltip, a small React root inside its marker
        DAY.dayPlaces.forEach((key, k) => {
          const node = document.createElement("div")
          new lib.Marker({ element: node }).setLngLat(DAY_POINTS[k]).addTo(map)
          const root = createRoot(node)
          root.render(<TooltipProvider><PlaceDot name={DAY.places[key].name} onPress={() => pick.current(key)} /></TooltipProvider>)
          cur.roots.push(root)
        })
        cur.ready = true
        draw(cur.cur.e, cur.cur.i)
      })
    })()
    return () => {
      dead = true
      cur.ready = false
      if (cur.zoomGate) box.current?.removeEventListener("wheel", cur.zoomGate, { capture: true })
      cur.marks = []
      const roots = cur.roots
      cur.roots = []
      setTimeout(() => roots.forEach((r) => r.unmount()), 0) // never while React is rendering
      cur.map?.remove()
      cur.map = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    st.current.cur = { e: event, i: index }
    draw(event, index)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, index])

  // the map was folded while the text was shown: when it comes back it measures itself, fits the day again (no animation) and draws
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(() => {
      const map = st.current.map
      if (!map) return
      map.resize()
      // the day's frame once, when the map first has a size; later the visitor's own zoom stays
      if (!st.current.fitted && box.current && box.current.clientWidth >= 50) {
        st.current.fitted = true
        map.fitBounds(DAY_BOUNDS, { padding: padOf(box.current), duration: 0 })
      }
      draw(st.current.cur.e, st.current.cur.i)
    }, 60)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible])

  return (
    <div data-block="gx090" ref={box} className={s.map} role="region" aria-label={DAY.ui.mapLabel}>
      <Button data-block="gx092" type="button" {...bare} className={s.fitBtn} onClick={() => st.current.map?.fitBounds(DAY_BOUNDS, { padding: padOf(box.current), duration: 600 })}>{DAY.ui.fitDay}</Button>
    </div>
  )
}
