import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { formatINR, formatPercent } from '../../utils/formatCurrency';
import { investorService } from '@/services/api';
import { WatchlistButton } from '@/components/investor/WatchlistButton';
import { KPICard } from '@/components/investor/primitives';
import { CapRateBadge } from '@/components/investor/CapRateBadge';
import { YieldBadge } from '@/components/investor/YieldBadge';
import { InvestmentScoreMeter } from '@/components/investor/InvestmentScoreMeter';
import { CashFlowBreakdown } from '@/components/investor/CashFlowBreakdown';
import { SensitivityGrid } from '@/components/investor/SensitivityGrid';
import { ProjectionChart } from '@/components/investor/ProjectionChart';
import { AmortizationTable } from '@/components/investor/AmortizationTable';

export default function PropertyAnalyzer() {
  const { propertyId } = useParams();
  const [data, setData] = useState(null);
  const [overrides, setOverrides] = useState({
    down_payment_pct: 20, interest_rate: 8.5, loan_tenure_years: 20,
  });

  const load = (o = {}) => investorService.analyze(propertyId, o).then(setData);

  useEffect(() => { load(overrides); }, [propertyId]);

  if (!data) return <div className="p-8">Analyzing…</div>;

  const { property, analysis, market_context } = data;
  const m = analysis.metrics;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{property.title}</h1>
          <p className="text-sm text-gray-500">{property.locality}, {property.city} · {formatINR(property.price)}</p>
        </div>
        <WatchlistButton propertyId={property.id} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KPICard label="Cap Rate"     value={formatPercent(m.cap_rate)} />
        <KPICard label="Gross Yield"  value={formatPercent(m.gross_yield)} />
        <KPICard label="Net Yield"    value={formatPercent(m.net_yield)} />
        <KPICard label="Cash-on-Cash" value={formatPercent(m.cash_on_cash)} />
        <KPICard label="DSCR"         value={m.dscr ? m.dscr.toFixed(2) : '—'} />
      </div>

      <div className="rounded-xl border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-gray-500">Investment Score</p>
            <div className="mt-2"><InvestmentScoreMeter score={m.investment_score} /></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <CapRateBadge value={m.cap_rate} />
            <YieldBadge value={m.gross_yield} />
            <YieldBadge value={m.net_yield} type="net" />
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
              IRR (10y): {m.irr_10yr != null ? formatPercent(m.irr_10yr) : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Assumptions */}
      <div className="rounded-xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-gray-700">Assumptions</h3>
        <div className="grid grid-cols-3 gap-3">
          {['down_payment_pct','interest_rate','loan_tenure_years'].map(k => (
            <label key={k} className="text-xs text-gray-600">
              {k.replace(/_/g,' ')}
              <input type="number" value={overrides[k]}
                onChange={e => setOverrides(prev => ({ ...prev, [k]: Number(e.target.value) }))}
                className="mt-1 w-full rounded border px-2 py-1 text-sm" />
            </label>
          ))}
        </div>
        <button onClick={() => load(overrides)}
          className="mt-3 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
          Recalculate
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CashFlowBreakdown data={analysis.cash_flow_monthly} />
        <SensitivityGrid data={analysis.sensitivity} />
      </div>

      <ProjectionChart data={analysis.projection_10yr} />
      <AmortizationTable data={analysis.amortization} />

      <div className="rounded-xl border bg-white p-5">
        <h3 className="mb-2 text-sm font-semibold text-gray-700">Market Context — {market_context.city}</h3>
        <p className="text-sm text-gray-500">
          {market_context.active_listings} active listings · Median price {formatINR(market_context.median_price, true)}
        </p>
      </div>
    </div>
  );
}