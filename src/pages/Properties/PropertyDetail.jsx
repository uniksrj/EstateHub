"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link, useParams } from "react-router"
import {
  ArrowLeft,
  Bath,
  Bed,
  Building2,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Dumbbell,
  ExternalLink,
  Flame,
  Hash,
  Heart,
  Home,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  Shield,
  Shirt,
  Snowflake,
  Sparkles,
  Square,
  Trees,
  TrendingUp,
  Warehouse,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import InquiryForm from "@/components/common/InquiryForm"
import ScheduleManager from "@/components/common/schedule/ScheduleManager"
import Seo from "@/components/common/Seo"
import PropertyGallery from "@/components/property/PropertyGallery"
import PropertyMortgageCalculator from "@/components/property/PropertyMortgageCalculator"
import {
  DEFAULT_MORTGAGE,
  calculateMortgage,
} from "@/components/property/mortgageUtils"
import { useAuth } from "@/hooks/useAuth"
import { propertiesAPI, userAPI } from "@/services/api"
import {
  absoluteUrl,
  buildPropertyPath,
  getImageUrl,
  propertyImageUrl,
  propertyLocation,
  truncateMeta,
} from "@/utils/seo"
import {
  trackContactSeller,
  trackFavoriteProperty,
  trackInquirySubmit,
  trackPropertyView,
} from "@/utils/analytics"

const SECTION_TABS = [
  { id: "listing-overview", label: "Overview" },
  { id: "listing-location", label: "Location" },
  { id: "listing-details", label: "Details" },
  { id: "listing-features", label: "Features" },
  { id: "listing-amenities", label: "Amenities" },
  { id: "listing-mortgage", label: "Mortgage" },
  { id: "listing-faq", label: "FAQ" },
]

const AMENITY_CONFIG = [
  { field: "has_parking", icon: Car, label: "Parking" },
  { field: "has_garage", icon: Warehouse, label: "Garage" },
  { field: "has_security", icon: Shield, label: "Security" },
  { field: "has_air_conditioning", icon: Snowflake, label: "Air Conditioning" },
  { field: "has_heating", icon: Flame, label: "Heating" },
  { field: "has_pool", icon: Home, label: "Swimming Pool" },
  { field: "has_garden", icon: Trees, label: "Garden" },
  { field: "has_gym", icon: Dumbbell, label: "Gym / Fitness" },
  { field: "has_laundry", icon: Shirt, label: "Laundry" },
]

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0)

