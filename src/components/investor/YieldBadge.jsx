export function YieldBadge({ value, type = 'gross' }) {
  if (value == null) return <span className="text-gray-400">—</span>;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
      {type === 'gross' ? 'G' : 'N'}: {Number(value).toFixed(2)}%
    </span>
  );
}