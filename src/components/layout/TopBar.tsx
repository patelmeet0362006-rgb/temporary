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
    <header className="sticky top-0 z-10 h-[56px] bg-white border-b border-[#E2E4E9] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[#E2E4E9] text-[#343942] hover:bg-[#F4F5F7] cursor-pointer shrink-0 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 text-[13px] min-w-0 whitespace-nowrap">
          <span className="lg:hidden inline-flex items-center">
            <RetailIQLogo iconOnly size="sm" />
          </span>
          <span className="hidden lg:inline text-[#5C6470]">RetailIQ</span>
          <span className="hidden sm:inline text-[#CBCFD8]" aria-hidden="true">/</span>
          <span className="font-semibold text-[#161920] truncate">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="hidden md:inline text-[12px] text-[#5C6470] font-[var(--font-mono)] tabular-nums whitespace-nowrap">
          {formattedToday}
        </span>
        <Button variant="primary" size="sm" onClick={onNewBillClick}>
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
          New Bill
        </Button>
      </div>
    </header>
  );
}
