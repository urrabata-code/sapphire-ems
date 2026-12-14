// Thin wrapper around the Rust commands. The auth token never reaches JavaScript.
import { invoke } from '@tauri-apps/api/core';

export class ApiError extends Error {
  constructor({ status = 0, message = 'Something went wrong.', errors = null } = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
  /** Flattened list of validation messages (or the main message). */
  get messages() {
    if (this.errors && typeof this.errors === 'object') {
      return Object.values(this.errors).flat().filter(Boolean);
    }
    return [this.message];
  }
}

const listeners = new Set();
export const onSessionExpired = (fn) => listeners.add(fn);

async function call(cmd, args) {
  try {
    return await invoke(cmd, args);
  } catch (raw) {
    const err = new ApiError(typeof raw === 'object' && raw ? raw : { message: String(raw) });
    if (err.status === 401 && cmd !== 'login') listeners.forEach((fn) => fn(err));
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

export const login = (login, password) => call('login', { login, password });
export const logout = () => call('logout');
export const hasSession = () => call('has_session');
export const getConfig = () => call('get_config');
export const testConnection = () => call('test_connection');
export const downloadFile = (path, suggestedName) => call('download_file', { path, suggestedName });
export const saveTextFile = (content, suggestedName) => call('save_text_file', { content, suggestedName });
