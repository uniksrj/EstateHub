"use client"

import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { Link, useParams, useSearchParams } from "react-router"
import { Search } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Paginationlink } from "@/components/common/Pagination"
import Seo from "@/components/common/Seo"
import ListingCard from "@/components/property/ListingCard"
import PropertyFilterBar from "@/components/property/PropertyFilterBar"
import { useAuth } from "@/hooks/useAuth"
import { useOffers } from "@/hooks/useOffers"
import { propertiesAPI, userAPI } from "@/services/api"
import { trackContactSeller, trackFavoriteProperty, trackInquirySubmit } from "@/utils/analytics"
import { organizationSchema } from "@/utils/seo"

const ContactSellerDialog = lazy(() => import("@/components/buyer/ContactSellerDialog"))
const ScheduleManager = lazy(() => import("@/components/common/schedule/ScheduleManager"))
const OfferCreationWizard = lazy(() => import("../Dashboard/Buyer/OfferCreationWizard"))

const CATEGORY_TABS = [
  { slug: "", label: "All" },
  { slug: "for-sale", label: "For Sale" },
  { slug: "for-rent", label: "For Rent" },
  { slug: "new", label: "New" },
  { slug: "luxury", label: "Luxury" },
]

const getParamsFilters = (sp) => ({
  search: sp.get("search") || "",
  property_type: sp.get("property_type") || "all",
  min_price: sp.get("min_price") || "",
  max_price: sp.get("max_price") || "",
  bedrooms: sp.get("bedrooms") || "any",
  location: sp.get("location") || "",
})

