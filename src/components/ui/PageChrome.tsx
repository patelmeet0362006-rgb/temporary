import type { ReactNode } from 'react';
import { CheckCircle2, Lock, X } from 'lucide-react';

interface ReadOnlyRoleBannerProps {
  message: string;
}

export function ReadOnlyRoleBanner({ message }: ReadOnlyRoleBannerProps) {
  return (
    <div className="bg-[#F4F5F7] border border-[#E2E4E9] rounded-[8px] px-4 py-2.5 flex items-start sm:items-center gap-2.5 text-[12px] text-[#343942]">
      <Lock className="w-4 h-4 text-[#5C6470] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <span>
        <strong className="font-medium text-[#161920]">Read-only Cashier view</strong>
        <span className="mx-1.5 text-[#CBCFD8]" aria-hidden="true">
          &middot;
        </span>
        {message}
      </span>
    </div>
  );
}

interface SuccessBannerProps {
  message: string;
  onDismiss: () => void;
}

export function SuccessBanner({ message, onDismiss }: SuccessBannerProps) {
  return (
    <div
      role="status"
      className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-[8px] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] text-[#166534]"
    >
      <span className="inline-flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        {message}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        className="p-1 rounded-[4px] hover:bg-[#DCFCE7] cursor-pointer"
        aria-label="Dismiss message"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

interface DrawerShellProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
  widthClass?: string;
}

export function DrawerShell({
  open,
  title,
  subtitle,
  onClose,
  footer,
  children,
  widthClass = 'max-w-[520px]',
}: DrawerShellProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-[#161920]/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative w-full ${widthClass} bg-white h-full border-l border-[#E2E4E9] shadow-[0_12px_32px_rgba(22,25,32,0.14)] flex flex-col`}
      >
        <div className="px-5 py-4 border-b border-[#E2E4E9] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-[16px] font-semibold text-[#161920] leading-tight">{title}</h2>
            {subtitle && (
              <p className="text-[12px] text-[#5C6470] mt-1 leading-relaxed">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[6px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer shrink-0"
            aria-label={`Close ${title}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-[#E2E4E9] bg-[#F8F9FB] flex items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
