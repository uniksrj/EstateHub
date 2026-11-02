import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import api from '../../services/api';
import { formatINR } from '../../utils/formatCurrency';

export default function InvestmentOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reuses the existing offers endpoint you already built for Buyer
    api.get('/api/buyer/offers')
      .then(r => setOffers(r.data?.offers ?? r.data?.data ?? r.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8">Loading offers…</div>;

  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-bold">Investment Offers</h1>
      {offers.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
          You haven't submitted any offers yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="p-3">Property</th>
                <th>Offer Amount</th>
                <th>Status</th>
                <th>Deal Stage</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {offers.map(o => (
                <tr key={o.id} className="border-t">
                  <td className="p-3">{o.property?.title}</td>
                  <td>{formatINR(o.offer_amount)}</td>
                  <td><span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs">{o.status}</span></td>
                  <td>{o.deal?.current_stage ?? '—'}</td>
                  <td>
                    {o.deal && (
                      <Link to={`/deals/${o.deal.id}`} className="text-indigo-600 hover:underline">
                        View Deal →
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}