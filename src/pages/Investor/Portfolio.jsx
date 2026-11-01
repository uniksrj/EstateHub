import { useEffect, useState } from 'react';
import { KPICard } from '../../components/investor/primitives';
import { formatINR, formatPercent } from '../../utils/formatCurrency';
import { investorService } from '@/services/api';
import { PortfolioAllocationChart } from '@/components/charts/invester/charts';

export default function Portfolio() {
  const [data, setData] = useState(null);
  useEffect(() => { investorService.portfolio().then(setData); }, []);
  if (!data) return <div className="p-8">Loading portfolio…</div>;

  const s = data.summary;

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">My Portfolio</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard label="Total Invested"   value={formatINR(s.total_invested, true)} />
        <KPICard label="Portfolio Value"  value={formatINR(s.portfolio_value, true)} />
        <KPICard label="Total Gain/Loss"  value={formatINR(s.total_gain_loss, true)} trend={s.total_gain_loss_pct} />
        <KPICard label="Avg Yield"        value={formatPercent(s.avg_yield)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PortfolioAllocationChart data={data.allocation_by_city} title="By City" />
        <PortfolioAllocationChart data={data.allocation_by_type} title="By Type" />
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold">Assets ({s.assets_count})</h3>
        {data.assets.length === 0 ? (
          <p className="text-sm text-gray-400">No assets yet. Add one from the discovery page.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b text-left text-gray-500">
                <tr>
                  <th className="py-2">Property</th><th>City</th>
                  <th className="text-right">Invested</th>
                  <th className="text-right">Value</th>
                  <th className="text-right">Cap Rate</th>
                  <th className="text-right">Gain/Loss</th>
                </tr>
              </thead>
              <tbody>
                {data.assets.map(a => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-2 truncate max-w-xs">{a.title}</td>
                    <td>{a.city}</td>
                    <td className="text-right">{formatINR(a.purchase_price)}</td>
                    <td className="text-right">{formatINR(a.current_value)}</td>
                    <td className="text-right">{formatPercent(a.cap_rate)}</td>
                    <td className={`text-right ${a.gain_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatINR(a.gain_loss)} ({formatPercent(a.gain_loss_pct)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}