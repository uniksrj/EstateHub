import { investorService } from '@/services/api';
import { useState } from 'react';
import { toast } from 'sonner';

const input = 'w-full rounded border px-3 py-2 text-sm';

export default function InvestorReports() {
  const [type, setType] = useState('portfolio');
  const [format, setFormat] = useState('csv');
  const [city, setCity] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const payload = { type, format };
      if (type === 'market')   payload.city = city;
      if (type === 'property') payload.property_id = Number(propertyId);

      const data = await investorService.exportReport(payload);

      if (format === 'csv' && data instanceof Blob) {
        const url = URL.createObjectURL(data);
        const a = document.createElement('a');
        a.href = url;
        a.download = `investor-${type}-report.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        toast.success('Report generated — check your console / download in backend queue.');
        console.log(data);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Export failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 p-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <p className="text-sm text-gray-500">Export portfolio, market, or single-property reports.</p>

      <label className="block">
        <span className="text-sm text-gray-700">Report Type</span>
        <select className={input} value={type} onChange={e => setType(e.target.value)}>
          <option value="portfolio">My Portfolio</option>
          <option value="market">Market — City</option>
          <option value="property">Single Property</option>
        </select>
      </label>

      <label className="block">
        <span className="text-sm text-gray-700">Format</span>
        <select className={input} value={format} onChange={e => setFormat(e.target.value)}>
          <option value="csv">CSV</option>
          <option value="pdf">PDF</option>
        </select>
      </label>

      {type === 'market' && (
        <label className="block">
          <span className="text-sm text-gray-700">City</span>
          <input className={input} value={city} onChange={e => setCity(e.target.value)} />
        </label>
      )}
      {type === 'property' && (
        <label className="block">
          <span className="text-sm text-gray-700">Property ID</span>
          <input className={input} type="number" value={propertyId}
                 onChange={e => setPropertyId(e.target.value)} />
        </label>
      )}

      <button onClick={run} disabled={busy}
        className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
        {busy ? 'Generating…' : 'Export Report'}
      </button>
    </div>
  );
}