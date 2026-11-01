export function InvestmentScoreMeter({ score }) {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  const color = s >= 75 ? 'bg-green-500' : s >= 50 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-200">
        <div className={`h-full ${color}`} style={{ width: `${s}%` }} />
      </div>
      <span className="text-xs font-semibold text-gray-700">{s}/100</span>
    </div>
  );
}