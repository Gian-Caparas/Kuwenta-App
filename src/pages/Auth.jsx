import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AuthIntro from "../components/auth/AuthIntro";
import AuthSuccess from "../components/auth/AuthSuccess";
import ForgotForm from "../components/auth/ForgotForm";
import LoginForm from "../components/auth/LoginForm";
import SignupForm from "../components/auth/SignupForm";
import Icon from "../components/ui/Icon";
import { useTranslation } from "../hooks/useTranslation";
import { ROUTES } from "../lib/routes";

const VIEW_TO_ROUTE = {
  login: ROUTES.LOGIN,
  signup: ROUTES.SIGNUP,
  forgot: ROUTES.FORGOT_PASSWORD,
};

export default function Auth({ initialView = "login", authLinkError = null }) {
  const { session } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState(initialView); // "login" | "signup" | "forgot" | "success"
  const [successKind, setSuccessKind] = useState("signup");
  const [email, setEmail] = useState("");

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  // Already logged in (including right after a successful login): return to requested route or dashboard.
  if (session) {
    const from = location.state?.from;
    const destination =
      from && from.pathname && from.pathname !== ROUTES.LANDING
        ? `${from.pathname}${from.search || ""}${from.hash || ""}`
        : ROUTES.DASHBOARD;
    return <Navigate to={destination} replace />;
  }

  const switchView = (nextView) => {
    setView(nextView);
    const nextRoute = VIEW_TO_ROUTE[nextView];
    if (nextRoute && location.pathname !== nextRoute) {
      navigate(nextRoute, { replace: true, state: location.state });
    }
  };

  const showSuccess = (kind, address) => {
    setSuccessKind(kind);
    setEmail(address);
    setView("success");
  };

  return (
    <main className="auth-page">
      <AuthIntro />

      <section className="auth-panel">
        <div className="auth-card">
          {(view === "login" || view === "signup") && (
            <div className="auth-tabs" role="tablist" aria-label={t("auth.or")}>
              <button
                type="button"
                role="tab"
                aria-selected={view === "login"}
                className={view === "login" ? "active" : ""}
                onClick={() => switchView("login")}
              >
                {t("auth.login")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "signup"}
                className={view === "signup" ? "active" : ""}
                onClick={() => switchView("signup")}
              >
                {t("auth.signup")}
              </button>
            </div>
          )}

          {authLinkError && (
            <p className="auth-error" role="alert">
              {authLinkError === "otp_expired"
                ? t("auth.resetLinkExpired")
                : t("auth.authLinkInvalid")}
            </p>
          )}

          {view === "login" && <LoginForm onSwitch={switchView} />}
          {view === "signup" && (
            <SignupForm onSwitch={switchView} onSuccess={(address) => showSuccess("signup", address)} />
          )}
          {view === "forgot" && (
            <ForgotForm onSwitch={switchView} onSuccess={(address) => showSuccess("forgot", address)} />
          )}
          {view === "success" && (
            <AuthSuccess kind={successKind} email={email} onBack={() => switchView("login")} />
          )}
        </div>

        <div className="signal-note">
          <Icon name="cloud" size={18} />
          <span>{t("auth.signalNote")}</span>
        </div>
      </section>
    </main>
  );
}
