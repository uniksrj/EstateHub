export function CapRateBadge({ value }) {
  if (value == null) return <span className="text-gray-400">—</span>;
  const v = Number(value);
  const cls = v >= 6 ? 'bg-green-100 text-green-700'
           : v >= 4 ? 'bg-amber-100 text-amber-700'
                    : 'bg-red-100 text-red-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {v.toFixed(2)}%
    </span>
  );
}