const PropertyList = () => {
  const { type } = useParams()
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [properties, setProperties] = useState({ data: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("featured")
  const [viewMode, setViewMode] = useState("grid")
  const [savedOverrides, setSavedOverrides] = useState({})

  const [draftSearch, setDraftSearch] = useState(() => searchParams.get("search") || "")
  const [draftLocation, setDraftLocation] = useState(() => searchParams.get("location") || "")

  const [showOfferWizard, setShowOfferWizard] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [showContactDialog, setShowContactDialog] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [openSelect, setOpenSelect] = useState(null)
  const { addNewOffer } = useOffers()

  const filters = useMemo(() => getParamsFilters(searchParams), [searchParams])
  const currentPage = parseInt(searchParams.get("page"), 10) || 1
  const lastPage = properties.last_page || 1
  const totalProperties = properties.total ?? (Array.isArray(properties.data) ? properties.data.length : 0)

  // Keep draft inputs in sync if URL params change externally (e.g., clicking a city breadcrumb or clear button)
  useEffect(() => {
    setDraftSearch(searchParams.get("search") || "")
    setDraftLocation(searchParams.get("location") || "")
  }, [searchParams])

  // Prevent layout shift when Select dropdown opens
  useEffect(() => {
    if (!openSelect) return

    const htmlOverflowY = document.documentElement.style.overflowY
    const bodyOverflowY = document.body.style.overflowY
    const bodyPaddingRight = document.body.style.paddingRight

    const keepPageScrollbarVisible = () => {
      document.documentElement.style.overflowY = "scroll"
      document.body.style.overflowY = "scroll"
      document.body.style.paddingRight = "0px"
    }
    const frame = window.requestAnimationFrame(keepPageScrollbarVisible)
    keepPageScrollbarVisible()

    return () => {
      window.cancelAnimationFrame(frame)
      document.documentElement.style.overflowY = htmlOverflowY
      document.body.style.overflowY = bodyOverflowY
      document.body.style.paddingRight = bodyPaddingRight
    }
  }, [openSelect])

  const fetchProperties = useCallback(async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(searchParams)
      if (type) params.type = type
      const response = await propertiesAPI.getPropertyByType(params)
      setProperties(response.data || { data: [], total: 0 })
    } catch (error) {
      console.error("Error fetching properties:", error)
      setProperties({ data: [], total: 0 })
    } finally {
      setLoading(false)
    }
  }, [searchParams, type])

  useEffect(() => {
    fetchProperties()
  }, [fetchProperties])

  const commitFilters = useCallback(
    (nextFilters, nextPage = 1) => {
      const nextParams = new URLSearchParams()
      Object.entries(nextFilters).forEach(([k, v]) => {
        if (v && v !== "all" && v !== "any") {
          nextParams.set(k, String(v))
        }
      })
      if (nextPage > 1) {
        nextParams.set("page", String(nextPage))
      }
      setSearchParams(nextParams)
    },
    [setSearchParams]
  )

  const handleFilterChange = useCallback(
    (key, value) => {
      commitFilters({ ...filters, [key]: value }, 1)
    },
    [commitFilters, filters]
  )

  const handleMultiFilterChange = useCallback(
    (patch) => {
      commitFilters({ ...filters, ...patch }, 1)
    },
    [commitFilters, filters]
  )

  const handleSubmitSearch = useCallback(() => {
    commitFilters(
      {
        ...filters,
        search: draftSearch.trim(),
        location: draftLocation.trim(),
      },
      1
    )
  }, [commitFilters, filters, draftSearch, draftLocation])

  const clearFilters = useCallback(() => {
    setDraftSearch("")
    setDraftLocation("")
    setSearchParams({})
  }, [setSearchParams])

  const handlePageChange = useCallback(
    (page) => {
      commitFilters(filters, page)
      window.scrollTo({ top: 0, behavior: "smooth" })
    },
    [commitFilters, filters]
  )

  const isPropertySaved = useCallback(
    (property) => {
      if (Object.prototype.hasOwnProperty.call(savedOverrides, property.id)) {
        return savedOverrides[property.id]
      }
      if (!user || !Array.isArray(property.favorites)) return false
      return property.favorites.some((fav) => fav.user_id === user.id && fav.status)
    },
    [savedOverrides, user]
  )

  const handleToggleSave = useCallback(
    async (property) => {
      if (!user) {
        toast.info("Please sign in to save properties")
        return
      }
      const next = !isPropertySaved(property)
      setSavedOverrides((prev) => ({ ...prev, [property.id]: next }))
      try {
        const res = await userAPI.toggleFavorite({ property_id: property.id })
        const confirmed = Boolean(res.data?.is_favorite)
        setSavedOverrides((prev) => ({ ...prev, [property.id]: confirmed }))
        toast.success(confirmed ? "Saved to your favorites" : "Removed from favorites")
        if (confirmed) trackFavoriteProperty(property)
      } catch {
        setSavedOverrides((prev) => ({ ...prev, [property.id]: !next }))
        toast.error("Could not update favorites")
      }
    },
    [isPropertySaved, user]
  )

  const handleContactSeller = (property) => {
    setSelectedProperty(property)
    setShowContactDialog(true)
    trackContactSeller(property)
  }

  const handleScheduleTour = (property) => {
    setSelectedProperty(property)
    setShowScheduleModal(true)
  }

  const handleMakeOffer = (property) => {
    setSelectedProperty(property)
    setShowOfferWizard(true)
  }

  const handleNewOfferSubmit = (property, offerData) => {
    addNewOffer(property, offerData)
    setShowOfferWizard(false)
  }

  const handleNewSchedule = (schedule) => {
    toast.success(`Tour scheduled on ${schedule.date} at ${schedule.time}!`)
  }

  const displayedProperties = useMemo(() => {
    const list = Array.isArray(properties.data) ? [...properties.data] : []
    if (sortBy === "price_asc") {
      return list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))
    }
    if (sortBy === "price_desc") {
      return list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
    }
    if (sortBy === "sqft_desc") {
      return list.sort((a, b) => (Number(b.sq_ft) || 0) - (Number(a.sq_ft) || 0))
    }
    if (sortBy === "newest") {
      return list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    }
    return list
  }, [properties.data, sortBy])

  const pageTitle = type
    ? `${type.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Properties`
    : filters.location
      ? `Homes in ${filters.location}`
      : "Discover Properties"

  const preserveSearchString = searchParams.toString()

  return (
    <div className="listing-page min-h-screen bg-secondary/25">
      <Seo
        title={type ? `${type.replace(/-/g, " ")} Properties` : "Properties"}
        description="Browse homes, apartments, condos, townhouses, and commercial properties on EstateHub India."
        canonicalPath={`/properties${type ? `/${type}` : ""}${currentPage > 1 ? `?page=${currentPage}` : ""}`}
        schema={organizationSchema}
      />

      {/* Centered Page Shell (keeps generous left & right margins) */}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 md:py-10 lg:px-8">
        {/* Compact Editorial Header + Category Segmented Switch */}
        <header className="mb-6 flex flex-col gap-5 md:mb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow mb-1.5">EstateHub India</p>
            <h1 className="text-foreground">{pageTitle}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground md:text-[15px]">
              Browse verified listings and narrow down by price, property type, bedrooms, or neighbourhood.
            </p>
          </div>

          {/* Segmented Category Tabs (All / For Sale / For Rent / New / Luxury) */}
          <nav
            aria-label="Listing categories"
            className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = (type || "") === tab.slug
              const targetPath = `/properties${tab.slug ? `/${tab.slug}` : ""}${
                preserveSearchString ? `?${preserveSearchString}` : ""
              }`
              return (
                <Link
                  key={tab.slug || "all"}
                  to={targetPath}
                  aria-current={isActive ? "page" : undefined}
                  className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </Link>
              )
            })}
          </nav>
        </header>

        {/* Eye-Catchy Resider-Inspired Command Filter Bar */}
        <section aria-label="Property filters" className="mb-7">
          <PropertyFilterBar
            filters={filters}
            draftSearch={draftSearch}
            draftLocation={draftLocation}
            onDraftSearchChange={setDraftSearch}
            onDraftLocationChange={setDraftLocation}
            onFilterChange={handleFilterChange}
            onMultiFilterChange={handleMultiFilterChange}
            onClearFilters={clearFilters}
            onSubmitSearch={handleSubmitSearch}
            totalProperties={totalProperties}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onSelectOpenChange={setOpenSelect}
          />
        </section>

        {/* Listings Grid / List */}
        {loading ? (
          <div
            className={
              viewMode === "list"
                ? "flex flex-col gap-5"
                : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            }
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className={`animate-pulse overflow-hidden rounded-lg border border-border bg-card ${
                  viewMode === "list" ? "grid grid-cols-1 sm:grid-cols-[300px_1fr]" : ""
                }`}
              >
                <div className={viewMode === "list" ? "h-56 bg-muted" : "aspect-[16/11] bg-muted"} />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 rounded bg-muted" />
                  <div className="h-6 w-1/2 rounded bg-muted" />
                  <div className="h-4 w-4/5 rounded bg-muted" />
                  <div className="h-3 w-2/3 rounded bg-muted" />
                  <div className="h-8 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedProperties.length > 0 ? (
          <>
            <div
              className={
                viewMode === "list"
                  ? "flex flex-col gap-5"
                  : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              }
            >
              {displayedProperties.map((property) => (
                <ListingCard
                  key={property.id}
                  property={property}
                  layout={viewMode}
                  isSaved={isPropertySaved(property)}
                  onToggleSave={handleToggleSave}
                  onContactSeller={handleContactSeller}
                  onScheduleTour={handleScheduleTour}
                  onMakeOffer={handleMakeOffer}
                />
              ))}
            </div>

            {lastPage > 1 && (
              <div className="mt-10 flex justify-center">
                <Paginationlink
                  currentPage={currentPage}
                  lastPage={lastPage}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">No matching properties</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
              We couldn't find any listings matching your current filters. Try expanding your price range, clearing the location, or viewing all homes.
            </p>
            <Button className="mt-6 rounded-md px-5 text-sm font-semibold" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}

        {/* Existing Lazy Dialogs */}
        <Suspense fallback={null}>
          {showContactDialog && selectedProperty && (
            <ContactSellerDialog
              property={selectedProperty}
              isOpen={showContactDialog}
              onInquirySubmitted={() => trackInquirySubmit(selectedProperty)}
              onClose={() => {
                setShowContactDialog(false)
                setSelectedProperty(null)
              }}
            />
          )}
          {showScheduleModal && selectedProperty && (
            <ScheduleManager
              mode="modal"
              isOpen={showScheduleModal}
              onClose={() => {
                setShowScheduleModal(false)
                setSelectedProperty(null)
              }}
              property={selectedProperty}
              onScheduleCreated={handleNewSchedule}
            />
          )}
          {showOfferWizard && selectedProperty && (
            <OfferCreationWizard
              property={selectedProperty}
              onClose={() => {
                setShowOfferWizard(false)
                setSelectedProperty(null)
              }}
              onOfferSubmit={handleNewOfferSubmit}
            />
          )}
        </Suspense>
      </div>
    </div>
  )
}

export default PropertyList
