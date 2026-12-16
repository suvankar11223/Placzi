export const normalizeBaseUrl = (url) => {
  if (!url || typeof url !== "string") {
    return "";
  }
  return url.trim().replace(/\/+$/, "");
};

export const buildApiBaseUrl = (appUrl) => {
  const normalized = normalizeBaseUrl(appUrl);
  return normalized ? `${normalized}/api` : "/api";
};
