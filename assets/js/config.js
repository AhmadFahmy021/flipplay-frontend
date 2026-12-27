// Konfigurasi terpusat FlipPlay.
// Urutan prioritas: window.FLIPPLAY_CONFIG (override manual) > env.js (dari .env) > nilai bawaan.

const DEFAULTS = {
  API_BASE_URL: "http://127.0.0.1:8000/api",
  STORAGE_BASE_URL: "http://127.0.0.1:8000/storage",
  REQUEST_TIMEOUT_MS: 45000,
};

function trimSlashes(value) {
  return String(value || "").replace(/\/+$/, "");
}

const merged = {
  ...DEFAULTS,
  ...(window.FLIPPLAY_ENV || {}),
  ...(window.FLIPPLAY_CONFIG || {}),
};

export const CONFIG = Object.freeze({
  API_BASE_URL: trimSlashes(merged.API_BASE_URL),
  STORAGE_BASE_URL: trimSlashes(merged.STORAGE_BASE_URL),
  REQUEST_TIMEOUT_MS: Number(merged.REQUEST_TIMEOUT_MS) || DEFAULTS.REQUEST_TIMEOUT_MS,
});

export function apiUrl(path) {
  const suffix = String(path || "").startsWith("/") ? path : `/${path}`;
  return `${CONFIG.API_BASE_URL}${suffix}`;
}

// Respons API menyimpan path relatif disk "public" (mis. thumbnails/abc.png).
// Fungsi ini mengubahnya menjadi URL yang bisa dimuat browser.
export function storageUrl(path) {
  if (!path) return "";
  const raw = String(path).trim();
  if (/^(https?:|blob:|data:)/i.test(raw)) return raw;
  const clean = raw.replace(/^\/+/, "").replace(/^storage\//, "");
  return `${CONFIG.STORAGE_BASE_URL}/${clean}`;
}
