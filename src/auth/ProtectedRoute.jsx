import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../lib/routes";
import { useAuth } from "./AuthContext";
import { isOnboarded } from "./onboarding";

export default function ProtectedRoute() {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  const onboarded = isOnboarded(session.user.id);
  if (!onboarded && location.pathname !== ROUTES.WELCOME) {
    return <Navigate to={ROUTES.WELCOME} replace />;
  }
  if (onboarded && location.pathname === ROUTES.WELCOME) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
}
