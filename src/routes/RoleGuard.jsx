import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ROLE_IDS = {
  superadmin: 1, admin: 2, agent: 3, broker: 4,
  buyer: 5, seller: 6, investor: 7, renter: 8,
};

export default function RoleGuard({ allowed = [], children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading…</div>;
  if (!user)   return <Navigate to="/login" replace />;

  const ids = allowed.map(a => typeof a === 'number' ? a : ROLE_IDS[a?.toLowerCase()]);
  if (!ids.includes(Number(user.role_id))) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children ?? <Outlet />;
}