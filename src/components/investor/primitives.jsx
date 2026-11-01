export function KPICard({ label, value, trend, trendLabel, icon: Icon, accent = 'indigo' }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        </div>
        {Icon && (
          <div className={`rounded-lg bg-${accent}-50 p-2 text-${accent}-600`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {trend != null && (
        <div className="mt-3 flex items-center gap-1 text-sm">
          <span className={trend >= 0 ? 'text-green-600' : 'text-red-600'}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(2)}%
          </span>
          <span className="text-gray-500">{trendLabel || 'vs last month'}</span>
        </div>
      )}
    </div>
  );
}


