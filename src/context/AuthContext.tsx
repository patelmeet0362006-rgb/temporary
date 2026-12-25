import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  UNAUTHORIZED_EVENT,
  clearStoredAuth,
  getStoredAuthToken,
  isBackendConfigured,
} from '../services/api';
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/authService';
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/auth';
import type { UserRole } from '../types/dashboard';

const PREVIEW_SESSION_KEY = 'retailiq_preview_session';

interface AuthContextValue {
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

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): AuthUser | null {
  try {
    const raw =
      window.sessionStorage.getItem(AUTH_USER_KEY) ||
      window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function readPreviewFlag(): boolean {
  if (isBackendConfigured) return false;
  try {
    return window.sessionStorage.getItem(PREVIEW_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    isBackendConfigured ? readStoredUser() : null
  );
  const [isPreviewSession, setIsPreviewSession] = useState<boolean>(() => readPreviewFlag());
  const [previewRole, setPreviewRole] = useState<UserRole>('owner');
  const [isInitializing, setIsInitializing] = useState<boolean>(() => {
    return isBackendConfigured && Boolean(getStoredAuthToken());
  });

  const persistSession = useCallback((nextUser: AuthUser, token: string, rememberMe: boolean) => {
    clearStoredAuth();
    try {
      window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
      const storage = rememberMe ? window.localStorage : window.sessionStorage;
      storage.setItem(AUTH_TOKEN_KEY, token);
      storage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage access errors
    }
    setIsPreviewSession(false);
    setUser(nextUser);
  }, []);

  // Verify stored token against GET /api/auth/me when backend is configured
  useEffect(() => {
    if (!isBackendConfigured) {
      clearStoredAuth();
      setUser(null);
      setIsInitializing(false);
      return;
    }

    const token = getStoredAuthToken();
    if (!token) {
      setUser(null);
      setIsInitializing(false);
      return;
    }

    let cancelled = false;
    setIsInitializing(true);

    fetchCurrentUser()
      .then((verifiedUser) => {
        if (cancelled) return;
        const targetStorage = window.localStorage.getItem(AUTH_TOKEN_KEY)
          ? window.localStorage
          : window.sessionStorage;
        try {
          targetStorage.setItem(AUTH_USER_KEY, JSON.stringify(verifiedUser));
        } catch {
          // Ignore storage access errors
        }
        setUser(verifiedUser);
      })
      .catch(() => {
        if (cancelled) return;
        clearStoredAuth();
        setUser(null);
      })
      .finally(() => {
        if (!cancelled) setIsInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Clear session automatically on 401 unauthorized response
  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredAuth();
      setUser(null);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await loginRequest(payload);
      persistSession(response.user, response.token, payload.rememberMe);
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const response = await registerRequest(payload);
      persistSession(response.user, response.token, true);
    },
    [persistSession]
  );

  const enterPreviewSession = useCallback(() => {
    if (isBackendConfigured) return;
    clearStoredAuth();
    setUser(null);
    try {
      window.sessionStorage.setItem(PREVIEW_SESSION_KEY, 'true');
    } catch {
      // Ignore storage access errors
    }
    setIsPreviewSession(true);
  }, []);

  const togglePreviewRole = useCallback(() => {
    if (!isPreviewSession || user) return;
    setPreviewRole((prev) => (prev === 'owner' ? 'cashier' : 'owner'));
  }, [isPreviewSession, user]);

  const logout = useCallback(async () => {
    if (user) {
      await logoutRequest();
    }
    clearStoredAuth();
    try {
      window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
    } catch {
      // Ignore storage access errors
    }
    setUser(null);
    setIsPreviewSession(false);
    setPreviewRole('owner');
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isPreviewSession,
      canAccessWorkspace: Boolean(user) || isPreviewSession,
      effectiveRole: user ? user.role : previewRole,
      isInitializing,
      login,
      register,
      enterPreviewSession,
      togglePreviewRole,
      logout,
    }),
    [
      user,
      isPreviewSession,
      previewRole,
      isInitializing,
      login,
      register,
      enterPreviewSession,
      togglePreviewRole,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
