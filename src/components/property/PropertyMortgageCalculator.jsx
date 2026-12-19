"use client"

import { Calculator } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"

import { calculateMortgage } from "@/components/property/mortgageUtils"

const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)

const TERM_OPTIONS = [10, 15, 20, 25, 30]

const PropertyMortgageCalculator = ({ price, config, onChange }) => {
  const { downPaymentPct, interestRate, termYears } = config
  const result = calculateMortgage(price, downPaymentPct, interestRate, termYears)

  const update = (patch) => onChange({ ...config, ...patch })

  return (
    <div className="rounded-md border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Calculator className="h-3.5 w-3.5" />
            Estimated monthly EMI
          </p>
          <p className="mt-1.5 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
            {formatINR(result.monthlyPayment)}
            <span className="ml-1 text-sm font-normal text-muted-foreground">/mo</span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground sm:text-right">
          Based on {downPaymentPct}% down · {interestRate}% p.a. · {termYears} yrs
        </p>
      </div>

      {/* Breakdown bar */}
      <div className="mt-5 space-y-2.5">
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${Math.max(4, result.principalShare)}%` }}
            title="Principal"
          />
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${result.interestShare}%` }}
            title="Total Interest"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-md bg-muted/60 px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Loan amount
            </span>
            <p className="mt-1 font-semibold tabular-nums text-foreground">{formatINR(result.loanAmount)}</p>
          </div>
          <div className="rounded-md bg-muted/60 px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-accent-foreground/40" />
              Total interest
            </span>
            <p className="mt-1 font-semibold tabular-nums text-foreground">{formatINR(result.totalInterest)}</p>
          </div>
          <div className="rounded-md bg-muted/60 px-3 py-2.5">
            <span className="text-muted-foreground">Down payment</span>
            <p className="mt-1 font-semibold tabular-nums text-foreground">{formatINR(result.downPaymentAmount)}</p>
          </div>
          <div className="rounded-md bg-muted/60 px-3 py-2.5">
            <span className="text-muted-foreground">Total payable</span>
            <p className="mt-1 font-semibold tabular-nums text-foreground">{formatINR(result.totalPayment)}</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="calc-down-pct" className="text-xs font-semibold text-foreground">
              Down payment
            </Label>
            <span className="text-xs font-semibold tabular-nums text-primary">{downPaymentPct}%</span>
          </div>
          <Slider
            id="calc-down-pct"
            min={5}
            max={60}
            step={5}
            value={[downPaymentPct]}
            onValueChange={([val]) => update({ downPaymentPct: val })}
          />
          <p className="text-xs tabular-nums text-muted-foreground">{formatINR(result.downPaymentAmount)}</p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="calc-interest" className="text-xs font-semibold text-foreground">
              Interest rate (% p.a.)
            </Label>
            <span className="text-xs font-semibold tabular-nums text-primary">{interestRate.toFixed(2)}%</span>
          </div>
          <Input
            id="calc-interest"
            type="number"
            min={1}
            max={20}
            step={0.1}
            value={interestRate}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              update({ interestRate: Number.isFinite(v) ? Math.min(Math.max(v, 0), 25) : 0 })
            }}
            className="h-9 bg-background tabular-nums"
          />
        </div>

        <div className="space-y-2.5">
          <Label className="text-xs font-semibold text-foreground">Loan tenure (years)</Label>
          <div className="flex flex-wrap gap-1.5">
            {TERM_OPTIONS.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => update({ termYears: yr })}
                className={`h-9 min-w-[2.5rem] flex-1 rounded-md border px-2 text-xs font-semibold tabular-nums transition ${
                  termYears === yr
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground">
        Estimate is for illustration only and excludes taxes, insurance, stamp duty, and registration fees.
      </p>
    </div>
  )
}

export default PropertyMortgageCalculator
