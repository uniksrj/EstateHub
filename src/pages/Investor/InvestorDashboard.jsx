import { useEffect, useState } from 'react';
import { Wallet, TrendingUp, Home, PiggyBank, Percent, Eye } from 'lucide-react';
import { investorService } from '../../services/investorService';
import { KPICard } from '../../components/investor/primitives';
import { PortfolioAllocationChart } from '../../components/investor/charts';
import { formatINR, formatPercent } from '../../utils/formatCurrency';

export default function InvestorDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    investorService.dashboard().then(setData).catch(e => setErr(e.message));
  }, []);

  if (err) return <div className="p-8 text-red-600">Failed to load: {err}</div>;
  if (!data) return <div className="p-8">Loading dashboard…</div>;

  const { summary, portfolio_allocation, top_opportunities, market_snapshot, watchlist_count } = data;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Investor Dashboard</h1>
        <p className="text-sm text-gray-500">Your portfolio at a glance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KPICard label="Total Invested"  value={formatINR(summary.total_invested, true)}  icon={Wallet} />
        <KPICard label="Portfolio Value" value={formatINR(summary.portfolio_value, true)} icon={Home} />
        <KPICard label="Total Gain/Loss" value={formatINR(summary.total_gain_loss, true)}
                 trend={summary.total_gain_loss_pct} icon={TrendingUp} />
        <KPICard label="Annual Cash Flow" value={formatINR(summary.annual_cash_flow, true)} icon={PiggyBank} />
        <KPICard label="Avg Yield" value={formatPercent(summary.avg_yield)} icon={Percent} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PortfolioAllocationChart data={portfolio_allocation.by_city} title="Allocation by City" />
        <PortfolioAllocationChart data={portfolio_allocation.by_type} title="Allocation by Type" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Top Opportunities</h3>
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Eye className="h-3 w-3" /> {watchlist_count} watching
            </span>
          </div>
          {top_opportunities?.length ? (
            <div className="space-y-2">
              {top_opportunities.map(o => (
                <div key={o.id} className="flex items-center justify-between border-b py-2 last:border-0">
                  <span className="text-sm truncate">{o.property?.title}</span>
                  <span className="text-xs font-semibold text-indigo-600">
                    Score: {o.investment_score}
                  </span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-gray-400">No opportunities yet.</p>}
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h3 className="mb-3 text-sm font-semibold">Top Cities</h3>
          {market_snapshot?.length ? market_snapshot.map(c => (
            <div key={c.city} className="flex justify-between border-b py-2 last:border-0">
              <span className="text-sm">{c.city}</span>
              <span className="text-xs text-gray-500">{c.listings} listings</span>
            </div>
          )) : <p className="text-sm text-gray-400">No cities yet.</p>}
        </div>
      </div>
    </div>
  );
}