import { buildApiBaseUrl, normalizeBaseUrl } from "./url";

const AUTH_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const API_KEY = import.meta.env.VITE_STRAPI_API_KEY;
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const VITE_APP_URL = normalizeBaseUrl(import.meta.env.VITE_APP_URL);
const API_BASE_URL = buildApiBaseUrl(import.meta.env.VITE_APP_URL);

export { AUTH_KEY, API_KEY, GROQ_API_KEY, VITE_APP_URL, API_BASE_URL };
