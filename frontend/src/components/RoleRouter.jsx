import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Redirects users to their role-specific home page.
 * Consumer -> /home
 * Shopkeeper -> /shopkeeper
 * Admin -> /admin
 * Unauthenticated -> /home (public browse)
 */
export default function RoleRouter() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/home" replace />;

  switch (user?.role) {
    case "shopkeeper":
      return <Navigate to="/shopkeeper" replace />;
    case "admin":
      return <Navigate to="/admin" replace />;
    default:
      return <Navigate to="/home" replace />;
  }
}
