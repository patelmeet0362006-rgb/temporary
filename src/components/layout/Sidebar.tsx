import { useRef, type ReactNode } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { LogOut, Sparkles, User, X } from 'lucide-react';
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
        className="fixed inset-0 bg-burgundy-deep/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <m.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
        className="relative w-[272px] max-w-[84vw] h-full border-r border-champagne/25 bg-burgundy shadow-panel outline-none"
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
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

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectNav(item);
          onCloseMobile();
        }}
        aria-current={isActive ? 'page' : undefined}
        className={`group relative w-full flex items-center justify-between gap-2.5 px-3 py-2 min-h-[40px] sm:min-h-[36px] rounded-[8px] border text-[13px] transition-[background-color,color,border-color,transform] duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-champagne ${
          isActive
            ? 'bg-champagne border-champagne text-burgundy-deep font-semibold shadow-[0_6px_16px_-10px_rgba(0,0,0,0.55)]'
            : 'border-transparent text-on-ink-muted/90 hover:bg-white/10 hover:text-on-ink font-normal active:scale-[0.99]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              isActive
                ? isAi
                  ? 'text-coral-deep'
                  : 'text-burgundy'
                : isAi
                  ? 'text-champagne'
                  : 'text-on-ink-muted/75 group-hover:text-champagne'
            }`}
            strokeWidth={isActive ? 2 : 1.75}
            aria-hidden="true"
          />
          <span className="truncate">{item.label}</span>
        </span>
        {isActive ? (
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${isAi ? 'bg-coral' : 'bg-burgundy'}`}
            aria-hidden="true"
          />
        ) : isAi ? (
          <Sparkles className="w-3 h-3 shrink-0 text-champagne/80" aria-hidden="true" />
        ) : null}
      </button>
    );
  };

  const renderSidebarBody = () => (
    <div className="relative flex flex-col h-full bg-burgundy text-on-ink overflow-hidden">
      {/* Champagne ledger grid, kept faint so it reads as texture rather than content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #E9D8B8 1px, transparent 1px), linear-gradient(to bottom, #E9D8B8 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Brand header */}
      <div className="relative h-16 px-5 flex items-center justify-between border-b border-champagne/20 shrink-0">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="rounded-[6px] focus-visible:outline-champagne"
          aria-label="Go to RetailIQ landing page"
        >
          <RetailIQLogo variant="dark" />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-[6px] text-on-ink-muted hover:bg-white/10 hover:text-on-ink cursor-pointer focus-visible:outline-champagne"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav aria-label="Main navigation" className="relative flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
        {SECTIONS.map((section) => {
          const items = NAV_ITEMS.filter((item) => item.section === section);
          return (
            <div key={section}>
              <div className="px-3 mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne/85">
                {section}
                <span className="flex-1 h-px bg-champagne/15" aria-hidden="true" />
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
      <div className="relative px-3 py-3 border-t border-champagne/20 space-y-2.5 shrink-0">
        {renderNavButton(SETTINGS_NAV_ITEM)}

        <div className="bg-white/[0.07] border border-champagne/20 rounded-[10px] p-2.5 space-y-2.5">
          {user ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[7px] bg-champagne text-burgundy-deep text-[11px] font-bold flex items-center justify-center shrink-0">
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-on-ink truncate leading-tight">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-champagne/85 leading-tight truncate mt-0.5">
                  {user.role === 'owner' ? 'Shop Owner' : 'Cashier'}
                </div>
              </div>
            </div>
          ) : isPreviewSession ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[7px] bg-champagne text-burgundy flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-on-ink truncate leading-tight">
                    Workspace View
                  </div>
                  <div className="text-[11px] text-champagne/85 leading-tight truncate mt-0.5">
                    {previewRole === 'owner' ? 'Shop Owner' : 'Cashier'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onTogglePreviewRole}
                title="Switch between Shop Owner and Cashier views"
                className="text-[11px] font-semibold text-champagne hover:text-white hover:underline whitespace-nowrap shrink-0 cursor-pointer rounded-[4px] focus-visible:outline-champagne"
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
            className="w-full flex items-center justify-center gap-1.5 h-8 rounded-[7px] border border-champagne/25 bg-white/[0.04] text-[12px] font-medium text-on-ink hover:bg-white/12 transition-colors cursor-pointer focus-visible:outline-champagne"
          >
            <LogOut className="w-3.5 h-3.5 text-champagne" strokeWidth={1.9} aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 border-r border-champagne/25 bg-burgundy z-20 shadow-[10px_0_40px_-30px_rgba(86,22,34,0.8)]">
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
