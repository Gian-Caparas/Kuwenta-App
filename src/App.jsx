import { Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import CustomerLayout from "./components/layout/CustomerLayout";
import { LoadingState } from "./components/ui/StateScreen";
import { ROUTES } from "./lib/routes";
import AddCustomer from "./pages/AddCustomer";
import AddDebt from "./pages/AddDebt";
import Auth from "./pages/Auth";
import CustomerDetail from "./pages/CustomerDetail";
import Customers from "./pages/Customers";
import EditCustomer from "./pages/EditCustomer";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Onboarding from "./pages/Onboarding";
import PaymentSuccess from "./pages/PaymentSuccess";
import RecordPayment from "./pages/RecordPayment";
import Reminder from "./pages/Reminder";
import Reports from "./pages/Reports";
import ResetPassword from "./pages/ResetPassword";
import SelectCustomer from "./pages/SelectCustomer";
import Settings from "./pages/Settings";

function LegacyAuthRedirect() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");
  if (mode === "signup") return <Navigate to={ROUTES.SIGNUP} replace />;
  if (mode === "forgot") return <Navigate to={ROUTES.FORGOT_PASSWORD} replace />;
  return <Navigate to={ROUTES.LOGIN} replace />;
}

export default function App() {
  const { session, loading, recovery, authLinkError, finishRecovery } = useAuth();

  if (loading) return <LoadingState text="Sandali lang..." />;
  if (recovery) return <ResetPassword done={finishRecovery} />;
  if (authLinkError) return <Auth authLinkError={authLinkError} />;

  return (
    <Routes>
      {/* Public */}
      <Route path={ROUTES.LANDING} element={<Landing />} />
      <Route path={ROUTES.LOGIN} element={<Auth initialView="login" />} />
      <Route path={ROUTES.SIGNUP} element={<Auth initialView="signup" />} />
      <Route path={ROUTES.FORGOT_PASSWORD} element={<Auth initialView="forgot" />} />
      <Route path={ROUTES.AUTH_LEGACY} element={<LegacyAuthRedirect />} />
      <Route
        path={ROUTES.RESET_PASSWORD}
        element={
          session || recovery ? (
            <ResetPassword done={finishRecovery} />
          ) : (
            <Navigate to={ROUTES.LOGIN} replace />
          )
        }
      />

      {/* Logged-in only */}
      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.WELCOME} element={<Onboarding />} />

        <Route element={<AppLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<Home />} />
          <Route path={ROUTES.DEBT_SELECT} element={<SelectCustomer />} />

          <Route path={ROUTES.CUSTOMERS}>
            <Route index element={<Customers />} />
            <Route path="new" element={<AddCustomer />} />
            <Route path=":id" element={<CustomerLayout />}>
              <Route index element={<CustomerDetail />} />
              <Route path="edit" element={<EditCustomer />} />
              <Route path="debt" element={<AddDebt />} />
              <Route path="payment" element={<RecordPayment />} />
              <Route path="payment/success" element={<PaymentSuccess />} />
              <Route path="reminder" element={<Reminder />} />
            </Route>
          </Route>

          <Route path={ROUTES.REPORTS} element={<Reports />} />
          <Route path={ROUTES.SETTINGS} element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={session ? ROUTES.DASHBOARD : ROUTES.LANDING} replace />} />
    </Routes>
  );
}
