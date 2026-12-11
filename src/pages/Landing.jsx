import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import BrandMark from "../components/ui/BrandMark";
import Icon from "../components/ui/Icon";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { useTranslation } from "../hooks/useTranslation";
import { ROUTES } from "../lib/routes";

const FEATURES = [
  { icon: "wallet", titleKey: "landing.feat1Title", descKey: "landing.feat1Desc", tone: "green" },
  { icon: "bell", titleKey: "landing.feat2Title", descKey: "landing.feat2Desc", tone: "amber" },
  { icon: "chart", titleKey: "landing.feat3Title", descKey: "landing.feat3Desc", tone: "green" },
  { icon: "cloud", titleKey: "landing.feat4Title", descKey: "landing.feat4Desc", tone: "amber" },
];

const STEPS = [
  { number: "1", titleKey: "landing.step1Title", descKey: "landing.step1Desc" },
  { number: "2", titleKey: "landing.step2Title", descKey: "landing.step2Desc" },
  { number: "3", titleKey: "landing.step3Title", descKey: "landing.step3Desc" },
];

const PREVIEW_CUSTOMERS = [
  { initials: "AR", name: "Aling Rosa", amount: "₱1,450", status: "overdue", tagKey: "landing.previewOverdueTag" },
  { initials: "MJ", name: "Mang Jun", amount: "₱680", status: "active", tagKey: "landing.previewActiveTag" },
  { initials: "AL", name: "Ate Liza", amount: "₱0", status: "paid", tagKey: "landing.previewPaidTag" },
];

