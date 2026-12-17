import { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useTranslation } from "../../hooks/useTranslation";
import { authErrorMessage } from "../../lib/authErrors";
import { getAuthRedirectUrl } from "../../lib/authRedirect";
import { ROUTES } from "../../lib/routes";
import { supabase } from "../../lib/supabase";
import Button from "../ui/Button";
import Icon from "../ui/Icon";

const RESEND_COOLDOWN_SECONDS = 60;

export default function AuthSuccess({ kind, email, onBack }) {
  const [resent, setResent] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const { t } = useTranslation();
  const { language } = useLanguage();

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const resend = async () => {
    if (sending || cooldown > 0 || !email) return;
    setSending(true);
    setError("");
    try {
      const { error: resendError } =
        kind === "signup"
          ? await supabase.auth.resend({
              type: "signup",
              email,
              options: { emailRedirectTo: getAuthRedirectUrl(ROUTES.DASHBOARD) },
            })
          : await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: getAuthRedirectUrl(ROUTES.RESET_PASSWORD),
            });

      if (resendError) {
        setError(authErrorMessage(resendError, t("auth.connectionError"), language));
        return;
      }

      setResent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(authErrorMessage(err, t("auth.connectionError"), language));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="auth-success">
      <div className="success-check"><Icon name="check" size={38} /></div>
      <span className="eyebrow">{t("success.check")}</span>
      <h2>
        {kind === "signup"
          ? t("success.signupTitle")
          : t("success.resetTitle")}
      </h2>
      <p>
        {t("success.sentTo", { email })}
        {kind === "signup" ? t("success.tapToStart") : t("success.openToReset")}
      </p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <Button onClick={onBack}>{kind === "signup" ? t("success.goToLogin") : t("success.backToLogin")}</Button>
      <button
        type="button"
        className="resend-link"
        onClick={resend}
        disabled={sending || cooldown > 0}
      >
        {cooldown > 0
          ? `${t("success.resent")} (${cooldown}s)`
          : resent
            ? t("success.resend")
            : t("success.resend")}
      </button>
    </div>
  );
}
