"use client"

import { useState } from "react"
import {
  ArrowUpDown,
  Bed,
  Building2,
  ChevronDown,
  Home,
  IndianRupee,
  Landmark,
  LayoutGrid,
  List,
  MapPin,
  Search,
  SlidersHorizontal,
  Store,
  Warehouse,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const PROPERTY_TYPE_OPTIONS = [
  { value: "all", label: "All Types", icon: LayoutGrid },
  { value: "house", label: "House", icon: Home },
  { value: "apartment", label: "Apartment", icon: Building2 },
  { value: "condo", label: "Condo", icon: Warehouse },
  { value: "townhouse", label: "Townhouse", icon: Home },
  { value: "villa", label: "Villa", icon: Landmark },
  { value: "commercial", label: "Commercial", icon: Store },
]

const BEDROOM_OPTIONS = [
  { value: "any", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
]

const PRICE_PRESETS = [
  { label: "Under ₹50L", min: "", max: "5000000" },
  { label: "₹50L – ₹1Cr", min: "5000000", max: "10000000" },
  { label: "₹1Cr – ₹2Cr", min: "10000000", max: "20000000" },
  { label: "₹2Cr – ₹5Cr", min: "20000000", max: "50000000" },
  { label: "₹5Cr+", min: "50000000", max: "" },
]

const formatShortINR = (raw) => {
  const n = Number(raw)
  if (!Number.isFinite(n) || n <= 0) return ""
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(n % 10000000 === 0 ? 0 : 1)}Cr`
  if (n >= 100000) return `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L`
  return `₹${n.toLocaleString("en-IN")}`
}

const getPriceLabel = (min, max) => {
  const minText = formatShortINR(min)
  const maxText = formatShortINR(max)
  if (minText && maxText) return `${minText} – ${maxText}`
  if (minText) return `${minText}+`
  if (maxText) return `Up to ${maxText}`
  return "Price"
}

const PropertyFilterBar = ({
  filters,
  draftSearch,
  draftLocation,
  onDraftSearchChange,
  onDraftLocationChange,
  onFilterChange,
  onMultiFilterChange,
  onClearFilters,
  onSubmitSearch,
  totalProperties,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onSelectOpenChange,
}) => {
  const [priceOpen, setPriceOpen] = useState(false)
  const [bedsOpen, setBedsOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const hasPriceFilter = Boolean(filters.min_price || filters.max_price)
  const hasBedsFilter = filters.bedrooms && filters.bedrooms !== "any"
  const hasTypeFilter = filters.property_type && filters.property_type !== "all"

  const activeCount = [
    Boolean(filters.search?.trim()),
    Boolean(filters.location?.trim()),
    hasTypeFilter,
    hasPriceFilter,
    hasBedsFilter,
  ].filter(Boolean).length

  const activeChips = [
    filters.search?.trim() && {
      key: "search",
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => {
        onDraftSearchChange("")
        onFilterChange("search", "")
      },
    },
    filters.location?.trim() && {
      key: "location",
      label: `Location: ${filters.location.trim()}`,
      onRemove: () => {
        onDraftLocationChange("")
        onFilterChange("location", "")
      },
    },
    hasTypeFilter && {
      key: "property_type",
      label: PROPERTY_TYPE_OPTIONS.find((t) => t.value === filters.property_type)?.label || filters.property_type,
      onRemove: () => onFilterChange("property_type", "all"),
    },
    hasPriceFilter && {
      key: "price",
      label: getPriceLabel(filters.min_price, filters.max_price),
      onRemove: () => onMultiFilterChange({ min_price: "", max_price: "" }),
    },
    hasBedsFilter && {
      key: "bedrooms",
      label: `${filters.bedrooms}+ beds`,
      onRemove: () => onFilterChange("bedrooms", "any"),
    },
  ].filter(Boolean)

  return (
    <div className="space-y-4">
      {/* MAIN FLOATING COMMAND FILTER BAR */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmitSearch()
        }}
        className="rounded-xl border border-border bg-card p-2 shadow-md shadow-[#17382D]/[0.05] ring-1 ring-black/[0.02] transition focus-within:border-primary/40 focus-within:shadow-lg focus-within:shadow-[#17382D]/[0.08]"
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-0">
          {/* Search input */}
          <div className="relative flex min-w-0 flex-[1.35] items-center rounded-lg bg-secondary/50 px-3 lg:rounded-none lg:bg-transparent lg:px-3.5">
            <Search className="h-4 w-4 shrink-0 text-primary" />
            <input
              type="text"
              value={draftSearch}
              onChange={(e) => onDraftSearchChange(e.target.value)}
              placeholder="Search title, neighbourhood, or address..."
              aria-label="Search properties"
              className="h-11 w-full min-w-0 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {draftSearch && (
              <button
                type="button"
                onClick={() => {
                  onDraftSearchChange("")
                  onFilterChange("search", "")
                }}
                aria-label="Clear search"
                className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="hidden h-7 w-px shrink-0 bg-border lg:block" aria-hidden="true" />

          {/* Location input */}
          <div className="relative flex min-w-0 flex-1 items-center rounded-lg bg-secondary/50 px-3 lg:rounded-none lg:bg-transparent lg:px-3.5">
            <MapPin className="h-4 w-4 shrink-0 text-primary" />
            <input
              type="text"
              value={draftLocation}
              onChange={(e) => onDraftLocationChange(e.target.value)}
              placeholder="City, state, or zip..."
              aria-label="Filter by location"
              className="h-11 w-full min-w-0 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {draftLocation && (
              <button
                type="button"
                onClick={() => {
                  onDraftLocationChange("")
                  onFilterChange("location", "")
                }}
                aria-label="Clear location"
                className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="hidden h-7 w-px shrink-0 bg-border lg:block" aria-hidden="true" />

          {/* Popovers + Filters Button Row */}
          <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-1.5 lg:pl-2">
            {/* Price Popover */}
            <Popover open={priceOpen} onOpenChange={setPriceOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition lg:flex-none ${
                    hasPriceFilter
                      ? "border-primary/40 bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-secondary lg:border-transparent lg:bg-transparent lg:hover:bg-secondary"
                  }`}
                >
                  <IndianRupee className="h-3.5 w-3.5 opacity-80" />
                  <span className="tabular-nums">{getPriceLabel(filters.min_price, filters.max_price)}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 space-y-4 rounded-xl border-border p-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">Price range</p>
                  {hasPriceFilter && (
                    <button
                      type="button"
                      onClick={() => onMultiFilterChange({ min_price: "", max_price: "" })}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {/* Quick presets */}
                <div className="flex flex-wrap gap-1.5">
                  {PRICE_PRESETS.map((preset) => {
                    const isSelected =
                      String(filters.min_price || "") === preset.min &&
                      String(filters.max_price || "") === preset.max
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          onMultiFilterChange({ min_price: preset.min, max_price: preset.max })
                        }
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-secondary/50 text-foreground hover:bg-secondary"
                        }`}
                      >
                        {preset.label}
                      </button>
                    )
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="filter-pop-min" className="text-xs text-muted-foreground">
                      Min (₹)
                    </Label>
                    <Input
                      id="filter-pop-min"
                      type="number"
                      min={0}
                      placeholder="No min"
                      value={filters.min_price}
                      onChange={(e) => onFilterChange("min_price", e.target.value)}
                      className="h-9 tabular-nums"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="filter-pop-max" className="text-xs text-muted-foreground">
                      Max (₹)
                    </Label>
                    <Input
                      id="filter-pop-max"
                      type="number"
                      min={0}
                      placeholder="No max"
                      value={filters.max_price}
                      onChange={(e) => onFilterChange("max_price", e.target.value)}
                      className="h-9 tabular-nums"
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  className="w-full rounded-md"
                  onClick={() => setPriceOpen(false)}
                >
                  Apply price
                </Button>
              </PopoverContent>
            </Popover>

            {/* Beds Popover */}
            <Popover open={bedsOpen} onOpenChange={setBedsOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition lg:flex-none ${
                    hasBedsFilter
                      ? "border-primary/40 bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-secondary lg:border-transparent lg:bg-transparent lg:hover:bg-secondary"
                  }`}
                >
                  <Bed className="h-3.5 w-3.5 opacity-80" />
                  <span>{hasBedsFilter ? `${filters.bedrooms}+ Beds` : "Beds"}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 space-y-3 rounded-xl border-border p-4 shadow-xl">
                <p className="text-sm font-semibold text-foreground">Bedrooms</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {BEDROOM_OPTIONS.map((opt) => {
                    const active = (filters.bedrooms || "any") === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onFilterChange("bedrooms", opt.value)
                          setBedsOpen(false)
                        }}
                        className={`h-9 rounded-md border text-xs font-semibold transition ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground hover:bg-secondary"
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </PopoverContent>
            </Popover>

            {/* More Filters Modal Trigger */}
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(true)}
              className={`h-10 gap-2 rounded-lg px-3.5 text-sm font-semibold ${
                activeCount > 0 ? "border-primary/40 bg-accent/60 text-accent-foreground" : ""
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
              {activeCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold tabular-nums text-primary-foreground">
                  {activeCount}
                </span>
              )}
            </Button>

            {/* Submit button */}
            <Button
              type="submit"
              className="h-10 gap-1.5 rounded-lg px-5 text-sm font-semibold shadow-sm"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
            </Button>
          </div>
        </div>
      </form>

      {/* EYE-CATCHY PROPERTY TYPE ICON PILL STRIP */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {PROPERTY_TYPE_OPTIONS.map((item) => {
          const active = (filters.property_type || "all") === item.value
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onFilterChange("property_type", item.value)}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition ${
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* RESULTS COUNT, ACTIVE CHIPS, SORT & VIEW TOGGLE */}
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-1 text-sm text-muted-foreground">
            <span className="font-semibold tabular-nums text-foreground">{totalProperties}</span>{" "}
            {totalProperties === 1 ? "property" : "properties"} found
          </p>

          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground transition hover:border-primary/50"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 opacity-80" />
            </button>
          ))}

          {activeChips.length > 1 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            <Select
              value={sortBy}
              onValueChange={onSortChange}
              onOpenChange={(open) => onSelectOpenChange?.(open ? "sort" : null)}
            >
              <SelectTrigger className="h-9 w-[168px] rounded-md bg-card text-xs font-medium">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured first</SelectItem>
                <SelectItem value="newest">Newest listed</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="sqft_desc">Largest sq ft</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div
            className="inline-flex h-9 items-center rounded-md border border-border bg-card p-0.5"
            role="group"
            aria-label="Layout view"
          >
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              className={`flex h-7.5 w-8 items-center justify-center rounded-sm transition ${
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              className={`flex h-7.5 w-8 items-center justify-center rounded-sm transition ${
                viewMode === "list"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* RESIDER-STYLE ALL FILTERS DIALOG */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl border-border p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-border px-6 py-4 text-left">
            <DialogTitle className="text-lg font-semibold">Filters</DialogTitle>
            <DialogDescription className="tabular-nums">
              {totalProperties} {totalProperties === 1 ? "property" : "properties"} matching current criteria
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 px-6 py-5">
            {/* Property Type Tile Grid (Resider .filter-type-grid inspired) */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Property Type
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {PROPERTY_TYPE_OPTIONS.map((item) => {
                  const active = (filters.property_type || "all") === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onFilterChange("property_type", item.value)}
                      className={`flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition ${
                        active
                          ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary/30"
                          : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary/60"
                      }`}
                    >
                      <item.icon className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-xs font-semibold">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Price range */}
            <div className="space-y-3 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Price Range (INR)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRICE_PRESETS.map((preset) => {
                  const isSelected =
                    String(filters.min_price || "") === preset.min &&
                    String(filters.max_price || "") === preset.max
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onMultiFilterChange({ min_price: preset.min, max_price: preset.max })
                      }
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-secondary/60 text-foreground hover:bg-secondary"
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="modal-min-price" className="text-xs">Minimum price (₹)</Label>
                  <Input
                    id="modal-min-price"
                    type="number"
                    min={0}
                    placeholder="No minimum"
                    value={filters.min_price}
                    onChange={(e) => onFilterChange("min_price", e.target.value)}
                    className="h-10 tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="modal-max-price" className="text-xs">Maximum price (₹)</Label>
                  <Input
                    id="modal-max-price"
                    type="number"
                    min={0}
                    placeholder="No maximum"
                    value={filters.max_price}
                    onChange={(e) => onFilterChange("max_price", e.target.value)}
                    className="h-10 tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Bedrooms */}
            <div className="space-y-2.5 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Bedrooms
              </p>
              <div className="grid grid-cols-5 gap-2">
                {BEDROOM_OPTIONS.map((opt) => {
                  const active = (filters.bedrooms || "any") === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onFilterChange("bedrooms", opt.value)}
                      className={`h-10 rounded-md border text-sm font-semibold transition ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:bg-secondary"
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Search & Location */}
            <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="modal-search" className="text-xs">Keyword</Label>
                <Input
                  id="modal-search"
                  placeholder="Title or keyword..."
                  value={draftSearch}
                  onChange={(e) => onDraftSearchChange(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="modal-location" className="text-xs">Location</Label>
                <Input
                  id="modal-location"
                  placeholder="City, state, or zip..."
                  value={draftLocation}
                  onChange={(e) => onDraftLocationChange(e.target.value)}
                  className="h-10"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="flex-row items-center justify-between border-t border-border bg-secondary/40 px-6 py-4 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onClearFilters()
                setModalOpen(false)
              }}
            >
              Reset all
            </Button>
            <Button
              type="button"
              onClick={() => {
                onSubmitSearch()
                setModalOpen(false)
              }}
              className="rounded-md px-5"
            >
              Show {totalProperties} {totalProperties === 1 ? "property" : "properties"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PropertyFilterBar