export default function Landing() {
  const { session } = useAuth();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { darkMode, setDarkMode } = useTheme();

  const toggleLanguage = () => {
    setLanguage(language === "filipino" ? "english" : "filipino");
  };

  return (
    <div className="landing-page">
      <header className="landing-nav-wrap">
        <div className="landing-container landing-nav">
          <Link to={ROUTES.LANDING} className="landing-brand">
            <BrandMark size={36} />
            <span>Kuwenta</span>
          </Link>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="landing-util-btn"
              onClick={toggleLanguage}
              aria-label={t("settings.language")}
              title={t("settings.language")}
            >
              {language === "filipino" ? "EN" : "FIL"}
            </button>
            <button
              type="button"
              className="landing-util-btn landing-icon-btn"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={t("settings.darkMode")}
              title={t("settings.darkMode")}
            >
              <Icon name={darkMode ? "sun" : "moon"} size={18} />
            </button>
            {session ? (
              <Link to={ROUTES.DASHBOARD} className="button button-primary landing-nav-cta">
                {t("landing.nav.dashboard")}
              </Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN} className="landing-link-btn">
                  {t("landing.nav.signIn")}
                </Link>
                <Link to={ROUTES.SIGNUP} className="button button-primary landing-nav-cta">
                  {t("landing.nav.signUp")}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <span className="eyebrow">{t("landing.eyebrow")}</span>
              <h1>{t("landing.heroTitle")}</h1>
              <p className="landing-hero-desc">{t("landing.heroDesc")}</p>

              <div className="landing-cta-group">
                {session ? (
                  <Link to={ROUTES.DASHBOARD} className="button button-primary landing-cta-btn">
                    <span>{t("landing.nav.dashboard")}</span>
                    <Icon name="chevron" size={18} />
                  </Link>
                ) : (
                  <>
                    <Link to={ROUTES.SIGNUP} className="button button-primary landing-cta-btn">
                      <span>{t("landing.ctaPrimary")}</span>
                      <Icon name="chevron" size={18} />
                    </Link>
                    <Link to={ROUTES.LOGIN} className="button button-ghost landing-cta-btn">
                      <span>{t("landing.ctaSecondary")}</span>
                    </Link>
                  </>
                )}
              </div>

              <div className="landing-pills">
                <span><Icon name="check" size={15} />{t("landing.pillFree")}</span>
                <span><Icon name="cloud" size={15} />{t("landing.pillCloud")}</span>
                <span><Icon name="users" size={15} />{t("landing.pillBilingual")}</span>
              </div>
            </div>

            <div className="landing-preview-wrap" aria-hidden="true">
              <div className="landing-preview-glow" />
              <div className="landing-preview-card">
                <div className="landing-preview-top">
                  <div className="landing-preview-store">
                    <BrandMark size={28} />
                    <div>
                      <strong>{t("landing.previewStore")}</strong>
                      <small>Kuwenta</small>
                    </div>
                  </div>
                  <span className="landing-preview-dot" />
                </div>

                <div className="landing-preview-balance">
                  <div>
                    <span>{t("landing.previewBalance")}</span>
                    <strong>₱4,250</strong>
                  </div>
                  <div className="coin-stack landing-coin-stack">
                    <i /><i /><i />
                  </div>
                </div>

                <div className="landing-preview-stats">
                  <div className="landing-preview-stat paid">
                    <span className="mini-icon"><Icon name="check" size={16} /></span>
                    <div>
                      <small>{t("landing.previewPaid")}</small>
                      <strong>₱1,850</strong>
                    </div>
                  </div>
                  <div className="landing-preview-stat overdue">
                    <span className="mini-icon"><Icon name="bell" size={16} /></span>
                    <div>
                      <small>{t("landing.previewOverdue")}</small>
                      <strong>2</strong>
                    </div>
                  </div>
                </div>

                <div className="landing-preview-list">
                  <div className="landing-preview-list-head">
                    <span>{t("landing.previewSuki")}</span>
                    <span>3</span>
                  </div>
                  {PREVIEW_CUSTOMERS.map((customer) => (
                    <div key={customer.name} className="landing-preview-row">
                      <span className="landing-preview-avatar">{customer.initials}</span>
                      <div className="landing-preview-row-info">
                        <strong>{customer.name}</strong>
                        <small className={`landing-tag ${customer.status}`}>
                          {t(customer.tagKey)}
                        </small>
                      </div>
                      <b className={customer.status === "paid" ? "paid-text" : "debt-text"}>
                        {customer.amount}
                      </b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="landing-container">
            <div className="weave landing-weave" aria-hidden="true" />
          </div>
        </section>

        <section className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <span className="eyebrow">{t("landing.featuresEyebrow")}</span>
              <h2>{t("landing.featuresTitle")}</h2>
              <p>{t("landing.featuresDesc")}</p>
            </div>

            <div className="landing-features-grid">
              {FEATURES.map((item) => (
                <article key={item.titleKey} className="landing-feature-card card-lift">
                  <div className={`landing-feature-icon ${item.tone}`}>
                    <Icon name={item.icon} size={22} />
                  </div>
                  <h3>{t(item.titleKey)}</h3>
                  <p>{t(item.descKey)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section landing-steps-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <span className="eyebrow">{t("landing.stepsEyebrow")}</span>
              <h2>{t("landing.stepsTitle")}</h2>
            </div>

            <div className="landing-steps-grid">
              {STEPS.map((step) => (
                <div key={step.number} className="landing-step-card">
                  <span className="landing-step-num">{step.number}</span>
                  <h3>{t(step.titleKey)}</h3>
                  <p>{t(step.descKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section landing-cta-section">
          <div className="landing-container">
            <div className="landing-cta-banner">
              <div className="landing-cta-banner-copy">
                <span className="eyebrow">{t("landing.ctaBannerEyebrow")}</span>
                <h2>{t("landing.ctaBannerTitle")}</h2>
                <p>{t("landing.ctaBannerDesc")}</p>
              </div>
              <div className="landing-cta-banner-actions">
                {session ? (
                  <Link to={ROUTES.DASHBOARD} className="button button-secondary landing-cta-btn">
                    <span>{t("landing.nav.dashboard")}</span>
                    <Icon name="chevron" size={18} />
                  </Link>
                ) : (
                  <>
                    <Link to={ROUTES.SIGNUP} className="button button-secondary landing-cta-btn">
                      <span>{t("landing.ctaPrimary")}</span>
                      <Icon name="chevron" size={18} />
                    </Link>
                    <Link to={ROUTES.LOGIN} className="button landing-banner-ghost">
                      <span>{t("landing.ctaSecondary")}</span>
                    </Link>
                  </>
                )}
              </div>
              <div className="auth-weave" aria-hidden="true" />
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <BrandMark size={28} />
            <span>{t("landing.footerNote")}</span>
          </div>
          <div className="landing-footer-links">
            {session ? (
              <Link to={ROUTES.DASHBOARD}>{t("landing.nav.dashboard")}</Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN}>{t("landing.nav.signIn")}</Link>
                <Link to={ROUTES.SIGNUP}>{t("landing.nav.signUp")}</Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
