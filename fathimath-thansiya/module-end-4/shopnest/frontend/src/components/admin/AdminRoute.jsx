import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Spinner from "../Spinner";
import ErrorState from "../ErrorState";

/**
 * Guards the admin area: a signed-out visitor is sent to the login page and
 * a signed-in shopper is told the area is for admins only.
 */
export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page container page--state">
        <Spinner label="Checking your access" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="page container page--state">
        <ErrorState
          title="Admins only"
          message="This dashboard is reserved for ShopNest administrators."
        />
      </div>
    );
  }

  return children;
}
