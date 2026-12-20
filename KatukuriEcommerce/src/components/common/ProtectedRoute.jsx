import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";

/**
 * Guards a group of routes.
 *  - Not logged in           -> redirected to /login
 *  - Logged in, wrong role   -> redirected to /
 *  - allowedRoles omitted    -> any logged-in user can enter
 */
export default function ProtectedRoute({ allowedRoles }) {
  const user = getCurrentUser();
  const location = useLocation();

  if (!user) {
    // remember where they were headed so Login can send them back
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles) {
    // normalise so "admin", "ADMIN" and "ROLE_ADMIN" all match
    const role = String(user.role ?? "").toUpperCase().replace(/^ROLE_/, "");
    const allowed = allowedRoles.map((r) => r.toUpperCase());

    if (!allowed.includes(role)) {
      return <Navigate to="/" replace />;
    }
  }

  return <Outlet />;
}