import { useRef, type ReactNode } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { LogOut, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NavItem } from '../../config/navigation';
import { NAV_ITEMS, SETTINGS_NAV_ITEM } from '../../config/navigation';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { AuthUser } from '../../types/auth';
import type { UserRole } from '../../types/dashboard';
import { RetailIQLogo } from '../ui/RetailIQLogo';

interface SidebarProps {
  activeId: string;
  user: AuthUser | null;
  isPreviewSession: boolean;
  previewRole: UserRole;
  onTogglePreviewRole: () => void;
  onExit: () => void;
  onSelectNav: (item: NavItem) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SECTIONS: Array<NavItem['section']> = ['Overview', 'Operations', 'Finance', 'Intelligence'];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function MobileSidebarPanel({
  onCloseMobile,
  children,
}: {
  onCloseMobile: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLElement>(null);
  useFocusTrap(true, panelRef, onCloseMobile);

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <m.div
        className="fixed inset-0 bg-ink/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <m.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
        className="relative w-[268px] max-w-[84vw] h-full border-r border-line bg-surface shadow-panel outline-none"
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </m.aside>
    </div>
  );
}

export function Sidebar({
  activeId,
  user,
  isPreviewSession,
  previewRole,
  onTogglePreviewRole,
  onExit,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = item.id === activeId;
    const isAi = Boolean(item.aiAccent);

    const activeClasses = isAi
      ? 'bg-iris-soft border-iris-border text-ink'
      : 'bg-sapphire-soft border-sapphire-border text-ink';
    const inactiveClasses =
      'border-transparent text-ink-soft hover:bg-canvas hover:text-ink';

    const iconColor = isAi
      ? 'text-iris'
      : isActive
        ? 'text-sapphire'
        : 'text-ink-muted';

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectNav(item);
          onCloseMobile();
        }}
        aria-current={isActive ? 'page' : undefined}
        className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2 min-h-[40px] sm:min-h-[36px] rounded-[7px] border text-[13px] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
          isActive ? `${activeClasses} font-medium` : `${inactiveClasses} font-normal`
        }`}
      >
        {isActive && (
          <span
            className={`absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2.5px] rounded-r-full ${
              isAi ? 'bg-iris' : 'bg-sapphire'
            }`}
            aria-hidden="true"
          />
        )}
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${iconColor}`}
            strokeWidth={isActive ? 2 : 1.75}
            aria-hidden="true"
          />
          <span className="truncate">{item.label}</span>
        </span>
        {isActive && (
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${isAi ? 'bg-iris' : 'bg-sapphire'}`}
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full bg-surface">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-line shrink-0">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="rounded-[6px]"
          aria-label="Go to RetailIQ landing page"
        >
          <RetailIQLogo />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-[6px] text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {SECTIONS.map((section) => {
          const items = NAV_ITEMS.filter((item) => item.section === section);
          return (
            <div key={section}>
              <div className="px-3 mb-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-ink-muted">
                {section}
              </div>
              <ul className="space-y-0.5">
                {items.map((item) => (
                  <li key={item.id}>{renderNavButton(item)}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom settings, user info & logout */}
      <div className="px-3 py-3 border-t border-line space-y-2.5 shrink-0">
        {renderNavButton(SETTINGS_NAV_ITEM)}

        <div className="bg-surface-muted border border-line rounded-[9px] p-2.5 space-y-2.5">
          {user ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[6px] bg-ink text-on-ink text-[11px] font-semibold flex items-center justify-center shrink-0">
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-ink truncate leading-tight">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-ink-muted leading-tight truncate mt-0.5">
                  {user.role === 'owner' ? 'Shop Owner' : 'Cashier'}
                </div>
              </div>
            </div>
          ) : isPreviewSession ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[6px] bg-sapphire-soft border border-sapphire-border text-sapphire flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-ink truncate leading-tight">
                    Workspace View
                  </div>
                  <div className="text-[11px] text-ink-muted leading-tight truncate mt-0.5">
                    {previewRole === 'owner' ? 'Shop Owner' : 'Cashier'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onTogglePreviewRole}
                title="Switch between Shop Owner and Cashier views"
                className="text-[11px] font-medium text-sapphire hover:text-sapphire-hover hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch
              </button>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onExit();
            }}
            className="w-full flex items-center justify-center gap-1.5 h-8 rounded-[6px] border border-line bg-surface text-[12px] font-medium text-ink-soft hover:bg-canvas hover:text-ink transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 border-r border-line bg-surface z-20">
        {renderSidebarBody()}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <MobileSidebarPanel key="mobile-sidebar" onCloseMobile={onCloseMobile}>
            {renderSidebarBody()}
          </MobileSidebarPanel>
        )}
      </AnimatePresence>
    </>
  );
}
