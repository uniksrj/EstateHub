import { formatPercent } from "@/utils/formatCurrency";

export function SensitivityGrid({ data }) {
  if (!data) return null;
  const rows = [
    { label: 'Base Case',     key: 'baseline' },
    { label: 'Rent −10%',     key: 'rent_minus_10' },
    { label: 'Rent +10%',     key: 'rent_plus_10' },
    { label: 'Vacancy +5%',   key: 'vacancy_plus_5' },
    { label: 'Vacancy −5%',   key: 'vacancy_minus_5' },
    { label: 'OpEx +20%',     key: 'opex_plus_20' },
  ];
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Cap Rate Sensitivity</h3>
      <div className="space-y-2">
        {rows.map(r => {
          const val = data[r.key];
          const diff = val - data.baseline;
          return (
            <div key={r.key} className="flex items-center justify-between border-b py-2 last:border-0">
              <span className="text-sm text-gray-600">{r.label}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm">{formatPercent(val)}</span>
                {diff !== 0 && (
                  <span className={`text-xs ${diff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {diff > 0 ? '+' : ''}{diff.toFixed(2)}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}