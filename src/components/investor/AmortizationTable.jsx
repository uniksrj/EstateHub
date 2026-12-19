import { formatINR } from "@/utils/formatCurrency";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export function AmortizationTable({ data }) {
  const [expanded, setExpanded] = useState(false);
  if (!data?.length) return null;
  const rows = expanded ? data : data.slice(0, 12);

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Amortization</h3>
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs text-indigo-600">
          {expanded ? 'Show less' : `Show all ${data.length} months`}
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2">Month</th><th>Payment</th>
              <th>Interest</th><th>Principal</th><th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.month} className="border-b last:border-0">
                <td className="py-1.5">{r.month}</td>
                <td>{formatINR(r.payment)}</td>
                <td className="text-red-600">{formatINR(r.interest)}</td>
                <td className="text-green-600">{formatINR(r.principal)}</td>
                <td className="font-mono">{formatINR(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}