import { useState } from 'react';
import { Search } from 'lucide-react';

const inputCls =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none';

export default function InvestmentFilterBar({ onApply, initial = {} }) {
  const [filters, setFilters] = useState({
    city: '', property_type: '', min_cap_rate: '', min_yield: '',
    min_score: '', min_price: '', max_price: '', ...initial,
  });

  const set = (k, v) => setFilters(prev => ({ ...prev, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const cleaned = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v != null)
    );
    onApply(cleaned);
  };

  return (
    <form onSubmit={submit} className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        <input placeholder="City"     className={inputCls} value={filters.city}      onChange={e => set('city', e.target.value)} />
        <input placeholder="Type"     className={inputCls} value={filters.property_type} onChange={e => set('property_type', e.target.value)} />
        <input placeholder="Min Cap %" type="number" className={inputCls} value={filters.min_cap_rate} onChange={e => set('min_cap_rate', e.target.value)} />
        <input placeholder="Min Yield %" type="number" className={inputCls} value={filters.min_yield} onChange={e => set('min_yield', e.target.value)} />
        <input placeholder="Min Score" type="number" className={inputCls} value={filters.min_score} onChange={e => set('min_score', e.target.value)} />
        <input placeholder="Min Price" type="number" className={inputCls} value={filters.min_price} onChange={e => set('min_price', e.target.value)} />
        <button type="submit"
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          <Search className="h-4 w-4" /> Search
        </button>
      </div>
    </form>
  );
}