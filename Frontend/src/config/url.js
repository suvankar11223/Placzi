const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);

export const normalizeBaseUrl = (url) => {
  if (!url || typeof url !== "string") {
    return "";
  }
  return url.trim().replace(/\/+$/, "");
};

export const isLocalhostUrl = (url) => {
  const normalized = normalizeBaseUrl(url);
  if (!normalized) {
    return false;
  }
  try {
    const parsed = new URL(normalized);
    return LOCAL_HOSTNAMES.has(parsed.hostname.toLowerCase());
  } catch {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(normalized);
  }
};

export const buildApiBaseUrl = (
  appUrl,
  currentHostname = typeof window !== "undefined" ? window.location.hostname : ""
) => {
  const normalized = normalizeBaseUrl(appUrl);
  if (!normalized) {
    return "/api";
  }

  // Never let a build-time localhost VITE_APP_URL leak onto a public deployed domain
  if (
    currentHostname &&
    !LOCAL_HOSTNAMES.has(currentHostname.toLowerCase()) &&
    isLocalhostUrl(normalized)
  ) {
    return "/api";
  }

  return `${normalized}/api`;
};
