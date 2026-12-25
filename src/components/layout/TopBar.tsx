import { Menu, Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { RetailIQLogo } from '../ui/RetailIQLogo';

interface TopBarProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
  onNewBillClick: () => void;
}

export function TopBar({ pageTitle, onOpenMobileMenu, onNewBillClick }: TopBarProps) {
  const formattedToday = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-10 h-16 bg-surface/92 backdrop-blur-sm border-b border-line px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-control border border-line text-ink-soft hover:bg-canvas cursor-pointer shrink-0 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 text-[13px] min-w-0 whitespace-nowrap">
          <span className="lg:hidden inline-flex items-center">
            <RetailIQLogo iconOnly size="sm" />
          </span>
          <span className="hidden lg:inline text-ink-muted">RetailIQ</span>
          <span className="hidden sm:inline text-line-strong" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-ink truncate">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <span className="hidden md:inline text-[12px] text-ink-muted font-[var(--font-mono)] tabular-nums whitespace-nowrap">
          {formattedToday}
        </span>
        <Button variant="brand" size="sm" onClick={onNewBillClick}>
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
          New Bill
        </Button>
      </div>
    </header>
  );
}
