import axios, { AxiosError } from 'axios';
import { ApiError } from '../types/api';

/**
 * Single source of truth for the FastAPI origin. Configured through
 * VITE_API_BASE_URL in `.env` (see `.env.example`). An empty value means the
 * backend is not connected yet: every service fails closed with a typed
 * ApiError('not_configured') instead of serving fake records.
 */
export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') || '';

export const isBackendConfigured = API_BASE_URL.length > 0;

const parsedTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS as string | undefined);
export const API_TIMEOUT_MS =
  Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 12000;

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

type FastApiErrorBody = {
  detail?: string | FastApiValidationIssue[];
  message?: string;
};

function detailText(data: FastApiErrorBody | undefined): string | null {
  return typeof data?.detail === 'string' && data.detail.trim() ? data.detail : null;
}

function parseFastApiError(error: AxiosError<FastApiErrorBody>): ApiError {
  // No response received -> network, timeout, or CORS failure
  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError(
        'network_error',
        'The server took too long to respond. Please check your connection and try again.'
      );
    }
    return new ApiError(
      'network_error',
      'Unable to reach the server. Check your internet connection or verify the backend API URL.'
    );
  }

  const { status, data } = error.response;
  const detail = detailText(data);

  if (status === 401) {
    clearStoredAuth();
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    const message =
      detail ?? 'Your session has expired or credentials are invalid. Please sign in again.';
    return new ApiError('unauthorized', message, { status });
  }

  if (status === 403) {
    return new ApiError(
      'forbidden',
      detail ?? 'Your role does not have permission to perform this action.',
      { status }
    );
  }

  if (status === 404) {
    return new ApiError('not_found', detail ?? 'The requested record was not found.', {
      status,
    });
  }

  if (status === 409) {
    return new ApiError(
      'conflict',
      detail ?? 'This change conflicts with an existing record. Refresh and try again.',
      { status }
    );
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
      detail ?? 'Please review the highlighted fields and correct any validation errors.',
      { status, fieldErrors }
    );
  }

  if (status === 429) {
    return new ApiError(
      'rate_limited',
      detail ?? 'Too many requests were sent. Please wait a moment and try again.',
      { status }
    );
  }

  if (status >= 500) {
    return new ApiError(
      'server_error',
      'The server encountered an unexpected error. Please try again shortly.',
      { status }
    );
  }

  return new ApiError('unknown', detail ?? data?.message ?? error.message ?? 'Request could not be completed.', {
    status,
  });
}

/**
 * Shared Axios instance prepared for Python FastAPI REST endpoints.
 * Request bodies are JSON; auth is sent as `Authorization: Bearer <jwt>`.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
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
  (error: AxiosError<FastApiErrorBody>) => Promise.reject(parseFastApiError(error))
);
