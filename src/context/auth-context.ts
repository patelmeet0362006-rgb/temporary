import { createContext, useContext } from 'react';
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/auth';
import type { UserRole } from '../types/dashboard';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isPreviewSession: boolean;
  canAccessWorkspace: boolean;
  effectiveRole: UserRole;
  isInitializing: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  enterPreviewSession: () => void;
  togglePreviewRole: () => void;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
