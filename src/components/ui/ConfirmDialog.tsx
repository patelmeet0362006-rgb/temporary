import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { Button } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Accessible confirmation modal for destructive or irreversible user actions.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEscapeKey(open && !loading, onCancel);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="fixed inset-0 bg-[#161920]/45"
        onClick={loading ? undefined : onCancel}
        aria-hidden="true"
      />
      <div className="relative bg-white border border-[#E2E4E9] rounded-[8px] w-full max-w-md shadow-[0_16px_40px_rgba(22,25,32,0.16)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E4E9] flex items-center justify-between gap-3">
          <h2 id="confirm-dialog-title" className="text-[15px] font-semibold text-[#161920]">
            {title}
          </h2>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-[5px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 text-[13px] text-[#5C6470] leading-relaxed">{description}</div>

        <div className="px-5 py-3.5 bg-[#F8F9FB] border-t border-[#E2E4E9] flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" disabled={loading} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
