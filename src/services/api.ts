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
export const AUTH_NOTICE_KEY = 'retailiq_auth_notice';
export const UNAUTHORIZED_EVENT = 'retailiq:unauthorized';

/**
 * One-time notice shown on the sign-in screen after a redirect (for example
 * when a session expired mid-request). Reading it clears it.
 */
export function consumeAuthNotice(): string | null {
  try {
    const notice = window.sessionStorage.getItem(AUTH_NOTICE_KEY);
    if (notice) window.sessionStorage.removeItem(AUTH_NOTICE_KEY);
    return notice;
  } catch {
    return null;
  }
}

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

/**
 * Single source of user-facing API copy so every page speaks with the same
 * voice. Backend `detail` strings win when present; these are the fallbacks.
 */
export const API_MESSAGES = {
  network: "We're having trouble connecting. Please check your internet connection and try again.",
  timeout: 'The server took too long to respond. Please check your connection and try again.',
  sessionExpired: 'Your session has expired. Please sign in again to continue.',
  invalidCredentials: 'Incorrect email or password. Please check your details and try again.',
  forbidden: 'Your role does not have permission to perform this action.',
  notFound: "We couldn't find the requested record. It may have been removed or the reference is incorrect.",
  conflict: 'This change conflicts with an existing record. Please refresh and try again.',
  validation: 'Please review the highlighted fields and correct any errors.',
  rateLimited: 'Too many requests were sent. Please wait a moment and try again.',
  serverError: 'Something went wrong on our side. Please try again shortly.',
  unknown: 'Something went wrong. Please try again.',
} as const;

/**
 * Sign-in, registration and password recovery answer 401 for bad credentials
 * rather than an expired session — those must not wipe storage or redirect.
 */
const ANONYMOUS_AUTH_PATHS = ['/api/auth/login', '/api/auth/register', '/api/auth/forgot-password'];

function isAnonymousAuthRequest(url: string | undefined): boolean {
  return Boolean(url && ANONYMOUS_AUTH_PATHS.some((path) => url.includes(path)));
}

function detailText(data: FastApiErrorBody | undefined): string | null {
  return typeof data?.detail === 'string' && data.detail.trim() ? data.detail : null;
}

function logRequestFailure(error: AxiosError<FastApiErrorBody>): void {
  if (!import.meta.env.DEV) return;
  console.error(
    '[RetailIQ API] Request failed:',
    error.config?.method?.toUpperCase() ?? 'REQUEST',
    error.config?.url ?? '(unknown url)',
    '->',
    error.response?.status ?? error.code ?? 'no response'
  );
}

function parseFastApiError(error: AxiosError<FastApiErrorBody>): ApiError {
  logRequestFailure(error);

  // No response received -> network, timeout, or CORS failure
  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('network_error', API_MESSAGES.timeout);
    }
    return new ApiError('network_error', API_MESSAGES.network);
  }

  const { status, data } = error.response;
  const detail = detailText(data);
  const isAuthCall = isAnonymousAuthRequest(error.config?.url);

  if (status === 401) {
    if (isAuthCall) {
      return new ApiError('unauthorized', detail ?? API_MESSAGES.invalidCredentials, { status });
    }
    // Any 401 on an authenticated request means the session is no longer valid;
    // always use the friendly message rather than raw backend wording.
    const message = API_MESSAGES.sessionExpired;
    clearStoredAuth();
    try {
      window.sessionStorage.setItem(AUTH_NOTICE_KEY, message);
    } catch {
      // Ignore storage access errors; the redirect still happens
    }
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    return new ApiError('unauthorized', message, { status });
  }

  if (status === 403) {
    return new ApiError('forbidden', detail ?? API_MESSAGES.forbidden, { status });
  }

  if (status === 404) {
    return new ApiError('not_found', detail ?? API_MESSAGES.notFound, { status });
  }

  if (status === 409) {
    return new ApiError('conflict', detail ?? API_MESSAGES.conflict, { status });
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
    return new ApiError('validation_error', detail ?? API_MESSAGES.validation, {
      status,
      fieldErrors,
    });
  }

  if (status === 429) {
    return new ApiError('rate_limited', detail ?? API_MESSAGES.rateLimited, { status });
  }

  if (status >= 500) {
    return new ApiError('server_error', API_MESSAGES.serverError, { status });
  }

  const fallback =
    typeof data?.message === 'string' && data.message.trim() ? data.message : API_MESSAGES.unknown;
  return new ApiError('unknown', detail ?? fallback, { status });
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
