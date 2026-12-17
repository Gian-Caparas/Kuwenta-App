const DEFAULT_PROD_ORIGIN = "https://kuwenta-app-nine.vercel.app";
const ALLOWED_DEV_HOSTS = new Set(["localhost", "127.0.0.1"]);

function resolveBaseOrigin() {
  const configuredAppUrl = import.meta.env.VITE_APP_URL?.trim();
  if (configuredAppUrl) {
    try {
      const parsed = new URL(configuredAppUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Fall through to safe origin resolution.
    }
  }

  if (typeof window !== "undefined") {
    const { origin, hostname, protocol } = window.location;
    if (
      origin === DEFAULT_PROD_ORIGIN ||
      (import.meta.env.DEV && protocol === "http:" && ALLOWED_DEV_HOSTS.has(hostname))
    ) {
      return origin;
    }
  }

  return DEFAULT_PROD_ORIGIN;
}

export function getAuthRedirectUrl(path = "/reset-password") {
  const safePath =
    typeof path === "string" && path.startsWith("/") && !path.startsWith("//")
      ? path
      : "/";
  return new URL(safePath, `${resolveBaseOrigin()}/`).toString();
}
