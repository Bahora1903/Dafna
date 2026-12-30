import { translations } from '../data/translations';

const RAW_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
export const API_ORIGIN = RAW_BASE;
export const API_V1_BASE = `${RAW_BASE}/api/v1`;

const ACCESS_KEY = 'dafna_access_token';
const REFRESH_KEY = 'dafna_refresh_token';
const USER_KEY = 'dafna_user';

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthTokens({ access_token, refresh_token, user }) {
  if (access_token) localStorage.setItem(ACCESS_KEY, access_token);
  if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token);
  if (user !== undefined) {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }
  window.dispatchEvent(new CustomEvent('dafna:auth-changed', { detail: { user: user ?? getStoredUser() } }));
}

export function clearAuthTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new CustomEvent('dafna:auth-changed', { detail: { user: null } }));
}

export function resolveImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  if (path.startsWith('/uploads/')) {
    return `${API_ORIGIN}${path}`;
  }
  return path;
}

export function getWsUrl(token) {
  const wsOrigin = API_ORIGIN.replace(/^http/, 'ws');
  return `${wsOrigin}/ws/notifications?token=${encodeURIComponent(token)}`;
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let refreshPromise = null;

async function performRefresh() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  let res;
  try {
    res = await fetch(`${API_V1_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    return null;
  }

  if (!res.ok) {
    clearAuthTokens();
    return null;
  }

  const data = await res.json();
  setAuthTokens({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user: data.user,
  });
  return data.access_token;
}

function redirectToLogin() {
  const path = window.location.pathname;
  if (path !== '/login' && path !== '/register') {
    window.history.pushState({}, '', `/login?next=${encodeURIComponent(path + window.location.search)}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail.map((e) => e.msg || JSON.stringify(e)).join('; ');
  }
  if (typeof data.message === 'string') return data.message;
  return fallback;
}

function getNetworkErrorMessage() {
  try {
    const lang = localStorage.getItem('language') || 'ru';
    const dict = translations[lang] || translations.ru;
    return dict.err_network || translations.ru.err_network;
  } catch {
    return translations.ru.err_network;
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, params, headers = {}, auth = true, isFormData = false, _retry = false } = {}
) {
  let url = path.startsWith('http') ? path : `${API_V1_BASE}${path.startsWith('/') ? '' : '/'}${path}`;

  if (params) {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.append(k, String(v));
    });
    const qs = sp.toString();
    if (qs) url += (url.includes('?') ? '&' : '?') + qs;
  }

  const reqHeaders = { ...headers };
  if (!isFormData && body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getAccessToken();
    if (token) reqHeaders.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: reqHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(getNetworkErrorMessage(), 0, null);
  }

  if (res.status === 401 && auth && !_retry && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    if (!refreshPromise) {
      refreshPromise = performRefresh().finally(() => {
        refreshPromise = null;
      });
    }
    const newAccess = await refreshPromise;
    if (newAccess) {
      return apiRequest(path, {
        method,
        body,
        params,
        headers,
        auth,
        isFormData,
        _retry: true,
      });
    }
    clearAuthTokens();
    redirectToLogin();
  }

  if (res.status === 204) return null;

  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json().catch(() => null);
  } else {
    const text = await res.text().catch(() => '');
    data = text ? { message: text } : null;
  }

  if (!res.ok) {
    throw new ApiError(
      extractErrorMessage(data, `Request failed (${res.status})`),
      res.status,
      data
    );
  }

  return data;
}
