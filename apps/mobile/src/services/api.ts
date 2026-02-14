import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// Use localhost for simulator; for physical device use your machine's IP
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Auth token injector — set by auth store to avoid circular imports
let getAccessToken: (() => string | undefined) | null = null;

export function setTokenGetter(getter: () => string | undefined) {
  getAccessToken = getter;
}

// Lazy getter for auth store to avoid circular imports
let _getAuthStore: (() => any) | null = null;
function getAuthStore() {
  if (!_getAuthStore) {
    // Lazy require to break circular dependency
    const { useAuthStore } = require('../stores/auth.store');
    _getAuthStore = () => useAuthStore.getState();
  }
  return _getAuthStore();
}

// Attach auth token to every request
api.interceptors.request.use((config) => {
  const token = getAccessToken?.();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// === Response Interceptor: Refresh-Retry (once) ===

// Tracks whether a refresh is in-flight to prevent parallel refreshes
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeToRefresh(callback: (token: string) => void) {
  refreshSubscribers.push(callback);
}

function notifySubscribers(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

api.interceptors.response.use(
  (response) => response, // success — pass through

  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retried?: boolean };

    // Only intercept 401 with TOKEN_EXPIRED code
    const errorCode = (error.response?.data as any)?.error?.code;
    const is401 = error.response?.status === 401;
    const isTokenExpired = errorCode === 'TOKEN_EXPIRED';

    // Don't retry if:
    // - Not a 401/TOKEN_EXPIRED
    // - Already retried this request (prevent infinite loops)
    // - This IS the refresh request itself (prevent recursion)
    if (!is401 || !isTokenExpired || originalRequest._retried) {
      // Non-retryable 401 (UNAUTHORIZED, INVALID_CREDENTIALS) → expire session
      if (is401 && !isTokenExpired && !originalRequest.url?.includes('/auth/')) {
        getAuthStore().setExpired();
      }
      return Promise.reject(error);
    }

    // Mark as retried to prevent double-retry
    originalRequest._retried = true;

    // If a refresh is already in-flight, queue this request
    if (isRefreshing) {
      return new Promise((resolve) => {
        subscribeToRefresh((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(api(originalRequest));
        });
      });
    }

    // Initiate refresh
    isRefreshing = true;

    try {
      await getAuthStore().refreshSession();

      const newSession = getAuthStore().session;
      if (!newSession) {
        // Refresh failed — store already set to expired
        return Promise.reject(error);
      }

      const newToken = newSession.accessToken;

      // Notify queued requests
      notifySubscribers(newToken);

      // Retry original request with new token
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      // Refresh failed — session expired, user will be redirected
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
