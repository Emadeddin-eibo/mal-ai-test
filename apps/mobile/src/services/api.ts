import axios from 'axios';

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

// Attach auth token to every request
api.interceptors.request.use((config) => {
  const token = getAccessToken?.();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Basic response error interceptor (refresh-retry added in Guide 5)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);
