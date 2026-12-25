import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { canAccessWorkspace, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-6">
        <div className="inline-flex items-center gap-2.5 text-[13px] text-[#5C6470]">
          <Loader2 className="w-4 h-4 animate-spin text-[#254E8A]" aria-hidden="true" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!canAccessWorkspace) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

export function PublicOnlyAuthRoute({ children }: { children: ReactNode }) {
  const { canAccessWorkspace, isInitializing } = useAuth();

  if (isInitializing) {
    return null;
  }

  if (canAccessWorkspace) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
