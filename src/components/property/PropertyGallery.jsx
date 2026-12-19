"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Grid2x2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getImageUrl } from "@/utils/seo"

const HERO_TRANSFORM = "f_auto,q_auto,c_fill,w_1400,h_900"
const TILE_TRANSFORM = "f_auto,q_auto,c_fill,w_720,h_540"
const LIGHTBOX_TRANSFORM = "f_auto,q_auto,c_limit,w_1800,h_1200"
const THUMB_TRANSFORM = "f_auto,q_auto,c_fill,w_200,h_140"

const normalizeImages = (images, altBase) => {
  const list = Array.isArray(images) ? images.filter(Boolean) : images ? [images] : []
  if (list.length === 0) {
    return [{ src: "/placeholder.svg", tileSrc: "/placeholder.svg", lightboxSrc: "/placeholder.svg", thumbSrc: "/placeholder.svg", alt: altBase || "Property image", caption: "" }]
  }

  return list.map((img, index) => {
    const caption = typeof img === "object" ? img?.caption || "" : ""
    return {
      id: (typeof img === "object" && img?.id) || index,
      src: getImageUrl(img, HERO_TRANSFORM),
      tileSrc: getImageUrl(img, TILE_TRANSFORM),
      lightboxSrc: getImageUrl(img, LIGHTBOX_TRANSFORM),
      thumbSrc: getImageUrl(img, THUMB_TRANSFORM),
      alt: caption || `${altBase || "Property"} - photo ${index + 1}`,
      caption,
    }
  })
}

