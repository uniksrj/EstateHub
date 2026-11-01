import { useState } from 'react';
import { formatINR, formatPercent } from '../../utils/formatCurrency';
import { investorService } from '@/services/api';

export default function CompareInvestments() {
  const [ids, setIds] = useState('');
  const [data, setData] = useState(null);

  const run = () => {
    const list = ids.split(',').map(s => Number(s.trim())).filter(Boolean);
    if (list.length < 2 || list.length > 4) return alert('Enter 2–4 property IDs, comma-separated');
    investorService.compare(list).then(setData);
  };

  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-bold">Compare Investments</h1>
      <div className="flex gap-2">
        <input
          placeholder="Enter property IDs (e.g. 1,2,3)"
          value={ids} onChange={e => setIds(e.target.value)}
          className="flex-1 rounded border px-3 py-2 text-sm" />
        <button onClick={run} className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
          Compare
        </button>
      </div>

      {data && (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="p-3">Metric</th>
                {data.comparisons.map(c => (
                  <th key={c.property.id} className="p-3">{c.property.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Price',       c => formatINR(c.property.price)],
                ['City',        c => c.property.city],
                ['Cap Rate',    c => formatPercent(c.analysis.metrics.cap_rate)],
                ['Gross Yield', c => formatPercent(c.analysis.metrics.gross_yield)],
                ['Cash-on-Cash',c => formatPercent(c.analysis.metrics.cash_on_cash)],
                ['DSCR',        c => c.analysis.metrics.dscr?.toFixed(2) ?? '—'],
                ['Score',       c => c.analysis.metrics.investment_score],
              ].map(([label, fn]) => (
                <tr key={label} className="border-t">
                  <td className="p-3 font-medium text-gray-700">{label}</td>
                  {data.comparisons.map(c => (
                    <td key={c.property.id} className="p-3">{fn(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}