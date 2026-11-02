import { useEffect, useState } from 'react';
import { investorService } from '@/services/api';
import { RentalYieldHeatmap, MarketTrendChart } from '@/components/charts/invester/charts';

export default function MarketAnalytics() {
  const [top, setTop] = useState([]);
  const [city, setCity] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => { investorService.market().then(d => setTop(d.top_cities || [])); }, []);
  useEffect(() => { if (city) investorService.market({ city }).then(setDetail); }, [city]);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Market Insights</h1>

      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-600">Select city:</label>
        <select value={city} onChange={e => setCity(e.target.value)}
          className="rounded border px-3 py-1.5 text-sm">
          <option value="">— pick —</option>
          {top.map(c => <option key={c.city} value={c.city}>{c.city} ({c.listings})</option>)}
        </select>
      </div>

      <RentalYieldHeatmap cities={top} />

      {detail && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <p className="text-xs text-gray-500">Active Listings</p>
              <p className="text-2xl font-bold">{detail.active_listings}</p>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <p className="text-xs text-gray-500">Median Price</p>
              <p className="text-2xl font-bold">₹{Number(detail.median_price).toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <p className="text-xs text-gray-500">Avg Days on Market</p>
              <p className="text-2xl font-bold">{detail.avg_days_on_market}</p>
            </div>
          </div>
          <MarketTrendChart history={detail.history} />
        </>
      )}
    </div>
  );
}