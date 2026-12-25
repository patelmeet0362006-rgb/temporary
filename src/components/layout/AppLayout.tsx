import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { NavItem } from '../../config/navigation';
import { useAuth } from '../../context/auth-context';
import { PageTransition } from '../motion/PageTransition';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppLayoutProps {
  activeNavId: string;
  pageTitle: string;
  children: ReactNode;
}

export function AppLayout({ activeNavId, pageTitle, children }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isPreviewSession, effectiveRole, togglePreviewRole, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user && !isPreviewSession) return null;

  const handleSelectNav = (item: NavItem) => {
    navigate(item.path);
  };

  const handleNewBillClick = () => {
    navigate('/pos');
  };

  const handleExit = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-soft">
      <Sidebar
        activeId={activeNavId}
        user={user}
        isPreviewSession={isPreviewSession}
        previewRole={effectiveRole}
        onTogglePreviewRole={togglePreviewRole}
        onExit={() => void handleExit()}
        onSelectNav={handleSelectNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-[252px] flex flex-col min-h-screen">
        <TopBar
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewBillClick={handleNewBillClick}
        />
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <PageTransition routeKey={location.pathname}>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
