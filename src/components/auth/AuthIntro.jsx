import { Link } from "react-router-dom";
import BrandMark from "../ui/BrandMark";
import { useTranslation } from "../../hooks/useTranslation";

export default function AuthIntro() {
  const { t } = useTranslation();
  return (
    <section className="auth-intro">
      <Link to="/" className="auth-brand"><BrandMark size={38} variant="onDark" /><span>Kuwenta</span></Link>
      <div className="auth-message">
        <span className="eyebrow">{t("auth.welcome")}</span>
        <h1>{t("onboarding.slide1.title")}, {t("onboarding.slide2.title").toLowerCase()}.</h1>
        <p>{t("onboarding.desc")}</p>
      </div>
      <div className="auth-weave" aria-hidden="true" />
    </section>
  );
}