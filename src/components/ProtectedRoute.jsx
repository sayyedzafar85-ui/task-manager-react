import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ adminOnly = false }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/projects" replace />;
  }
  return <Outlet />;
}

export function GuestRoute() {
  const { user } = useAuth();
  return user ? <Navigate to="/projects" replace /> : <Outlet />;
}
