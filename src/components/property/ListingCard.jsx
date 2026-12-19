"use client"

import { useState } from "react"
import { Link } from "react-router"
import {
  ArrowRight,
  Bath,
  Bed,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Handshake,
  Heart,
  MapPin,
  MessageCircle,
  Ruler,
  Sparkles,
} from "lucide-react"
import { buildPropertyPath, getImageUrl } from "@/utils/seo"

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0)

const isRecentlyListed = (dateStr) => {
  if (!dateStr) return false
  const created = new Date(dateStr)
  if (Number.isNaN(created.getTime())) return false
  const days = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 7
}

const formatStatus = (status) => {
  if (!status) return ""
  return String(status).replace(/_/g, " ")
}

const ListingCard = ({
  property,
  layout = "grid",
  isSaved = false,
  onToggleSave,
  onContactSeller,
  onScheduleTour,
  onMakeOffer,
}) => {
  const detailUrl = buildPropertyPath(property)
  const images = Array.isArray(property.images) ? property.images.filter(Boolean) : []
  const imageCount = images.length
  const [imgIndex, setImgIndex] = useState(0)
  const activeIdx = imageCount > 0 ? Math.min(imgIndex, imageCount - 1) : 0
  const activeImageUrl =
    imageCount > 0 ? getImageUrl(images[activeIdx], "f_auto,q_auto,c_fill,w_760,h_520") : null

  const pricePerSqFt =
    property?.price > 0 && property?.sq_ft > 0
      ? Math.round(Number(property.price) / Number(property.sq_ft))
      : null
  const isNew = isRecentlyListed(property.created_at)
  const locationText = [property.address, property.city, property.state]
    .filter(Boolean)
    .join(", ")
  const kickerParts = [
    (property.type || property.property_type || "Property").replace(/\b\w/g, (c) => c.toUpperCase()),
    property.year_built,
    property.property_code,
  ].filter(Boolean)

  const handlePrevImage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setImgIndex((prev) => (prev - 1 + imageCount) % imageCount)
  }

  const handleNextImage = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setImgIndex((prev) => (prev + 1) % imageCount)
  }

  const isList = layout === "list"

  return (
    <article
      className={`group overflow-hidden rounded-lg border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-[#17382D]/[0.07] ${
        property.is_boost_active ? "border-primary/50 ring-1 ring-primary/15" : "border-border shadow-sm"
      } ${isList ? "grid grid-cols-1 sm:grid-cols-[290px_1fr] lg:grid-cols-[340px_1fr]" : "flex flex-col"}`}
    >
      {/* Image Frame */}
      <div
        className={`relative overflow-hidden bg-muted ${
          isList ? "aspect-[16/10] sm:aspect-auto sm:min-h-[230px]" : "aspect-[16/11]"
        }`}
      >
        <Link to={detailUrl} className="block h-full w-full" aria-label={property.title}>
          {activeImageUrl ? (
            <img
              src={activeImageUrl}
              alt={images[activeIdx]?.caption || property.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
              No image available
            </div>
          )}
        </Link>

        {/* Subtle bottom gradient veil for counter/dots legibility */}
        {imageCount > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#17382D]/45 to-transparent" />
        )}

        {/* Hover prev/next arrows */}
        {imageCount > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-background/90 text-foreground opacity-90 shadow-sm backdrop-blur-xs transition hover:bg-background sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-background/90 text-foreground opacity-90 shadow-sm backdrop-blur-xs transition hover:bg-background sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Top-left badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-1.5">
          {property.is_boost_active && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-sm">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
          {isNew && (
            <span className="rounded-sm bg-background/95 px-2 py-0.5 text-[11px] font-semibold text-primary shadow-sm backdrop-blur-xs">
              New
            </span>
          )}
          {property.status && (
            <span className="rounded-sm bg-background/90 px-2 py-0.5 text-[11px] font-medium capitalize text-foreground shadow-sm backdrop-blur-xs">
              {formatStatus(property.status)}
            </span>
          )}
        </div>

        {/* Top-right Save button */}
        <button
          type="button"
          onClick={() => onToggleSave?.(property)}
          aria-label={isSaved ? "Remove from saved" : "Save property"}
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-background/90 text-foreground shadow-sm backdrop-blur-xs transition hover:scale-105 hover:bg-background"
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
        </button>

        {/* Bottom-center dot indicators */}
        {imageCount > 1 && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1">
            {images.slice(0, 5).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIdx % Math.min(imageCount, 5)
                    ? "w-4 bg-white"
                    : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        )}

        {/* Bottom-right photo count pill */}
        {imageCount > 1 && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 rounded-sm bg-[#17382D]/75 px-2 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-xs">
            {activeIdx + 1}/{imageCount}
          </span>
        )}
      </div>

      {/* Content Block (Resider hierarchy: kicker -> price -> title -> location -> stats -> actions) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 space-y-1.5 border-b border-border px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              {kickerParts.join(" · ")}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-0.5">
            <span className="text-xl font-semibold tabular-nums tracking-tight text-foreground">
              {formatPrice(property.price)}
            </span>
            {pricePerSqFt && (
              <span className="text-xs tabular-nums text-muted-foreground">
                ({formatPrice(pricePerSqFt)}/sqft)
              </span>
            )}
          </div>

          <h3 className="pt-0.5 text-[15px] font-semibold leading-snug text-foreground">
            <Link to={detailUrl} className="line-clamp-1 transition hover:text-primary">
              {property.title}
            </Link>
          </h3>

          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/80" />
            <span className="truncate">
              {locationText || "Location available on request"}
            </span>
          </p>

          {isList && property.description && (
            <p className="line-clamp-2 pt-1.5 text-xs leading-5 text-muted-foreground">
              {property.description}
            </p>
          )}
        </div>

        {/* Single-row Resider Stats Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-2.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Bed className="h-3.5 w-3.5 text-primary/80" />
            <strong className="font-semibold tabular-nums text-foreground">
              {property.bedrooms ?? 0}
            </strong>
            <span>bed</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Bath className="h-3.5 w-3.5 text-primary/80" />
            <strong className="font-semibold tabular-nums text-foreground">
              {property.bathrooms ?? 0}
            </strong>
            <span>bath</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Ruler className="h-3.5 w-3.5 text-primary/80" />
            <strong className="font-semibold tabular-nums text-foreground">
              {property.sq_ft ? Number(property.sq_ft).toLocaleString("en-IN") : "—"}
            </strong>
            <span>sqft</span>
          </span>
        </div>

        {/* Compact Action Row */}
        <div className="flex items-center justify-between gap-2 bg-secondary/25 px-4 py-2.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onContactSeller?.(property)}
              title="Contact Seller"
              aria-label="Contact Seller"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted-foreground transition hover:border-border hover:bg-background hover:text-foreground"
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onScheduleTour?.(property)}
              title="Schedule a Tour"
              aria-label="Schedule a Tour"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted-foreground transition hover:border-border hover:bg-background hover:text-foreground"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMakeOffer?.(property)}
              title="Make Offer"
              aria-label="Make Offer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted-foreground transition hover:border-border hover:bg-background hover:text-foreground"
            >
              <Handshake className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            to={detailUrl}
            className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-primary transition hover:bg-accent"
          >
            <span>View</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}

export default ListingCard
