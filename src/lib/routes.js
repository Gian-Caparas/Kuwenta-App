export const ROUTES = {
  // Public
  LANDING: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  AUTH_LEGACY: "/auth",

  // Authenticated
  WELCOME: "/welcome",
  DASHBOARD: "/dashboard",
  DEBT_SELECT: "/debt/select",
  CUSTOMERS: "/customers",
  CUSTOMER_NEW: "/customers/new",
  REPORTS: "/reports",
  SETTINGS: "/settings",
};

export const customerPath = (id) => `/customers/${id}`;
export const customerEditPath = (id) => `/customers/${id}/edit`;
export const customerDebtPath = (id) => `/customers/${id}/debt`;
export const customerPaymentPath = (id) => `/customers/${id}/payment`;
export const customerPaymentSuccessPath = (id, amount) =>
  `/customers/${id}/payment/success?amount=${encodeURIComponent(amount)}`;
export const customerReminderPath = (id) => `/customers/${id}/reminder`;
