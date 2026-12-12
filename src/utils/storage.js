export const AUTH_STORAGE_KEY = "skd_auth_user_v1";
export const EXAM_STORAGE_KEY = "skd_exam_session_v1";

export function readSessionJson(key, fallback = null) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeSessionJson(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika storage tidak tersedia atau penuh
  }
}

export function removeSessionKey(key) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Abaikan error akses storage
  }
}

export function navigatePath(path, { replace = false } = {}) {
  if (window.location.pathname === path) return;
  const method = replace ? "replaceState" : "pushState";
  window.history[method]({ path }, "", path);
}
