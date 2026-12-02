import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export function ProtectedRoute({ allowedRoles = ['admin'] }) {
  const { status, admin } = useSelector((state) => state.auth);
  const location = useLocation();

  if (status === 'checking') {
    return <div className="route-loading">Checking staff session…</div>;
  }
  if (status !== 'authenticated' || !admin) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (!allowedRoles.includes(admin.role)) {
    return <Navigate to={admin.role === 'waiter' ? '/' : '/login'} replace />;
  }
  return <Outlet />;
}
