import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { formatINR } from '../../utils/formatCurrency';
import { investorService } from '@/services/api';
import { WatchlistButton } from '@/components/investor/WatchlistButton';
import { CapRateBadge } from '@/components/investor/CapRateBadge';
import { YieldBadge } from '@/components/investor/YieldBadge';
import { InvestmentScoreMeter } from '@/components/investor/InvestmentScoreMeter';

export default function Watchlist() {
  const [items, setItems] = useState([]);

  const load = () => investorService.watchlist().then(setItems);
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-bold">Watchlist</h1>

      {items.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
          Your watchlist is empty. Add properties from <Link to="/investor/discover" className="text-indigo-600 underline">Discover</Link>.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map(w => {
            const p = w.property;
            const m = p?.investment_metric;
            return (
              <div key={w.id} className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <Link to={`/investor/analyze/${p.id}`} className="font-semibold hover:underline">{p.title}</Link>
                  <WatchlistButton propertyId={p.id} watchlistId={w.id} isWatched onToggle={() => load()} />
                </div>
                <p className="text-sm text-gray-500">{p.city} · {formatINR(p.price)}</p>
                {m && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <CapRateBadge value={m.cap_rate} />
                    <YieldBadge value={m.gross_yield} />
                    <InvestmentScoreMeter score={m.investment_score} />
                  </div>
                )}
                {w.alert_min_cap_rate && (
                  <p className="mt-2 text-xs text-amber-600">
                    Alert when cap rate ≥ {Number(w.alert_min_cap_rate).toFixed(2)}%
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}