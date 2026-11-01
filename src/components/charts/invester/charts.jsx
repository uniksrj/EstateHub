import { formatINR, formatPercent } from '@/utils/formatCurrency';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar,
} from 'recharts';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316'];

export function PortfolioAllocationChart({ data, title = 'Allocation' }) {
  if (!data) return null;
  const chartData = Object.entries(data).map(([name, value]) => ({ name, value: Number(value) }));

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">{title}</h3>
      {chartData.length === 0 ? (
        <p className="text-sm text-gray-400">No data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
              {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v) => formatINR(v, true)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function MarketTrendChart({ history = [] }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Price Trend</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={history}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="snapshot_date" tickFormatter={d => d?.slice(5)} />
          <YAxis tickFormatter={v => formatINR(v, true)} />
          <Tooltip formatter={(v) => formatINR(v)} />
          <Line type="monotone" dataKey="median_price_per_sqft" stroke="#6366f1" name="Price/sqft" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RentalYieldHeatmap({ cities = [] }) {
  if (!cities.length) return null;
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Yield by City</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={cities}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="city" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={v => `${v}%`} />
          <Tooltip formatter={(v) => formatPercent(v)} />
          <Bar dataKey="avg_gross_yield" fill="#6366f1" name="Avg Gross Yield" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}