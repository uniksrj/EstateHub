import { formatINR } from "@/utils/formatCurrency";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ProjectionChart({ data }) {
  if (!data?.length) return null;
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">10-Year Projection</h3>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="year" tickFormatter={y => `Y${y}`} />
          <YAxis tickFormatter={v => formatINR(v, true)} />
          <Tooltip formatter={(v) => formatINR(v)} labelFormatter={y => `Year ${y}`} />
          <Legend />
          <Area type="monotone" dataKey="equity" stroke="#6366f1" fill="#c7d2fe" name="Equity" />
          <Area type="monotone" dataKey="cumulative_cash_flow" stroke="#10b981" fill="#d1fae5" name="Cumulative Cash Flow" />
          <Area type="monotone" dataKey="property_value" stroke="#f59e0b" fill="#fef3c7" name="Property Value" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}