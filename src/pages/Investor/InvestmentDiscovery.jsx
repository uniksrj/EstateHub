import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import InvestmentFilterBar from '../../components/investor/InvestmentFilterBar';
import { formatINR } from '../../utils/formatCurrency';
import { investorService } from '@/services/api';
import { WatchlistButton } from '@/components/investor/WatchlistButton';
import { CapRateBadge } from '@/components/investor/CapRateBadge';
import { YieldBadge } from '@/components/investor/YieldBadge';
import { InvestmentScoreMeter } from '@/components/investor/InvestmentScoreMeter';

export default function InvestmentDiscovery() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = (params = {}) => {
    setLoading(true);
    investorService.discover(params)
      .then(res => { setItems(res.data); setMeta(res); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5 p-6">
      <div>
        <h1 className="text-2xl font-bold">Discover Investments</h1>
        <p className="text-sm text-gray-500">Filter by yield, cap rate, and investment score</p>
      </div>

      <InvestmentFilterBar onApply={load} />

      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
          No investment-friendly properties match your filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map(p => {
            const m = p.investment_metric;
            return (
              <div key={p.id} className="rounded-xl border bg-white shadow-sm">
                <div className="p-5">
                  <div className="mb-2 flex items-start justify-between">
                    <Link to={`/investor/analyze/${p.id}`} className="hover:underline">
                      <h3 className="font-semibold text-gray-900">{p.title}</h3>
                    </Link>
                    <WatchlistButton propertyId={p.id} />
                  </div>
                  <p className="text-sm text-gray-500">{p.locality}, {p.city}</p>
                  <p className="mt-2 text-lg font-bold text-gray-900">{formatINR(p.price)}</p>
                  {m && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <CapRateBadge value={m.cap_rate} />
                      <YieldBadge value={m.gross_yield} />
                      <YieldBadge value={m.net_yield} type="net" />
                    </div>
                  )}
                  {m && <div className="mt-3"><InvestmentScoreMeter score={m.investment_score} /></div>}
                </div>
                <Link to={`/investor/analyze/${p.id}`}
                  className="block border-t px-5 py-3 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50">
                  Analyze ROI →
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(n => (
            <button key={n} onClick={() => load({ page: n })}
              className={`rounded border px-3 py-1 text-sm ${n === meta.current_page ? 'bg-indigo-600 text-white' : ''}`}>
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}