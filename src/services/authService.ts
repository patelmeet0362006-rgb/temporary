import { apiClient, assertBackendConfigured, isBackendConfigured } from './api';
import type { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from '../types/auth';

/**
 * Authentication service wired to the Python FastAPI backend.
 * Throws a typed ApiError('not_configured') when VITE_API_BASE_URL is unset.
 */
export async function loginRequest(payload: LoginPayload): Promise<AuthResponse> {
  assertBackendConfigured('Sign in');
  const { data } = await apiClient.post<AuthResponse>('/api/auth/login', {
    email: payload.email,
    password: payload.password,
  });
  return data;
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthResponse> {
  assertBackendConfigured('Account registration');
  const { data } = await apiClient.post<AuthResponse>('/api/auth/register', payload);
  return data;
}

export async function forgotPasswordRequest(email: string): Promise<{ message: string }> {
  assertBackendConfigured('Password recovery');
  const { data } = await apiClient.post<{ message: string }>('/api/auth/forgot-password', { email });
  return data;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  assertBackendConfigured('Session verification');
  const { data } = await apiClient.get<AuthUser>('/api/auth/me');
  return data;
}

export async function logoutRequest(): Promise<void> {
  if (!isBackendConfigured) return;
  try {
    await apiClient.post('/api/auth/logout');
  } catch {
    // Always clear client credentials even if remote logout fails
  }
}