const formatStatusLabel = (status) => {
  if (!status) return "Available"
  return String(status)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

const formatDateShort = (dateStr) => {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

const getDaysOnMarket = (dateStr) => {
  if (!dateStr) return null
  const created = new Date(dateStr)
  if (Number.isNaN(created.getTime())) return null
  const diffDays = Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return null
  if (diffDays === 0) return "Listed today"
  if (diffDays === 1) return "1 day on market"
  return `${diffDays} days`
}

const parseFeatures = (raw) => {
  if (!raw) return []
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).replace(/\[\]/g, "").trim()).filter(Boolean)
  }
  if (typeof raw !== "string" || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).replace(/\[\]/g, "").trim()).filter(Boolean)
    }
  } catch {
    // Fallback for plain comma-separated strings
  }
  return raw
    .split(",")
    .map((item) => item.replace(/["[\]]/g, "").trim())
    .filter(Boolean)
}

const getInitials = (name) => {
  if (!name) return "EH"
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

const ShareDropdown = ({ title, url, triggerClassName = "", fullLabel = false }) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Listing link copied to clipboard")
    } catch {
      toast.error("Could not copy link")
    }
  }

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title || "Check out this property")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" className={triggerClassName} aria-label="Share property">
          <Share2 className="h-4 w-4" />
          {fullLabel && <span>Share</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopy} className="cursor-pointer gap-2">
          <Copy className="h-4 w-4" />
          Copy link
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <a
            href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            X (Twitter)
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <a href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}>
            Email
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const PropertyDetail = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const [property, setProperty] = useState(null)
  const [similarProperties, setSimilarProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [favoriteBusy, setFavoriteBusy] = useState(false)
  const [activeTab, setActiveTab] = useState("listing-overview")
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const [openFaq, setOpenFaq] = useState({ 0: true })
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [mortgageConfig, setMortgageConfig] = useState(DEFAULT_MORTGAGE)

  const trackedPropertyIdRef = useRef(null)
  const inquiryCardRef = useRef(null)

  const savePropertyView = useCallback(async (propertyId, source = "direct") => {
    try {
      await propertiesAPI.saveViewById(propertyId, { view_source: source })
    } catch (error) {
      console.error("Error tracking view:", error)
    }
  }, [])

  const fetchProperty = useCallback(async () => {
    setLoading(true)
    try {
      const response = await propertiesAPI.getById(id)
      const data = response.data
      data.location = propertyLocation(data)
      setProperty(data)
      savePropertyView(id)
    } catch (error) {
      console.error("Error fetching property:", error)
      setProperty(null)
    } finally {
      setLoading(false)
    }
  }, [id, savePropertyView])

  const checkFavoriteStatus = useCallback(async () => {
    if (!user) {
      setIsFavorite(false)
      return
    }
    try {
      const response = await userAPI.checkFavorite(id)
      setIsFavorite(Boolean(response.data.is_favorite))
    } catch {
      setIsFavorite(false)
    }
  }, [id, user])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
    fetchProperty()
  }, [fetchProperty])

  useEffect(() => {
    checkFavoriteStatus()
  }, [checkFavoriteStatus])

  useEffect(() => {
    if (!property?.id || trackedPropertyIdRef.current === property.id) return
    trackedPropertyIdRef.current = property.id
    trackPropertyView(property)
  }, [property])

  // Fetch similar homes in same city
  useEffect(() => {
    if (!property?.city) return
    let active = true
    const loadSimilar = async () => {
      try {
        const res = await propertiesAPI.getAll({ location: property.city })
        const rows = Array.isArray(res?.data?.data) ? res.data.data : []
        const filtered = rows
          .filter((item) => item.id !== property.id && item.slug !== property.slug)
          .slice(0, 3)
        if (active) setSimilarProperties(filtered)
      } catch {
        if (active) setSimilarProperties([])
      }
    }
    loadSimilar()
    return () => {
      active = false
    }
  }, [property?.id, property?.city, property?.slug])

  // Scroll-spy for sticky section tabs
  useEffect(() => {
    if (!property || loading) return
    const sections = SECTION_TABS.map((tab) => document.getElementById(tab.id)).filter(Boolean)
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setActiveTab(visible[0].target.id)
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0.05 }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [property, loading])

  const toggleFavorite = async () => {
    if (!user) {
      toast.info("Please sign in to save this property")
      return
    }
    setFavoriteBusy(true)
    try {
      const response = await userAPI.toggleFavorite({ property_id: property?.id || id })
      const nextState = Boolean(response.data.is_favorite)
      setIsFavorite(nextState)
      toast.success(nextState ? "Saved to your favorites" : "Removed from favorites")
      if (nextState && property) {
        trackFavoriteProperty(property)
      }
    } catch (error) {
      console.error("Error updating favorite:", error)
      toast.error("Could not update favorites")
    } finally {
      setFavoriteBusy(false)
    }
  }

  const handleScheduleTour = () => {
    if (!user) {
      toast.info("Sign in to book a tour, or send a message below.")
      scrollToSection("listing-contact-card")
      return
    }
    setShowScheduleModal(true)
  }

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId)
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleAskQuestion = () => {
    if (inquiryCardRef.current) {
      inquiryCardRef.current.scrollIntoView({ behavior: "smooth", block: "center" })
      setTimeout(() => {
        const input = inquiryCardRef.current?.querySelector("textarea, input[name='message']")
        input?.focus({ preventScroll: true })
      }, 450)
    }
  }

  const copyPropertyCode = async () => {
    const code = property?.property_code || String(property?.id || "")
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Listing ID ${code} copied`)
    } catch {
      toast.error("Unable to copy listing ID")
    }
  }

  const features = useMemo(() => parseFeatures(property?.features), [property?.features])
  const activeAmenities = useMemo(
    () => (property ? AMENITY_CONFIG.filter(({ field }) => Boolean(property[field])) : []),
    [property]
  )

  const pricePerSqFt = useMemo(() => {
    const price = Number(property?.price) || 0
    const sqft = Number(property?.sq_ft) || 0
    if (price <= 0 || sqft <= 0) return null
    return Math.round(price / sqft)
  }, [property?.price, property?.sq_ft])

  const monthlyEstimate = useMemo(
    () =>
      calculateMortgage(
        property?.price,
        mortgageConfig.downPaymentPct,
        mortgageConfig.interestRate,
        mortgageConfig.termYears
      ).monthlyPayment,
    [property?.price, mortgageConfig]
  )

  const daysListed = useMemo(() => getDaysOnMarket(property?.created_at), [property?.created_at])

  const faqItems = useMemo(() => {
    if (!property) return []
    const items = [
      {
        q: "How many bedrooms does this property have?",
        a: `${property.title} has ${property.bedrooms ?? 0} bedroom${property.bedrooms === 1 ? "" : "s"}.`,
      },
      {
        q: "How many bathrooms does this property have?",
        a: `${property.title} has ${property.bathrooms ?? 0} bathroom${property.bathrooms === 1 ? "" : "s"}.`,
      },
      {
        q: "What is the total living area?",
        a: property.sq_ft
          ? `The listed interior floor area is ${Number(property.sq_ft).toLocaleString("en-IN")} sq ft${pricePerSqFt ? ` (${formatPrice(pricePerSqFt)} per sq ft)` : ""}.`
          : "Floor area has not been specified by the seller yet. Contact the agent to confirm dimensions.",
      },
      {
        q: "Where is this property located?",
        a: propertyLocation(property)
          ? `It is located at ${propertyLocation(property)}.`
          : "Exact street details can be requested from the listing agent.",
      },
      {
        q: "What type of property is this and what is its status?",
        a: `This is a ${formatStatusLabel(property.property_type)} listing currently marked as ${formatStatusLabel(property.status)}.`,
      },
      {
        q: "When was the building constructed?",
        a: property.year_built
          ? `The property was built in ${property.year_built}.`
          : "Construction year is not listed. Please ask the agent for building age and maintenance details.",
      },
      {
        q: "Does this property include parking or a garage?",
        a:
          property.has_garage || property.garage > 0 || property.has_parking
            ? `Yes. ${property.garage > 0 ? `It lists ${property.garage} garage space${property.garage === 1 ? "" : "s"}.` : "Parking/garage amenities are included."} Confirm exact allocation with the agent.`
            : "Parking details are not listed for this property. Please inquire with the agent for availability.",
      },
      {
        q: "How can I schedule a viewing or ask a question?",
        a: "Use the Schedule tour button on this page to pick a preferred date and time, or submit your question through the agent contact panel.",
      },
    ]
    return items
  }, [property, pricePerSqFt])

  const detailGroups = useMemo(() => {
    if (!property) return []
    return [
      {
        heading: "Overview",
        rows: [
          { label: "Listing price", value: formatPrice(property.price), numeric: true },
          { label: "Price per sq ft", value: pricePerSqFt ? `${formatPrice(pricePerSqFt)}/sqft` : "—", numeric: true },
          { label: "Property type", value: formatStatusLabel(property.property_type) },
          { label: "Status", value: formatStatusLabel(property.status) },
          { label: "Listing ID", value: property.property_code || `#${property.id}`, numeric: true },
          { label: "Listed on", value: formatDateShort(property.created_at) || "—", numeric: true },
        ],
      },
      {
        heading: "Building & Dimensions",
        rows: [
          { label: "Bedrooms", value: property.bedrooms ?? "—", numeric: true },
          { label: "Bathrooms", value: property.bathrooms ?? "—", numeric: true },
          { label: "Living area", value: property.sq_ft ? `${Number(property.sq_ft).toLocaleString("en-IN")} sq ft` : "—", numeric: true },
          { label: "Lot size", value: property.lot_size ? String(property.lot_size) : "—" },
          { label: "Year built", value: property.year_built || "—", numeric: true },
          {
            label: "Garage spaces",
            value: property.garage > 0 ? property.garage : property.has_garage ? "Yes" : "—",
            numeric: true,
          },
        ],
      },
      {
        heading: "Location & Features",
        rows: [
          { label: "Street address", value: property.address || "—" },
          { label: "Locality", value: property.locality || "—" },
          { label: "City", value: property.city || "—" },
          { label: "State / Region", value: property.state || "—" },
          { label: "Postal code", value: property.zip_code || "—", numeric: true },
          { label: "Country", value: property.country || "India" },
        ],
      },
    ]
  }, [property, pricePerSqFt])

  const factChips = useMemo(() => {
    if (!property) return []
    const chips = [
      { icon: Building2, label: formatStatusLabel(property.property_type) },
      pricePerSqFt && { icon: Hash, label: `${formatPrice(pricePerSqFt)}/sqft` },
      property.has_parking && { icon: Car, label: "Parking" },
      property.garage > 0 && {
        icon: Warehouse,
        label: `${property.garage} garage`,
      },
      property.lot_size && { icon: Square, label: `Lot: ${property.lot_size}` },
      property.is_investment_friendly && {
        icon: TrendingUp,
        label: "Investment friendly",
      },
      property.featured && { icon: Sparkles, label: "Featured" },
    ].filter(Boolean)
    return chips
  }, [property, pricePerSqFt])

  const currentUrl = useMemo(() => {
    if (!property) return typeof window !== "undefined" ? window.location.href : ""
    return absoluteUrl(buildPropertyPath(property))
  }, [property])

  const mapData = useMemo(() => {
    if (!property) return null
    const lat = Number(property.latitude)
    const lng = Number(property.longitude)
    const hasCoords =
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      Math.abs(lat) > 0.0001 &&
      Math.abs(lng) > 0.0001

    const addressQuery = encodeURIComponent(propertyLocation(property) || property.city || "")
    return {
      hasCoords,
      lat,
      lng,
      osmEmbedUrl: hasCoords
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.012},${lat - 0.008},${lng + 0.012},${lat + 0.008}&layer=mapnik&marker=${lat},${lng}`
        : null,
      googleMapsUrl: hasCoords
        ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
        : `https://www.google.com/maps/search/?api=1&query=${addressQuery}`,
    }
  }, [property])

  const propertySchema = property
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: property.title,
        description: truncateMeta(property.description, 300),
        image: propertyImageUrl(property),
        url: currentUrl,
        category: property.property_type,
        offers: {
          "@type": "Offer",
          price: property.price,
          priceCurrency: "INR",
          availability:
            property.status === "sold"
              ? "https://schema.org/SoldOut"
              : "https://schema.org/InStock",
          url: currentUrl,
        },
        additionalProperty: [
          { "@type": "PropertyValue", name: "Property type", value: property.property_type },
          { "@type": "PropertyValue", name: "Bedrooms", value: property.bedrooms },
          { "@type": "PropertyValue", name: "Bathrooms", value: property.bathrooms },
          { "@type": "PropertyValue", name: "Floor size", value: `${property.sq_ft || 0} sq ft` },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: property.address,
          addressLocality: property.city,
          addressRegion: property.state,
          postalCode: property.zip_code,
          addressCountry: property.country || "IN",
        },
      }
    : null

  const breadcrumbSchema = property
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Properties", item: absoluteUrl("/properties") },
          { "@type": "ListItem", position: 3, name: property.title, item: currentUrl },
        ],
      }
    : null

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-3 py-4 sm:px-4">
          <div className="animate-pulse space-y-5">
            <div className="h-4 w-56 rounded bg-muted" />
            <div className="grid h-[420px] grid-cols-1 gap-1 sm:grid-cols-4 sm:grid-rows-2">
              <div className="rounded-md bg-muted sm:col-span-2 sm:row-span-2" />
              <div className="hidden rounded-md bg-muted sm:block" />
              <div className="hidden rounded-md bg-muted sm:block" />
              <div className="hidden rounded-md bg-muted sm:block" />
              <div className="hidden rounded-md bg-muted sm:block" />
            </div>
            <div className="grid grid-cols-1 gap-8 pt-2 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <div className="h-8 w-2/3 rounded bg-muted" />
                <div className="h-4 w-1/3 rounded bg-muted" />
                <div className="h-20 rounded-md bg-muted" />
                <div className="h-40 rounded-md bg-muted" />
              </div>
              <div className="h-80 rounded-md bg-muted" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] bg-background py-16">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="mb-3 text-2xl font-semibold text-foreground">Property Not Found</h1>
          <p className="mb-8 text-sm text-muted-foreground">
            The property you're looking for doesn't exist or may have been removed.
          </p>
          <Link to="/properties">
            <Button className="rounded-md">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Properties
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const descriptionText = property.description || "No description provided for this listing."
  const isLongDescription = descriptionText.length > 360

  return (
    <div className="property-detail-resider min-h-screen bg-background pb-24 lg:pb-12">
      <Seo
        title={`${property.title} in ${property.city}`}
        description={`${formatPrice(property.price)} ${property.property_type} in ${propertyLocation(property)}. ${property.bedrooms} beds, ${property.bathrooms} baths. ${property.description}`}
        canonicalPath={buildPropertyPath(property)}
        image={propertyImageUrl(property)}
        type="product"
        schema={[propertySchema, breadcrumbSchema]}
      />

      {/* Breadcrumb bar (Resider style) */}
      <nav
        aria-label="Breadcrumb"
        className="mx-auto max-w-7xl px-3 py-3.5 text-xs text-muted-foreground sm:px-4 sm:text-sm"
      >
        <ol className="flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <li className="shrink-0">
            <Link to="/properties" className="transition hover:text-foreground">
              Properties
            </Link>
          </li>
          {property.state && (
            <li className="flex shrink-0 items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <Link
                to={`/properties?location=${encodeURIComponent(property.state)}`}
                className="transition hover:text-foreground"
              >
                {property.state}
              </Link>
            </li>
          )}
          {property.city && (
            <li className="flex shrink-0 items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <Link
                to={`/properties?location=${encodeURIComponent(property.city)}`}
                className="transition hover:text-foreground"
              >
                {property.city}
              </Link>
            </li>
          )}
          {property.locality && (
            <li className="flex shrink-0 items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="max-w-[160px] truncate">{property.locality}</span>
            </li>
          )}
          <li className="flex min-w-0 items-center gap-1.5 text-foreground">
            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
            <span className="truncate font-medium">{property.title}</span>
          </li>
        </ol>
      </nav>

      {/* Hero Mosaic Photo Gallery */}
      <section className="mx-auto max-w-7xl sm:px-4">
        <PropertyGallery images={property.images} altBase={property.title} />
      </section>

      {/* Sticky Section Anchor Tabs */}
      <div className="sticky top-[68px] z-30 mt-3 border-b border-border bg-background/95 backdrop-blur-sm lg:top-[76px]">
        <nav
          aria-label="Listing sections"
          className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-3 sm:px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SECTION_TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  scrollToSection(tab.id)
                }}
                aria-current={active ? "true" : undefined}
                className={`shrink-0 border-b-2 py-3 text-sm font-medium transition ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Main Content Grid */}
      <article className="mx-auto max-w-7xl px-3 pt-6 sm:px-4">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-10">
          {/* LEFT 2/3 COLUMN */}
          <div className="space-y-9 lg:col-span-2">
            {/* OVERVIEW */}
            <section id="listing-overview" className="listing-scroll-section space-y-5">
              {/* Heading + status + address */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="rounded-sm bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground hover:bg-accent">
                    {formatStatusLabel(property.status)}
                  </Badge>
                  <Badge variant="outline" className="rounded-sm px-2.5 py-0.5 text-xs capitalize">
                    {property.property_type}
                  </Badge>
                  {property.property_code && (
                    <button
                      type="button"
                      onClick={copyPropertyCode}
                      className="inline-flex items-center gap-1 rounded-sm border border-border px-2 py-0.5 text-xs tabular-nums text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      title="Copy listing ID"
                    >
                      <span>ID: {property.property_code}</span>
                      <Copy className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <h1>{property.title}</h1>

                <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{property.location}</span>
                </p>
              </div>

              {/* Resider 4-Column Divided KPI Strip */}
              <dl className="grid grid-cols-4 divide-x divide-border overflow-hidden rounded-md border border-border bg-card">
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <dt className="sr-only">Bedrooms</dt>
                  <dd className="text-lg font-semibold tabular-nums tracking-tight text-foreground sm:text-xl">
                    {property.bedrooms ?? "—"}
                  </dd>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Bed className="hidden h-3.5 w-3.5 sm:inline" />
                    bed
                  </p>
                </div>
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <dt className="sr-only">Bathrooms</dt>
                  <dd className="text-lg font-semibold tabular-nums tracking-tight text-foreground sm:text-xl">
                    {property.bathrooms ?? "—"}
                  </dd>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Bath className="hidden h-3.5 w-3.5 sm:inline" />
                    bath
                  </p>
                </div>
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <dt className="sr-only">Square feet</dt>
                  <dd className="text-lg font-semibold tabular-nums tracking-tight text-foreground sm:text-xl">
                    {property.sq_ft ? Number(property.sq_ft).toLocaleString("en-IN") : "—"}
                  </dd>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Square className="hidden h-3.5 w-3.5 sm:inline" />
                    sqft
                  </p>
                </div>
                <div className="px-3 py-3 sm:px-4 sm:py-3.5">
                  <dt className="sr-only">Year built</dt>
                  <dd className="text-lg font-semibold tabular-nums tracking-tight text-foreground sm:text-xl">
                    {property.year_built || "—"}
                  </dd>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="hidden h-3.5 w-3.5 sm:inline" />
                    built
                  </p>
                </div>
              </dl>

              {/* Quick Fact Chips */}
              {factChips.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {factChips.map((chip, idx) => (
                    <span
                      key={`${chip.label}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground"
                    >
                      <chip.icon className="h-3.5 w-3.5 text-primary" />
                      {chip.label}
                    </span>
                  ))}
                </div>
              )}

              {/* Mobile Inline Price Panel (mirrors Resider desktop:hidden placement) */}
              <div className="rounded-md border border-border bg-card p-4 lg:hidden">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                      {formatPrice(property.price)}
                    </p>
                    {pricePerSqFt && (
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {formatPrice(pricePerSqFt)} / sqft
                      </p>
                    )}
                  </div>
                  {daysListed && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                      <Clock className="h-3 w-3" />
                      {daysListed}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection("listing-mortgage")}
                  className="mt-3 flex w-full items-center justify-between border-t border-border pt-3 text-sm"
                >
                  <span className="text-muted-foreground">Est. monthly payment</span>
                  <span className="font-semibold tabular-nums text-primary">
                    {formatPrice(monthlyEstimate)}/mo
                  </span>
                </button>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={toggleFavorite}
                    disabled={favoriteBusy}
                    className="flex-1 rounded-md"
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
                    <span>{isFavorite ? "Saved" : "Save"}</span>
                  </Button>
                  <ShareDropdown
                    title={property.title}
                    url={currentUrl}
                    fullLabel
                    triggerClassName="flex-1 rounded-md"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="border-t border-border pt-5">
                <p
                  className={`whitespace-pre-line text-sm leading-7 text-foreground/90 sm:text-[15px] ${
                    !descriptionExpanded && isLongDescription ? "line-clamp-5" : ""
                  }`}
                >
                  {descriptionText}
                </p>
                {isLongDescription && (
                  <button
                    type="button"
                    onClick={() => setDescriptionExpanded((v) => !v)}
                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                  >
                    <span>{descriptionExpanded ? "Show less" : "Read more"}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        descriptionExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                )}
              </div>
            </section>

            {/* LOCATION & NEIGHBOURHOOD */}
            <section id="listing-location" className="listing-scroll-section space-y-3 border-t border-border pt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2>
                  {property.locality || property.city || "Location"} Neighbourhood
                </h2>
                {mapData?.googleMapsUrl && (
                  <a
                    href={mapData.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="overflow-hidden rounded-md border border-border bg-card">
                <div className="flex flex-col gap-1 border-b border-border bg-secondary/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <span>{property.location}</span>
                  </p>
                  {mapData?.hasCoords && (
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {mapData.lat.toFixed(4)}, {mapData.lng.toFixed(4)}
                    </p>
                  )}
                </div>

                {mapData?.osmEmbedUrl ? (
                  <iframe
                    title={`Map showing location of ${property.title}`}
                    src={mapData.osmEmbedUrl}
                    className="h-[280px] w-full border-0 sm:h-[320px]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 bg-secondary/40 px-6 py-12 text-center">
                    <MapPin className="h-8 w-8 text-primary/70" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {property.locality ? `${property.locality}, ` : ""}
                        {property.city}, {property.state}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Exact map pin coordinates are not set for this listing.
                      </p>
                    </div>
                    <a
                      href={mapData?.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-muted"
                    >
                      Search address on Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </section>

            {/* DETAILS (Resider grouped <dl> panel) */}
            <section id="listing-details" className="listing-scroll-section space-y-3 border-t border-border pt-8">
              <h2>
                Details for <span className="font-normal">{property.title}</span>
              </h2>
              <div className="divide-y divide-border overflow-hidden rounded-md border border-border bg-card">
                {detailGroups.map((group) => (
                  <div key={group.heading} className="p-4 sm:p-5">
                    <h3 className="mb-3.5 text-sm font-semibold text-foreground">{group.heading}</h3>
                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2 md:grid-cols-3">
                      {group.rows.map((row) => (
                        <div key={row.label}>
                          <dt className="text-xs text-muted-foreground">{row.label}</dt>
                          <dd
                            className={`mt-0.5 text-sm font-medium text-foreground ${
                              row.numeric ? "tabular-nums" : ""
                            }`}
                          >
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </section>

            {/* FEATURES */}
            <section id="listing-features" className="listing-scroll-section space-y-3 border-t border-border pt-8">
              <div className="flex items-baseline justify-between gap-2">
                <h2>Property Features</h2>
                {features.length > 0 && (
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {features.length} listed
                  </span>
                )}
              </div>
              <div className="rounded-md border border-border bg-card p-4 sm:p-5">
                {features.length > 0 ? (
                  <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                    {features.map((feature, index) => (
                      <li
                        key={`${feature}-${index}`}
                        className="flex items-center gap-2.5 rounded-md bg-secondary/70 px-3 py-2.5 text-sm font-medium text-foreground"
                      >
                        <Check className="h-4 w-4 shrink-0 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No additional features listed.</p>
                )}
              </div>
            </section>

            {/* AMENITIES */}
            <section id="listing-amenities" className="listing-scroll-section space-y-3 border-t border-border pt-8">
              <div className="flex items-baseline justify-between gap-2">
                <h2>Amenities</h2>
                {activeAmenities.length > 0 && (
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {activeAmenities.length} included
                  </span>
                )}
              </div>
              <div className="rounded-md border border-border bg-card p-4 sm:p-5">
                {activeAmenities.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {activeAmenities.map((amenity) => (
                      <div
                        key={amenity.field}
                        className="flex items-center gap-2.5 rounded-md border border-border bg-background px-3.5 py-3 text-sm font-medium text-foreground"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
                          <amenity.icon className="h-4 w-4" />
                        </span>
                        <span>{amenity.label}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No amenities listed for this property.</p>
                )}
              </div>
            </section>

            {/* MORTGAGE / EMI ESTIMATOR */}
            <section id="listing-mortgage" className="listing-scroll-section space-y-3 border-t border-border pt-8">
              <h2>Mortgage & EMI Estimator</h2>
              <PropertyMortgageCalculator
                price={property.price}
                config={mortgageConfig}
                onChange={setMortgageConfig}
              />
            </section>

            {/* FAQ (Resider 2-column hairline accordion) */}
            <section id="listing-faq" className="listing-scroll-section space-y-4 border-t border-border pt-8">
              <h2>
                Frequently asked questions for <span className="font-normal">{property.title}</span>
              </h2>
              <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {faqItems.map((item, idx) => {
                  const isOpen = Boolean(openFaq[idx])
                  return (
                    <div key={item.q} className="border-t border-border py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaq((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-4 text-left"
                      >
                        <span className="text-sm font-semibold text-foreground">{item.q}</span>
                        <ChevronDown
                          className={`mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-primary" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-sm leading-6 text-muted-foreground">{item.a}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          {/* RIGHT 1/3 STICKY SIDEBAR */}
          <aside className="lg:col-span-1">
            <div className="space-y-4 lg:sticky lg:top-[132px]">
              {/* Primary Price & Actions Card (Desktop) */}
              <div className="hidden rounded-md border border-border bg-card p-5 shadow-sm lg:block">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                      {formatPrice(property.price)}
                    </p>
                    {pricePerSqFt && (
                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {formatPrice(pricePerSqFt)} / sqft
                      </p>
                    )}
                  </div>
                  {daysListed && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                      <Clock className="h-3 w-3" />
                      {daysListed}
                    </span>
                  )}
                </div>

                {/* Synced monthly payment row */}
                <button
                  type="button"
                  onClick={() => scrollToSection("listing-mortgage")}
                  className="mt-3 flex w-full items-center justify-between border-t border-border pt-3 text-sm transition hover:text-primary"
                >
                  <span className="text-muted-foreground">Est. monthly payment</span>
                  <span className="font-semibold tabular-nums text-primary">
                    {formatPrice(monthlyEstimate)}/mo
                  </span>
                </button>

                {/* Action buttons */}
                <div className="mt-4 space-y-2.5">
                  <Button
                    type="button"
                    onClick={handleScheduleTour}
                    className="h-10 w-full rounded-md font-semibold"
                  >
                    <Calendar className="h-4 w-4" />
                    Schedule tour
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAskQuestion}
                    className="h-10 w-full rounded-md font-semibold"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Ask a question
                  </Button>

                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={toggleFavorite}
                      disabled={favoriteBusy}
                      className="h-9 rounded-md px-2 text-xs font-medium"
                      aria-label={isFavorite ? "Remove from saved" : "Save property"}
                    >
                      <Heart
                        className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
                      />
                      <span className="sr-only sm:not-sr-only">
                        {isFavorite ? "Saved" : "Save"}
                      </span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={copyPropertyCode}
                      className="h-9 rounded-md px-2 text-xs font-medium"
                      aria-label="Copy listing ID"
                    >
                      <Hash className="h-4 w-4" />
                      <span>ID</span>
                    </Button>
                    <ShareDropdown
                      title={property.title}
                      url={currentUrl}
                      fullLabel
                      triggerClassName="h-9 w-full rounded-md px-2 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Agent Info & Inquiry Card */}
              <div
                id="listing-contact-card"
                ref={inquiryCardRef}
                className="rounded-md border border-border bg-card p-5 shadow-sm"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Listing Agent
                </p>

                <div className="mt-3 flex items-center gap-3">
                  {property.agent?.avatar ? (
                    <img
                      src={property.agent.avatar}
                      alt={property.agent?.name || "Listing Agent"}
                      className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                      {getInitials(property.agent?.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-foreground">
                      {property.agent?.name || "EstateHub Agent"}
                    </div>
                    <div className="text-xs text-muted-foreground">Licensed Agent</div>
                  </div>
                </div>

                {(property.agent?.phone || property.agent?.email) && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {property.agent?.phone && (
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-md"
                        onClick={() => trackContactSeller(property)}
                      >
                        <a href={`tel:${property.agent.phone}`}>
                          <Phone className="h-3.5 w-3.5" />
                          Call
                        </a>
                      </Button>
                    )}
                    {property.agent?.email && (
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-md"
                        onClick={() => trackContactSeller(property)}
                      >
                        <a href={`mailto:${property.agent.email}?subject=${encodeURIComponent(`Inquiry: ${property.title}`)}`}>
                          <Mail className="h-3.5 w-3.5" />
                          Email
                        </a>
                      </Button>
                    )}
                  </div>
                )}

                <Separator className="my-5" />

                <InquiryForm
                  property={property}
                  propertyId={property.id}
                  propertyTitle={property.title}
                  onSubmitted={() => trackInquirySubmit(property)}
                />
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Properties in City */}
        {similarProperties.length > 0 && (
          <section className="mt-14 border-t border-border pt-10">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Explore nearby</p>
                <h2 className="mt-1">Similar homes in {property.city}</h2>
              </div>
              <Link
                to={`/properties?location=${encodeURIComponent(property.city)}`}
                className="text-sm font-semibold text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similarProperties.map((item) => {
                const thumb = getImageUrl(item?.images?.[0], "f_auto,q_auto,c_fill,w_640,h_420")
                return (
                  <Link
                    key={item.id}
                    to={buildPropertyPath(item)}
                    className="group overflow-hidden rounded-md border border-border bg-card transition hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      <img
                        src={thumb}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-sm bg-background/90 px-2 py-0.5 text-[11px] font-semibold capitalize text-foreground backdrop-blur-xs">
                        {item.property_type}
                      </span>
                    </div>
                    <div className="space-y-1.5 p-4">
                      <p className="text-base font-semibold tabular-nums text-foreground">
                        {formatPrice(item.price)}
                      </p>
                      <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {[item.locality, item.city, item.state].filter(Boolean).join(", ")}
                      </p>
                      <div className="flex items-center gap-3 pt-1 text-xs tabular-nums text-muted-foreground">
                        <span>{item.bedrooms ?? 0} bed</span>
                        <span>·</span>
                        <span>{item.bathrooms ?? 0} bath</span>
                        {item.sq_ft ? (
                          <>
                            <span>·</span>
                            <span>{Number(item.sq_ft).toLocaleString("en-IN")} sqft</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </article>

      {/* Mobile Fixed Bottom CTA Bar (Resider .property-mobile-cta style) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 py-2.5 backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <div className="min-w-0 pr-1">
            <p className="truncate text-sm font-semibold tabular-nums text-foreground">
              {formatPrice(property.price)}
            </p>
            <p className="truncate text-[11px] tabular-nums text-muted-foreground">
              {formatPrice(monthlyEstimate)}/mo est.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={handleScheduleTour}
            className="ml-auto h-9 rounded-md px-3.5 font-semibold"
          >
            <Calendar className="h-3.5 w-3.5" />
            Tour
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAskQuestion}
            className="h-9 rounded-md px-3.5 font-semibold"
          >
            Ask
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleFavorite}
            disabled={favoriteBusy}
            className="h-9 w-9 shrink-0 rounded-md"
            aria-label={isFavorite ? "Remove from saved" : "Save property"}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Tour Scheduling Modal */}
      {showScheduleModal && (
        <ScheduleManager
          mode="modal"
          isOpen={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          property={property}
          onScheduleCreated={() => {}}
        />
      )}
    </div>
  )
}

export default PropertyDetail
