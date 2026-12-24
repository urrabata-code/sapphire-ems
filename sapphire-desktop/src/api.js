// One API layer for both apps:
//  - Desktop (Tauri): calls Rust commands; the bearer token lives only in Rust memory.
//  - Web (served by Laravel at /app): same-origin fetch with an httpOnly session cookie + CSRF token.
import { invoke } from '@tauri-apps/api/core';

export const isDesktop = typeof window !== 'undefined' && !!window.__TAURI_INTERNALS__;
const WEB_BASE = '/api/v1';

export class ApiError extends Error {
  constructor({ status = 0, message = 'Something went wrong.', errors = null } = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
  /** Flattened list of validation messages (or the main message). */
  get messages() {
    if (this.errors && typeof this.errors === 'object') {
      const list = Object.entries(this.errors).filter(([k]) => k !== 'detail').flatMap(([, v]) => v).filter(Boolean);
      if (list.length) return list;
    }
    return [this.message];
  }
}

const listeners = new Set();
export const onSessionExpired = (fn) => listeners.add(fn);

// ------------------------------------------------------------------ web transport
function xsrf() {
  const m = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}
async function ensureCsrf() {
  if (!xsrf()) await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' });
}
async function webFetch(method, path, body = null, query = null, { raw = false } = {}) {
  const url = new URL(WEB_BASE + path, location.origin);
  if (query) Object.entries(query).forEach(([k, v]) => { if (v !== '' && v != null) url.searchParams.set(k, v); });
  if (method !== 'GET') await ensureCsrf();
  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' ? { 'X-XSRF-TOKEN': xsrf() } : {}) },
      body: body && method !== 'GET' ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw { status: 0, message: 'Cannot reach the Sapphire API. Check your internet connection and try again.', errors: { detail: [String(e)] } };
  }
  if (raw && res.ok) return res;
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 419) throw { status: 401, message: 'Your session has expired. Please sign in again.' };
  throw { status: res.status, message: data.message || `Request failed (${res.status}).`, errors: data.errors || null };
}
function browserDownload(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  return name;
}
const web = {
  api_request: ({ method, path, body, query }) => webFetch(method, path, body, query),
  public_request: ({ method, path, body }) => webFetch(method, path, body),
  login: ({ login, password }) => webFetch('POST', '/auth/login', { login, password, session: true }),
  logout: () => webFetch('POST', '/auth/logout').catch(() => null),
  has_session: async () => { try { await webFetch('GET', '/auth/me'); return true; } catch { return false; } },
  get_config: () => ({ api_base_url: location.origin + WEB_BASE }),
  test_connection: () => webFetch('GET', '/health'),
  download_file: async ({ path, suggestedName }) => browserDownload(await (await webFetch('GET', path, null, null, { raw: true })).blob(), suggestedName),
  save_text_file: ({ content, suggestedName }) => browserDownload(new Blob([content], { type: 'text/plain;charset=utf-8' }), suggestedName),
  show_notification: ({ title, body, link, icon }) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const n = new Notification(title, { body, icon, tag: `sapphire-${title}-${body}`.slice(0, 120) });
    n.onclick = () => { window.focus(); if (link) location.hash = link; n.close(); };
  },
};

async function call(cmd, args = {}) {
  try {
    return isDesktop ? await invoke(cmd, args) : await web[cmd](args);
  } catch (raw) {
    const err = new ApiError(typeof raw === 'object' && raw ? raw : { message: String(raw) });
    if (err.status === 401 && cmd !== 'login' && cmd !== 'has_session') listeners.forEach((fn) => fn(err));
    throw err;
  }
}

export const api = (method, path, body = null, query = null) => {
  const q = query ? Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, String(v)])) : null;
  return call('api_request', { method, path, body, query: q });
};
export const get = (path, query) => api('GET', path, null, query);
export const post = (path, body = {}) => api('POST', path, body);
export const put = (path, body = {}) => api('PUT', path, body);
export const patch = (path, body = {}) => api('PATCH', path, body);
export const del = (path) => api('DELETE', path);
/** Endpoints that work without signing in (forgot / reset password, self-registration). */
export const publicPost = (path, body = {}) => call('public_request', { method: 'POST', path, body });
export const publicGet = (path) => call('public_request', { method: 'GET', path, body: null });

export const login = (login, password) => call('login', { login, password });
export const logout = () => call('logout');
export const hasSession = () => call('has_session');
export const getConfig = () => call('get_config');
export const testConnection = () => call('test_connection');
/** Desktop only: switch API server (saved; signs out). */
export const setApiBaseUrl = (url) => call('set_api_base_url', { url });
export const downloadFile = (path, suggestedName) => call('download_file', { path, suggestedName });
export const saveTextFile = (content, suggestedName) => call('save_text_file', { content, suggestedName });
/** Windows toast (desktop app) or browser pop-up (web app). */
export const showNativeNotification = (title, body, link, icon) => call('show_notification', { title, body, link, icon });
