import { useState } from "react";
import { authErrorMessage } from "../../lib/authErrors";
import { getAuthRedirectUrl } from "../../lib/authRedirect";
import { ROUTES } from "../../lib/routes";
import { supabase } from "../../lib/supabase";
import { isValidEmail } from "../../lib/validation";
import Button from "../ui/Button";
import PasswordField from "./PasswordField";
import { useTranslation } from "../../hooks/useTranslation";
import { useLanguage } from "../../context/LanguageContext";

export default function LoginForm({ onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const { t } = useTranslation();
  const { language } = useLanguage();

  const validEmail = isValidEmail(email);
  const passwordTooShort = password.length < 8;

  const submit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setAuthError("");
    if (!validEmail || passwordTooShort) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setAuthError(authErrorMessage(error, t("auth.invalidCredentials"), language));
      // On success, AuthContext picks up the session and <Auth/> redirects to "/".
    } catch (err) {
      setAuthError(authErrorMessage(err, t("auth.connectionError"), language));
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setAuthError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: getAuthRedirectUrl(ROUTES.DASHBOARD) },
    });
    if (error) setAuthError(t("auth.connectionError"));
  };

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-heading">
        <h2>{t("auth.welcomeBack")}</h2>
        <p>{t("auth.enterDetails")}</p>
      </div>

      <label className={`field ${submitted && !validEmail ? "field-error" : ""}`}>
        <span>{t("auth.email")}</span>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="maria@email.com"
          autoComplete="email"
        />
        {submitted && !validEmail && <small>{t("auth.invalidEmail")}</small>}
      </label>

      <PasswordField
        value={password}
        onChange={setPassword}
        placeholder={t("auth.password")}
        autoComplete="current-password"
        invalid={submitted && passwordTooShort}
      >
        {submitted && passwordTooShort && <small>{t("auth.invalidCredentials")}</small>}
      </PasswordField>

      <button type="button" className="forgot-link" onClick={() => onSwitch("forgot")}>
        {t("auth.forgotPassword")}
      </button>

      {authError && <p className="auth-error" role="alert">{authError}</p>}

      <Button type="submit" disabled={loading}>
        {loading ? <><span className="spinner" />{t("auth.loading")}</> : t("auth.loginButton")}
      </Button>

      <div className="auth-divider"><span>{t("auth.or")}</span></div>
      <Button variant="ghost" onClick={google}>
        <span className="google-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
            <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
            <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z" />
            <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
        </span>
        {t("auth.googleShort")}
      </Button>

      <p className="auth-switch">
        {t("auth.switchToSignup")} <button type="button" onClick={() => onSwitch("signup")}>{t("auth.signup")}</button>
      </p>
    </form>
  );
}