const PropertyGallery = ({ images, altBase = "Property" }) => {
  const photos = normalizeImages(images, altBase)
  const count = photos.length
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [mobileIndex, setMobileIndex] = useState(0)
  const mobileTrackRef = useRef(null)
  const thumbStripRef = useRef(null)

  const openLightbox = useCallback((index = 0) => {
    setActiveIndex(Math.max(0, Math.min(index, count - 1)))
    setLightboxOpen(true)
  }, [count])

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false)
  }, [])

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count)
  }, [count])

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count)
  }, [count])

  // Keyboard navigation & scroll lock inside lightbox
  useEffect(() => {
    if (!lightboxOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox()
      if (e.key === "ArrowLeft" && count > 1) goPrev()
      if (e.key === "ArrowRight" && count > 1) goNext()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [lightboxOpen, count, closeLightbox, goPrev, goNext])

  // Keep active thumbnail visible in filmstrip
  useEffect(() => {
    if (!lightboxOpen || !thumbStripRef.current) return
    const activeThumb = thumbStripRef.current.querySelector(`[data-thumb-index="${activeIndex}"]`)
    activeThumb?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
  }, [activeIndex, lightboxOpen])

  const handleMobileScroll = () => {
    const el = mobileTrackRef.current
    if (!el || el.clientWidth === 0) return
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth)
    if (nextIdx !== mobileIndex && nextIdx >= 0 && nextIdx < count) {
      setMobileIndex(nextIdx)
    }
  }

  const scrollMobileTo = (index) => {
    const el = mobileTrackRef.current
    if (!el) return
    const bounded = (index + count) % count
    el.scrollTo({ left: bounded * el.clientWidth, behavior: "smooth" })
    setMobileIndex(bounded)
  }

  const renderDesktopMosaic = () => {
    if (count === 1) {
      return (
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="group relative block h-[380px] w-full overflow-hidden bg-muted text-left lg:h-[490px]"
          aria-label="Open photo viewer"
        >
          <img
            src={photos[0].src}
            alt={photos[0].alt}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
          />
        </button>
      )
    }

    if (count === 2) {
      return (
        <div className="grid h-[380px] grid-cols-2 gap-1 overflow-hidden lg:h-[490px]">
          {photos.slice(0, 2).map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(idx)}
              className="group relative h-full w-full overflow-hidden bg-muted"
              aria-label={`View photo ${idx + 1}`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
          ))}
        </div>
      )
    }

    if (count === 3) {
      return (
        <div className="grid h-[380px] grid-cols-3 grid-rows-2 gap-1 overflow-hidden lg:h-[490px]">
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="group relative col-span-2 row-span-2 h-full w-full overflow-hidden bg-muted"
            aria-label="View photo 1"
          >
            <img
              src={photos[0].src}
              alt={photos[0].alt}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
          {photos.slice(1, 3).map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(i + 1)}
              className="group relative h-full w-full overflow-hidden bg-muted"
              aria-label={`View photo ${i + 2}`}
            >
              <img
                src={photo.tileSrc}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              />
            </button>
          ))}
        </div>
      )
    }

    if (count === 4) {
      return (
        <div className="grid h-[380px] grid-cols-4 grid-rows-2 gap-1 overflow-hidden lg:h-[490px]">
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="group relative col-span-2 row-span-2 h-full w-full overflow-hidden bg-muted"
            aria-label="View photo 1"
          >
            <img
              src={photos[0].src}
              alt={photos[0].alt}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
          <button
            type="button"
            onClick={() => openLightbox(1)}
            className="group relative col-span-2 h-full w-full overflow-hidden bg-muted"
            aria-label="View photo 2"
          >
            <img
              src={photos[1].tileSrc}
              alt={photos[1].alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
            />
          </button>
          {photos.slice(2, 4).map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(i + 2)}
              className="group relative h-full w-full overflow-hidden bg-muted"
              aria-label={`View photo ${i + 3}`}
            >
              <img
                src={photo.tileSrc}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              />
            </button>
          ))}
        </div>
      )
    }

    // Classic Resider 1 + 4 mosaic (5+ photos)
    return (
      <div className="grid h-[400px] grid-cols-4 grid-rows-2 gap-1 overflow-hidden lg:h-[500px]">
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="group relative col-span-2 row-span-2 h-full w-full overflow-hidden bg-muted"
          aria-label="View photo 1"
        >
          <img
            src={photos[0].src}
            alt={photos[0].alt}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </button>
        {photos.slice(1, 5).map((photo, i) => {
          const isLastVisible = i === 3 && count > 5
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(i + 1)}
              className="group relative h-full w-full overflow-hidden bg-muted"
              aria-label={`View photo ${i + 2}`}
            >
              <img
                src={photo.tileSrc}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {isLastVisible && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#17382D]/45 text-sm font-semibold text-white transition-colors group-hover:bg-[#17382D]/55">
                  +{count - 5} more
                </span>
              )}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <>
      <div className="relative overflow-hidden border-y border-border bg-muted sm:rounded-md sm:border">
        {/* Mobile swipe track */}
        <div className="relative sm:hidden">
          <div
            ref={mobileTrackRef}
            onScroll={handleMobileScroll}
            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {photos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => openLightbox(idx)}
                className="relative aspect-[4/3] w-full shrink-0 snap-center overflow-hidden bg-muted"
                aria-label={`View photo ${idx + 1} of ${count}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollMobileTo(mobileIndex - 1)}
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#17382D]/65 text-white backdrop-blur-xs"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollMobileTo(mobileIndex + 1)}
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#17382D]/65 text-white backdrop-blur-xs"
                aria-label="Next photo"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => openLightbox(mobileIndex)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-[#17382D]/80 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-xs"
          >
            {mobileIndex + 1} / {count}
          </button>
        </div>

        {/* Desktop mosaic */}
        <div className="hidden sm:block">{renderDesktopMosaic()}</div>

        {/* Floating view-all button */}
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="absolute bottom-3.5 right-3.5 hidden items-center gap-2 rounded-md border border-border bg-background/95 px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm backdrop-blur-xs transition hover:bg-background sm:inline-flex"
        >
          <Grid2x2 className="h-3.5 w-3.5" />
          <span>{count > 1 ? `Show all ${count} photos` : "View photo"}</span>
        </button>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-[#141D18]/97 text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Property photo viewer"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{altBase}</p>
              <p className="text-xs tabular-nums text-white/70">
                Photo {activeIndex + 1} of {count}
                {photos[activeIndex]?.caption ? ` · ${photos[activeIndex].caption}` : ""}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeLightbox}
              className="h-9 w-9 shrink-0 rounded-md border border-white/20 text-white hover:bg-white/15 hover:text-white"
              aria-label="Close photo viewer"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Main stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-14">
            {count > 1 && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#17382D]/80 text-white transition hover:bg-white hover:text-[#17382D] sm:left-5"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={photos[activeIndex].lightboxSrc}
              alt={photos[activeIndex].alt}
              className="max-h-full max-w-full rounded-sm object-contain select-none"
            />

            {count > 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#17382D]/80 text-white transition hover:bg-white hover:text-[#17382D] sm:right-5"
                aria-label="Next photo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Filmstrip thumbnails */}
          {count > 1 && (
            <div className="border-t border-white/10 px-4 py-3 sm:px-6">
              <div
                ref={thumbStripRef}
                className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
              >
                {photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    data-thumb-index={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-sm border-2 transition ${
                      idx === activeIndex
                        ? "border-white opacity-100"
                        : "border-transparent opacity-55 hover:opacity-90"
                    }`}
                    aria-label={`Jump to photo ${idx + 1}`}
                    aria-current={idx === activeIndex ? "true" : undefined}
                  >
                    <img
                      src={photo.thumbSrc}
                      alt={photo.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}

export default PropertyGallery
