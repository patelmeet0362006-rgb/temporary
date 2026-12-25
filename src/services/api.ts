import axios, { AxiosError } from 'axios';
import { ApiError } from '../types/api';

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') || '';

export const isBackendConfigured = API_BASE_URL.length > 0;

export const AUTH_TOKEN_KEY = 'retailiq_auth_token';
export const AUTH_USER_KEY = 'retailiq_auth_user';
export const UNAUTHORIZED_EVENT = 'retailiq:unauthorized';

/**
 * Reads the persisted JWT from either sessionStorage or localStorage,
 * matching the user's "Keep me signed in" preference.
 */
export function getStoredAuthToken(): string | null {
  try {
    return (
      window.sessionStorage.getItem(AUTH_TOKEN_KEY) ||
      window.localStorage.getItem(AUTH_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function clearStoredAuth(): void {
  try {
    window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    window.sessionStorage.removeItem(AUTH_USER_KEY);
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

export function assertBackendConfigured(featureLabel = 'This action'): void {
  if (!isBackendConfigured) {
    throw new ApiError(
      'not_configured',
      `${featureLabel} is currently unavailable. Please try again later.`
    );
  }
}

interface FastApiValidationIssue {
  loc?: Array<string | number>;
  msg?: string;
}

function parseFastApiError(error: AxiosError<{ detail?: string | FastApiValidationIssue[]; message?: string }>): ApiError {
  // No response received -> network or CORS failure
  if (!error.response) {
    return new ApiError(
      'network_error',
      'Unable to reach the server. Check your internet connection or verify the backend API URL.'
    );
  }

  const { status, data } = error.response;

  if (status === 401) {
    clearStoredAuth();
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : 'Your session has expired or credentials are invalid. Please sign in again.';
    return new ApiError('unauthorized', message, { status });
  }

  if (status === 422) {
    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data?.detail)) {
      for (const issue of data.detail) {
        const field = issue.loc?.filter((segment) => segment !== 'body').join('.');
        if (field && issue.msg) {
          fieldErrors[field] = issue.msg;
        }
      }
    }
    return new ApiError(
      'validation_error',
      'Please review the highlighted fields and correct any validation errors.',
      { status, fieldErrors }
    );
  }

  if (status >= 500) {
    return new ApiError(
      'server_error',
      'The server encountered an unexpected error. Please try again shortly.',
      { status }
    );
  }

  const detailMessage =
    (typeof data?.detail === 'string' && data.detail) ||
    data?.message ||
    error.message ||
    'Request could not be completed.';

  return new ApiError('unknown', detailMessage, { status });
}

/**
 * Shared Axios instance prepared for Python FastAPI REST endpoints.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: string | FastApiValidationIssue[]; message?: string }>) => {
    return Promise.reject(parseFastApiError(error));
  }
);
