import { LogOut, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NavItem } from '../../config/navigation';
import { NAV_ITEMS, SETTINGS_NAV_ITEM } from '../../config/navigation';
import { useEscapeKey } from '../../hooks/useEscapeKey';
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
  useEscapeKey(mobileOpen, onCloseMobile);

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full bg-[#ECEEF2]">
      {/* Brand header */}
      <div className="h-[56px] px-5 flex items-center justify-between border-b border-[#E2E4E9] shrink-0">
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
          className="lg:hidden p-1.5 rounded-[6px] text-[#5C6470] hover:bg-white/70 hover:text-[#161920] cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {SECTIONS.map((section) => {
          const items = NAV_ITEMS.filter((item) => item.section === section);
          return (
            <div key={section}>
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#5C6470] tracking-[0.02em]">
                {section}
              </div>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeId;
                  const iconColor = item.aiAccent
                    ? 'text-[#5B4394]'
                    : isActive
                    ? 'text-[#254E8A]'
                    : 'text-[#5C6470]';

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectNav(item);
                          onCloseMobile();
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2 min-h-[40px] sm:min-h-[36px] rounded-[6px] text-[13px] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-white text-[#161920] font-medium border border-[#E2E4E9] shadow-[0_1px_2px_rgba(22,25,32,0.05)]'
                            : 'text-[#343942] hover:bg-white/70 hover:text-[#161920] font-normal border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-[16px] h-[16px] shrink-0 ${iconColor}`} strokeWidth={isActive ? 2 : 1.75} aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {isActive && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              item.aiAccent ? 'bg-[#5B4394]' : 'bg-[#254E8A]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom settings, user info & logout */}
      <div className="px-3 py-3 border-t border-[#E2E4E9] space-y-2.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectNav(SETTINGS_NAV_ITEM);
            onCloseMobile();
          }}
          aria-current={activeId === SETTINGS_NAV_ITEM.id ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 min-h-[40px] sm:min-h-[36px] rounded-[6px] text-[13px] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            activeId === SETTINGS_NAV_ITEM.id
              ? 'bg-white text-[#161920] font-medium border border-[#E2E4E9] shadow-[0_1px_2px_rgba(22,25,32,0.05)]'
              : 'text-[#343942] hover:bg-white/70 hover:text-[#161920] border border-transparent'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <SETTINGS_NAV_ITEM.icon
              className={`w-[16px] h-[16px] shrink-0 ${activeId === SETTINGS_NAV_ITEM.id ? 'text-[#254E8A]' : 'text-[#5C6470]'}`}
              strokeWidth={activeId === SETTINGS_NAV_ITEM.id ? 2 : 1.75}
              aria-hidden="true"
            />
            <span>{SETTINGS_NAV_ITEM.label}</span>
          </span>
          {activeId === SETTINGS_NAV_ITEM.id && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#254E8A] shrink-0" aria-hidden="true" />
          )}
        </button>

        <div className="bg-white border border-[#E2E4E9] rounded-[6px] p-2.5 space-y-2.5">
          {user ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[6px] bg-[#161920] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#161920] truncate leading-tight">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-[#5C6470] leading-tight truncate mt-0.5">
                  {user.role === 'owner' ? 'Shop Owner' : 'Cashier'}
                </div>
              </div>
            </div>
          ) : isPreviewSession ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[6px] bg-[#EEF3FA] border border-[#CFDCEE] text-[#254E8A] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-[#161920] truncate leading-tight">
                    Workspace View
                  </div>
                  <div className="text-[11px] text-[#5C6470] leading-tight truncate mt-0.5">
                    {previewRole === 'owner' ? 'Shop Owner' : 'Cashier'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onTogglePreviewRole}
                title="Switch between Shop Owner and Cashier views"
                className="text-[11px] font-medium text-[#254E8A] hover:text-[#1C3D6E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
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
            className="w-full flex items-center justify-center gap-1.5 h-8 rounded-[5px] border border-[#E2E4E9] text-[12px] font-medium text-[#343942] hover:bg-[#F4F5F7] hover:text-[#161920] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#5C6470]" strokeWidth={1.75} aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 border-r border-[#E2E4E9] bg-[#ECEEF2] z-20">
        {renderSidebarBody()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="fixed inset-0 bg-[#161920]/40" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative w-[268px] max-w-[84vw] h-full border-r border-[#E2E4E9] bg-[#ECEEF2] shadow-[0_12px_32px_rgba(22,25,32,0.14)]">
            {renderSidebarBody()}
          </aside>
        </div>
      )}
    </>
  );
}
