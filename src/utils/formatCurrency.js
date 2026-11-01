export const formatINR = (value, compact = false) => {
  if (value == null || isNaN(value)) return '—';
  const n = Number(value);
  if (compact) {
    const abs = Math.abs(n);
    if (abs >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
    if (abs >= 1_00_000)    return `₹${(n / 1_00_000).toFixed(2)} L`;
    if (abs >= 1_000)       return `₹${(n / 1_000).toFixed(1)} K`;
    return `₹${n.toFixed(0)}`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(n);
};

export const formatPercent = (value, d = 2) =>
  value == null || isNaN(value) ? '—' : `${Number(value).toFixed(d)}%`;

export const formatNumber = (value, d = 2) =>
  value == null || isNaN(value) ? '—' : Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: d, maximumFractionDigits: d,
  });