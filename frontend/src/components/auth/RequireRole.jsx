import { Navigate } from 'react-router-dom';
import { getToken, getRole } from '../../auth/session';

/**
 * Route guard. Redirects unauthenticated users to the login page and sends
 * authenticated users who hit the wrong area to their own dashboard.
 *
 * Note: this is a UX guard only — it keeps the wrong UI from rendering. The
 * backend still enforces authorization on every request, which is what
 * actually protects the data.
 */
const RequireRole = ({ role, children }) => {
  const token = getToken();
  const userRole = getRole();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role && userRole !== role) {
    const fallback =
      userRole === 'manager' ? '/manager/dashboard' : '/client/new-appointment';
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default RequireRole;
