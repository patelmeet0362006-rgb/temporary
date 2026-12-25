import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { MotionDialog } from '../motion/Overlay';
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
  return (
    <MotionDialog
      open={open}
      onClose={onCancel}
      dismissible={!loading}
      label={title}
      labelledBy="confirm-dialog-title"
      panelClassName="bg-surface border border-line rounded-panel w-full max-w-md shadow-panel overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
        <h2 id="confirm-dialog-title" className="text-[15px] font-semibold text-ink">
          {title}
        </h2>
        <button
          type="button"
          disabled={loading}
          onClick={onCancel}
          aria-label="Close confirmation dialog"
          className="p-1.5 rounded-[5px] text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-40 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-5 py-4 text-[13px] text-ink-muted leading-relaxed">{description}</div>

      <div className="px-5 py-3.5 bg-surface-muted border-t border-line flex items-center justify-end gap-2">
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
    </MotionDialog>
  );
}
