import { formatINR } from "@/utils/formatCurrency";

export function CashFlowBreakdown({ data }) {
  if (!data) return null;
  const rows = [
    { label: 'Gross Rent (after vacancy)', value: data.rent, color: 'text-green-600' },
    { label: 'Operating Expenses',         value: -data.opex, color: 'text-red-600' },
    { label: 'Net Operating Income',       value: data.noi, bold: true },
    { label: 'Debt Service (P&I)',         value: -data.debt_service, color: 'text-red-600' },
    { label: 'Net Cash Flow',              value: data.net, bold: true,
      color: data.net >= 0 ? 'text-green-700' : 'text-red-700' },
  ];
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Monthly Cash Flow</h3>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className={`flex justify-between ${r.bold ? 'border-t pt-2 font-bold' : ''}`}>
            <span className="text-sm text-gray-600">{r.label}</span>
            <span className={`text-sm ${r.color || 'text-gray-800'} ${r.bold ? 'font-bold' : ''}`}>
              {formatINR(Math.abs(r.value))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}