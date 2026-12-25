import type { UserRole } from './dashboard';

export interface AuthUser {
  id: string;
  fullName: string;
  shopName: string;
  email: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  shopName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
