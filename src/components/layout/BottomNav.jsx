import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "../../hooks/useTranslation";
import { ROUTES } from "../../lib/routes";
import BrandMark from "../ui/BrandMark";
import Icon from "../ui/Icon";

export default function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isActive = (to) =>
    to === ROUTES.DASHBOARD
      ? pathname === ROUTES.DASHBOARD || pathname === ROUTES.DEBT_SELECT
      : pathname.startsWith(to);

  const tabs = [
    { to: ROUTES.DASHBOARD, label: t("nav.home"), icon: "home" },
    { to: ROUTES.CUSTOMERS, label: t("customers.title"), icon: "users" },
    { to: ROUTES.REPORTS, label: t("reports.title"), icon: "chart" },
    { to: ROUTES.SETTINGS, label: t("settings.title"), icon: "settings" },
  ];

  return (
    <nav className="nav-shell" aria-label={t("common.navigation")}>
      <div className="brand"><BrandMark size={36} /><span>Kuwenta</span></div>
      {tabs.map((tab) => (
        <button
          type="button"
          key={tab.to}
          className={isActive(tab.to) ? "nav-item active" : "nav-item"}
          onClick={() => navigate(tab.to)}
        >
          <Icon name={tab.icon} />
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
