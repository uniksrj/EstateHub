"use client"

import { useMemo, useState } from "react"
import { Link } from "react-router"
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Home,
  KeyRound,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import Seo from "@/components/common/Seo"
import { organizationSchema } from "@/utils/seo"

const CONTACT_EMAIL = "info@estatehub.business"
const CONTACT_PHONE_DISPLAY = "1-161 (378-2831)"
const CONTACT_PHONE_HREF = "tel:+11613782831"
const OFFICE_ADDRESS = "12G Chives market, Sarabbha Nagar, Ludhiana, Punjab 141001"
const OFFICE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICE_ADDRESS)}`

const INQUIRY_TOPICS = [
  { value: "buying", label: "Buying", icon: Home },
  { value: "selling", label: "Selling", icon: Building2 },
  { value: "renting", label: "Renting", icon: KeyRound },
  { value: "valuation", label: "Valuation", icon: TrendingUp },
  { value: "general", label: "General", icon: MessageSquare },
]

const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
]

const NEXT_STEPS = [
  {
    step: "01",
    title: "We review your note",
    desc: "Your request goes directly to our local property desk — never a generic queue.",
  },
  {
    step: "02",
    title: "Advisor reaches out",
    desc: "A specialist connects via your preferred channel within one business day.",
  },
  {
    step: "03",
    title: "Tour or valuation booked",
    desc: "We line up private viewings, market comps, or listing next steps around your schedule.",
  },
]

const CONTACT_FAQS = [
  {
    q: "How quickly will an advisor respond?",
    a: "Most inquiries receive a personal reply within 4–6 business hours, and always within 24 hours.",
  },
  {
    q: "Can I schedule a virtual walkthrough?",
    a: "Yes. Mention virtual tour in your message and our team can host a live video walkthrough on your preferred slot.",
  },
  {
    q: "Do you assist sellers with property valuation?",
    a: "Select Valuation above and share your locality and property size. Our advisors prepare a free market benchmark.",
  },
  {
    q: "Can I visit the Ludhiana office without an appointment?",
    a: "Walk-ins are welcome during business hours, though booking ahead ensures the right specialist is available.",
  },
]

const checkIsOfficeOpen = () => {
  const now = new Date()
  const day = now.getDay() // 0 = Sun, 6 = Sat
  const hour = now.getHours() + now.getMinutes() / 60
  if (day >= 1 && day <= 5) return hour >= 9 && hour < 18
  return hour >= 10 && hour < 16
}

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    topic: "buying",
    preferredMethod: "email",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [openFaq, setOpenFaq] = useState({ 0: true })

  const isOfficeOpen = useMemo(() => checkIsOfficeOpen(), [])

  const handleCopy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} copied to clipboard`)
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}`)
    }
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.firstName.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in your name, email, and message.")
      return
    }
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setSubmitted(true)
      toast.success("Message received! Our team will reach out shortly.")
    }, 350)
  }

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      topic: "buying",
      preferredMethod: "email",
      message: "",
    })
    setSubmitted(false)
  }

  const selectedTopicLabel =
    INQUIRY_TOPICS.find((t) => t.value === formData.topic)?.label || "General"

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Contact Us"
        description="Get in touch with EstateHub India for buying, selling, renting, or property valuation support."
        canonicalPath="/contact"
        schema={organizationSchema}
      />

      {/* ARCHITECTURAL DARK HERO WITH TEXTURED PHOTO BACKDROP */}
      <section className="contact-dark-surface relative overflow-hidden bg-[#17382D] pb-24 pt-16 text-white sm:pb-28 sm:pt-20">
        {/* Subtle background photography */}
        <img
          src="/modern-loft-interior.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.18]"
        />
        {/* Deep forest-green gradient scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#17382D]/90 via-[#17382D]/82 to-[#17382D]"
        />
        {/* Blueprint grid overlay */}
        <div aria-hidden="true" className="contact-hero-grid pointer-events-none absolute inset-0" />
        {/* Soft decorative ambient glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#3A7D62]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#E4EDE7]/10 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D1FAE5] backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              We're here to help
            </span>

            <h1 className="mt-5 text-white">
              Let's find your next address.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Whether you're buying your first home, listing a property, or exploring local market value, our advisory team is ready to guide every step.
            </p>

            {/* Quick service highlight strip */}
            <div className="mx-auto mt-9 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { value: "< 24h", label: "Avg. response" },
                { value: "7 days", label: "Weekly support" },
                { value: "Direct", label: "Local advisors" },
                { value: "Free", label: "Initial consult" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-white/15 bg-white/[0.07] px-3 py-3 backdrop-blur-xs"
                >
                  <p className="text-lg font-semibold tabular-nums text-white">{item.value}</p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-white/70">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING CONTACT CHANNEL CARDS (overlaps hero edge for depth) */}
      <section className="contact-dot-bg relative pb-16 sm:pb-20">
        <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="-mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Phone card */}
            <div className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-md shadow-[#17382D]/[0.06] transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Phone className="h-5 w-5" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Call Us
              </p>
              <a
                href={CONTACT_PHONE_HREF}
                className="mt-1 text-base font-semibold tabular-nums text-foreground transition hover:text-primary"
              >
                {CONTACT_PHONE_DISPLAY}
              </a>
              <p className="mt-1 text-xs text-muted-foreground">Direct line to our desk</p>
            </div>

            {/* Email card */}
            <div className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-md shadow-[#17382D]/[0.06] transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Mail className="h-5 w-5" />
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT_EMAIL, "Email")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email Us
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-1 truncate text-sm font-semibold text-foreground transition hover:text-primary sm:text-[15px]"
              >
                {CONTACT_EMAIL}
              </a>
              <p className="mt-1 text-xs text-muted-foreground">Share listings or docs anytime</p>
            </div>

            {/* Visit Office card */}
            <div className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-md shadow-[#17382D]/[0.06] transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <MapPin className="h-5 w-5" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Visit Office
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground sm:text-[15px]">
                Sarabbha Nagar, Ludhiana
              </p>
              <a
                href={OFFICE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Get directions
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Business Hours card */}
            <div className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-md shadow-[#17382D]/[0.06] transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Clock className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isOfficeOpen ? "bg-primary" : "bg-muted-foreground"
                    }`}
                  />
                  {isOfficeOpen ? "Open now" : "Closed"}
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Business Hours
              </p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
                Mon–Fri: 9 AM – 6 PM
              </p>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                Sat–Sun: 10 AM – 4 PM
              </p>
            </div>
          </div>

          {/* MAIN SPLIT: FORM + OFFICE/TIMELINE */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT: CONTACT FORM CARD */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-border bg-card p-6 shadow-md shadow-[#17382D]/[0.04] sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h2 className="mt-5 text-foreground">Message received!</h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                      Thank you, <span className="font-semibold text-foreground">{formData.firstName}</span>. Our advisory team will review your{" "}
                      <span className="font-semibold text-foreground">{selectedTopicLabel.toLowerCase()}</span> inquiry and follow up via{" "}
                      <span className="font-semibold text-foreground">{formData.preferredMethod}</span> at{" "}
                      <span className="font-semibold text-foreground">{formData.email}</span>.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                      <Button type="button" onClick={resetForm} className="rounded-md px-5">
                        Send another message
                      </Button>
                      <Button asChild type="button" variant="outline" className="rounded-md px-5">
                        <a
                          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                            `${selectedTopicLabel} Inquiry - ${formData.firstName} ${formData.lastName}`.trim()
                          )}&body=${encodeURIComponent(formData.message)}`}
                        >
                          Open in email app
                        </a>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="border-b border-border pb-5">
                      <p className="eyebrow">Send a message</p>
                      <h2 className="mt-1.5 text-foreground">Tell us how we can help</h2>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        Fill out the details below and a local specialist will get back to you within 24 hours.
                      </p>
                    </div>

                    {/* Interactive Topic Pills */}
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        I'm interested in
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {INQUIRY_TOPICS.map((topic) => {
                          const active = formData.topic === topic.value
                          return (
                            <button
                              key={topic.value}
                              type="button"
                              onClick={() => handleChange("topic", topic.value)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                                active
                                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                  : "border-border bg-secondary/50 text-foreground hover:border-primary/40 hover:bg-secondary"
                              }`}
                            >
                              <topic.icon className="h-3.5 w-3.5" />
                              <span>{topic.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Name fields */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => handleChange("firstName", e.target.value)}
                          placeholder="Sukhbir"
                          required
                          className="h-11 bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => handleChange("lastName", e.target.value)}
                          placeholder="Singh"
                          className="h-11 bg-background"
                        />
                      </div>
                    </div>

                    {/* Email & Phone */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                          placeholder="sukhbir@example.com"
                          required
                          className="h-11 bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          placeholder="+91 98765 43210"
                          className="h-11 bg-background"
                        />
                      </div>
                    </div>

                    {/* Preferred contact channel */}
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Preferred way to reach you
                      </Label>
                      <div className="inline-flex flex-wrap gap-2">
                        {CONTACT_METHODS.map((method) => {
                          const active = formData.preferredMethod === method.value
                          return (
                            <button
                              key={method.value}
                              type="button"
                              onClick={() => handleChange("preferredMethod", method.value)}
                              className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition ${
                                active
                                  ? "border-primary bg-accent text-accent-foreground"
                                  : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                              }`}
                            >
                              {method.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => handleChange("message", e.target.value)}
                        placeholder="Share preferred localities, budget, timeline, or any questions about a property..."
                        required
                        rows={5}
                        className="bg-background"
                      />
                    </div>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                        Your details stay private with our team.
                      </p>
                      <Button
                        type="submit"
                        disabled={submitting}
                        className="h-11 gap-2 rounded-md px-7 font-semibold shadow-sm"
                      >
                        <Send className="h-4 w-4" />
                        <span>{submitting ? "Sending..." : "Send Message"}</span>
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* RIGHT: OFFICE SHOWCASE & TIMELINE */}
            <div className="space-y-6 lg:col-span-5">
              {/* Visual Head Office Card */}
              <div className="overflow-hidden rounded-xl border border-border bg-card shadow-md shadow-[#17382D]/[0.04]">
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  <img
                    src="/luxury-family-home-exterior.jpg"
                    alt="EstateHub India Head Office"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17382D]/85 via-[#17382D]/25 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <span className="inline-block rounded-sm bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest backdrop-blur-xs">
                      Head Office
                    </span>
                    <p className="mt-1.5 text-lg font-semibold leading-snug">
                      Ludhiana, Punjab
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Sarabbha Nagar Studio</p>
                      <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                        {OFFICE_ADDRESS}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <Button asChild size="sm" className="flex-1 rounded-md">
                      <a href={OFFICE_MAPS_URL} target="_blank" rel="noopener noreferrer">
                        Open in Maps
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(OFFICE_ADDRESS, "Address")}
                      className="flex-1 rounded-md"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy address
                    </Button>
                  </div>
                </div>
              </div>

              {/* Dark Forest-Green "What Happens Next?" Card */}
              <div className="contact-dark-surface relative overflow-hidden rounded-xl bg-[#17382D] p-6 text-white shadow-md shadow-[#17382D]/15 sm:p-7">
                <div
                  aria-hidden="true"
                  className="contact-hero-grid pointer-events-none absolute inset-0 opacity-70"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[#3A7D62]/30 blur-2xl"
                />

                <div className="relative z-10">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D1FAE5]">
                    What happens next?
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-white">
                    Simple, personal follow-through
                  </h3>

                  <ol className="mt-5 space-y-4">
                    {NEXT_STEPS.map((item) => (
                      <li key={item.step} className="flex gap-3.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/25 bg-white/10 text-xs font-bold tabular-nums text-[#D1FAE5]">
                          {item.step}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">{item.title}</p>
                          <p className="mt-0.5 text-xs leading-5 text-white/75">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 border-t border-white/15 pt-4">
                    <Link
                      to="/properties"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D1FAE5] transition hover:text-white"
                    >
                      Browse available properties
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK FAQ STRIP */}
      <section className="border-t border-border bg-background py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Quick answers</p>
              <h2 className="mt-1 text-foreground">Before you reach out</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Need something specific? Send us a message above.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
            {CONTACT_FAQS.map((faq, idx) => {
              const isOpen = Boolean(openFaq[idx])
              return (
                <div key={faq.q} className="border-t border-border py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 text-left"
                  >
                    <span className="text-sm font-semibold text-foreground">{faq.q}</span>
                    <ChevronDown
                      className={`mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-primary" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm leading-6 text-muted-foreground">{faq.a}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
