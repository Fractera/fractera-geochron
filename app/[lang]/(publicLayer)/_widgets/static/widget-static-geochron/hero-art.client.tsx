"use client"
// @local — screen one's picture, for the desktop only (L.4; the architect, 2636: «эта иллюстрация нужна только на Desktop»). A <picture>
// picks it from 1024 px; below, the <img> keeps a 1×1 data image, so nothing is fetched (never display: none over an eager image). The
// blur still rides in the HTML (F), its preload carries the same media, and the blur is taken off once the picture has loaded — the PNG has
// transparent parts the blur would show through.
import { useEffect, useRef } from "react"
import { getImageProps } from "next/image"
import { preload } from "react-dom"
import { IMAGE_PREVIEWS } from "@/lib/images/previews.generated"

const SRC = "/geochron/geochron-hero.png"
const MEDIA = "(min-width: 1024px)"
const NONE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=="

export function HeroArt({ className }: { className?: string }) {
  const ref = useRef<HTMLImageElement>(null)
  const p = IMAGE_PREVIEWS[SRC]
  const { props } = getImageProps({
    src: SRC, alt: "", width: p?.width ?? 959, height: p?.height ?? 1200, sizes: "560px", fetchPriority: "high", loading: "eager",
    ...(p ? { placeholder: "blur" as const, blurDataURL: p.blurDataURL } : {}),
  })
  const { srcSet, sizes, src, style, ...rest } = props
  preload(src, { as: "image", imageSrcSet: srcSet, imageSizes: sizes, media: MEDIA, fetchPriority: "high" })
  // the picture loaded (before or after hydration): the blur steps aside
  useEffect(() => {
    const img = ref.current
    if (!img) return
    const clear = () => { if (img.currentSrc && !img.currentSrc.startsWith("data:")) img.style.backgroundImage = "none" }
    if (img.complete) clear()
    img.addEventListener("load", clear)
    return () => img.removeEventListener("load", clear)
  }, [])
  return (
    <picture>
      <source media={MEDIA} srcSet={srcSet} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- getImageProps' img; the <picture> chooses its source */}
      <img {...rest} ref={ref} src={NONE} style={style} className={className} data-gc-hero />
    </picture>
  )
}
