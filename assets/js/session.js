// Penyimpanan sesi di localStorage: token JWT, profil pengguna, dan role.

const KEY_TOKEN = "fliplay_token";
const KEY_USER = "fliplay_user";
const KEY_ROLE = "fliplay_role";
const KEY_EXPIRES = "fliplay_expires_at";

const listeners = new Set();

function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null || value === undefined || value === "") {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    /* localStorage bisa diblokir mode privat; sesi jadi sementara. */
  }
}

function emit() {
  const snapshot = getSession();
  for (const fn of listeners) fn(snapshot);
}

export function onSessionChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getToken() {
  return read(KEY_TOKEN);
}

export function getUser() {
  const raw = read(KEY_USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getRole() {
  return read(KEY_ROLE) || getUser()?.role || null;
}

export function getSession() {
  const token = getToken();
  const user = getUser();
  return {
    token,
    user,
    role: getRole(),
    isAuthenticated: Boolean(token),
    isCreator: getRole() === "creator",
    isAdmin: getRole() === "admin",
    expiresAt: Number(read(KEY_EXPIRES)) || null,
  };
}

export function saveToken(token, expiresInSeconds) {
  if (!token) return;
  write(KEY_TOKEN, token);
  if (expiresInSeconds) {
    write(KEY_EXPIRES, String(Date.now() + Number(expiresInSeconds) * 1000));
  }
  emit();
}

export function saveUser(user) {
  if (!user) return;
  write(KEY_USER, JSON.stringify(user));
  write(KEY_ROLE, user.role || "");
  emit();
}

export function clearSession() {
  write(KEY_TOKEN, null);
  write(KEY_USER, null);
  write(KEY_ROLE, null);
  write(KEY_EXPIRES, null);
  emit();
}

export function isExpired() {
  const at = Number(read(KEY_EXPIRES));
  return Boolean(at) && Date.now() >= at;
}
