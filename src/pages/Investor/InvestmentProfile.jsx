import { investorService } from '@/services/api';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const input = 'w-full rounded border px-3 py-2 text-sm';

export default function InvestmentProfile() {
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { investorService.profile().then(setProfile); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await investorService.updateProfile(profile);
      setProfile(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <div className="p-8">Loading…</div>;

  const set = (k, v) => setProfile(prev => ({ ...prev, [k]: v }));

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl space-y-5 p-6">
      <h1 className="text-2xl font-bold">Investment Profile</h1>
      <p className="text-sm text-gray-500">
        Drives which properties you get alerts about.
      </p>

      <label className="block">
        <span className="text-sm text-gray-700">Risk Appetite</span>
        <select value={profile.risk_appetite} onChange={e => set('risk_appetite', e.target.value)} className={input}>
          <option value="low">Low</option>
          <option value="moderate">Moderate</option>
          <option value="aggressive">Aggressive</option>
        </select>
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm text-gray-700">Budget Min (₹)</span>
          <input type="number" className={input} value={profile.budget_min ?? ''}
                 onChange={e => set('budget_min', e.target.value)} />
        </label>
        <label className="block">
          <span className="text-sm text-gray-700">Budget Max (₹)</span>
          <input type="number" className={input} value={profile.budget_max ?? ''}
                 onChange={e => set('budget_max', e.target.value)} />
        </label>
        <label className="block">
          <span className="text-sm text-gray-700">Target Cap Rate (%)</span>
          <input type="number" step="0.01" className={input} value={profile.target_cap_rate ?? ''}
                 onChange={e => set('target_cap_rate', e.target.value)} />
        </label>
        <label className="block">
          <span className="text-sm text-gray-700">Target Cash-on-Cash (%)</span>
          <input type="number" step="0.01" className={input} value={profile.target_cash_on_cash ?? ''}
                 onChange={e => set('target_cash_on_cash', e.target.value)} />
        </label>
        <label className="block col-span-2">
          <span className="text-sm text-gray-700">Hold Period (years)</span>
          <input type="number" className={input} value={profile.hold_period_years}
                 onChange={e => set('hold_period_years', Number(e.target.value))} />
        </label>
        <label className="block col-span-2">
          <span className="text-sm text-gray-700">Preferred Cities (comma-separated)</span>
          <input className={input}
                 value={(profile.preferred_cities || []).join(', ')}
                 onChange={e => set('preferred_cities', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
        </label>
      </div>

      <button type="submit" disabled={saving}
        className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
        {saving ? 'Saving…' : 'Save Profile'}
      </button>
    </form>
  );
}