// Pembungkus fetch: token Bearer otomatis, batas waktu, dan normalisasi error.
import { apiUrl, CONFIG } from "./config.js";
import {
  getToken,
  clearSession,
  saveToken,
  saveUser,
} from "./session.js";

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null, payload = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.payload = payload;
  }
}

let onUnauthorized = null;

// Callback yang dipanggil saat server membalas 401 (token hilang/kedaluwarsa/blacklist).
// Router mendaftarkan pengarah ke #/login?reason=expired.
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

function withTimeout(signal, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("timeout")), ms);
  const original = signal?.addEventListener
    ? signal
    : null;
  if (original) {
    original.addEventListener("abort", () => controller.abort(original.reason), {
      once: true,
    });
  }
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }
  return text;
}

function firstError(payload) {
  if (!payload) return null;
  if (payload.message) return payload.message;
  if (payload.errors) {
    const keys = Object.keys(payload.errors);
    if (keys.length) {
      const list = payload.errors[keys[0]];
      return Array.isArray(list) ? list[0] : String(list);
    }
  }
  return null;
}

function friendlyMessage(payload, status, path = "") {
  // 401 dari halaman login = kredensial salah, bukan sesi kedaluwarsa.
  if (status === 401 && path === "/login") {
    return "Email atau kata sandi tidak cocok. Periksa kembali lalu coba lagi.";
  }
  if (status === 401) {
    return "Sesi berakhir. Silakan masuk kembali.";
  }
  if (status === 403) {
    return "Anda tidak memiliki akses untuk tindakan ini.";
  }
  if (status === 404) {
    return "Data tidak ditemukan.";
  }
  // Pesan backend berbahasa Inggris (Laravel) hanya diterima bila sudah
  // berupa kalimat pendek; selebihnya pakai pesan Indonesia standar.
  const candidate = firstError(payload);
  if (status === 422 && candidate && candidate.length < 140) {
    return candidate;
  }
  switch (status) {
    case 400:
      return "Permintaan tidak valid.";
    case 422:
      return "Ada data yang belum valid. Periksa kembali isian Anda.";
    case 500:
    case 502:
    case 503:
      return "Terjadi kesalahan di server. Coba lagi nanti.";
    default:
      return "Terjadi kesalahan. Silakan coba lagi.";
  }
}

// request(path, { method, body, headers, auth, timeout })
// - body berupa Object → JSON; FormData → multipart; string → dikirim apa adanya.
export async function request(path, options = {}) {
  const {
    method = "GET",
    body = undefined,
    headers = {},
    auth = true,
    timeout = CONFIG.REQUEST_TIMEOUT_MS,
  } = options;

  const finalHeaders = { Accept: "application/json", ...headers };
  let payload = body;

  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  if (
    payload &&
    typeof payload === "object" &&
    !(payload instanceof FormData) &&
    !(payload instanceof URLSearchParams)
  ) {
    finalHeaders["Content-Type"] = "application/json";
    payload = JSON.stringify(payload);
  }

  const { signal, clear } = withTimeout(options.signal, timeout);

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers: finalHeaders,
      body: payload,
      signal,
    });
  } catch (err) {
    clear();
    if (err?.name === "AbortError") {
      throw new ApiError("Koneksi terputus atau permintaan terlalu lama.", {
        status: 0,
      });
    }
    throw new ApiError(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel sedang berjalan.",
      { status: 0 }
    );
  }
  clear();

  const data = await parseBody(response);
  const status = response.status;

  if (status >= 200 && status < 300) {
    return data;
  }

  if (status === 401) {
    const isAuthEndpoint = /^\/(login|register|refresh)$/.test(path);
    if (!isAuthEndpoint) {
      clearSession();
      if (onUnauthorized) onUnauthorized(path);
    }
  }

  const errors = data?.errors || null;
  const message = friendlyMessage(data, status, path);

  throw new ApiError(message, { status, errors, payload: data });
}

// Koleksi endpoint khusus agar pemanggil tetap singkat.
export const api = {
  // Auth
  register: (body) => request("/register", { method: "POST", body, auth: false }),
  login: (body) => request("/login", { method: "POST", body, auth: false }),
  me: () => request("/me"),
  refresh: () => request("/refresh", { method: "POST" }),
  logout: () => request("/logout", { method: "POST" }),

  // Publik
  listMedia: () => request("/media", { auth: false }),
  getMedia: (id) => request(`/media/${id}`, { auth: false }),
  listCategories: () => request("/category", { auth: false }),

  // Admin — kategori
  createCategory: (body) => request("/category", { method: "POST", body }),
  updateCategory: (id, body) => request(`/category/${id}`, { method: "PUT", body }),
  deleteCategory: (id) => request(`/category/${id}`, { method: "DELETE" }),

  // Creator
  createMedia: (formData) =>
    request("/media", { method: "POST", body: formData }),
  // PHP tidak mengurai multipart pada PUT asli, jadi kirim POST + _method=PUT.
  updateMedia: (id, formData) =>
    request(`/media/${id}`, { method: "POST", body: formData }),
  deleteMedia: (id) => request(`/media/${id}`, { method: "DELETE" }),
};

// Login + ambil profil (role) sekaligus; login saja tidak mengembalikan user.
export async function loginFlow(credentials) {
  const auth = await api.login(credentials);
  saveToken(auth.access_token, auth.expires_in);
  const user = await api.me();
  saveUser(user);
  return user;
}

export async function registerFlow(details) {
  const auth = await api.register(details);
  saveToken(auth.access_token, auth.expires_in);
  const user = await api.me();
  saveUser(user);
  return user;
}
