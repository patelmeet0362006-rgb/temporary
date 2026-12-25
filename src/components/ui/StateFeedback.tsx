import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { AlertCircle, CheckCircle2, Inbox, Lock, RefreshCw, X } from 'lucide-react';
import { Button } from './Button';
import { MotionDrawer } from '../motion/Overlay';

interface ReadOnlyRoleBannerProps {
  message: string;
}

export function ReadOnlyRoleBanner({ message }: ReadOnlyRoleBannerProps) {
  return (
    <div className="bg-champagne-soft border border-champagne-border rounded-[9px] px-4 py-2.5 flex items-start sm:items-center gap-2.5 text-[12px] text-ink-soft">
      <Lock className="w-4 h-4 text-champagne-ink shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <span>
        <strong className="font-semibold text-ink">Read-only Cashier view</strong>
        <span className="mx-1.5 text-champagne-border" aria-hidden="true">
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
    <m.div
      role="status"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="bg-positive-soft border border-positive-border rounded-[9px] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] text-positive"
    >
      <span className="inline-flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        {message}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        className="p-1 rounded-[5px] hover:bg-positive-border/50 cursor-pointer"
        aria-label="Dismiss message"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </m.div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-11 h-11 rounded-[11px] bg-champagne-soft border border-champagne-border text-champagne-ink flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="text-[15px] font-semibold text-ink mb-1">{title}</h3>
      <p className="text-[13px] text-ink-muted max-w-md leading-relaxed mb-4">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load dashboard data',
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="bg-danger-soft border border-danger-border rounded-[10px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <div>
          <h3 className="text-[14px] font-semibold text-danger">{title}</h3>
          <p className="text-[13px] text-danger mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Retry
        </Button>
      )}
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
  return (
    <MotionDrawer
      open={open}
      onClose={onClose}
      label={title}
      panelClassName={`w-full ${widthClass} bg-surface h-full border-l border-line shadow-panel flex flex-col`}
    >
      <div className="px-5 py-4 border-b border-line flex items-start justify-between gap-4 shrink-0 bg-surface">
        <div>
          <h2 className="text-[16px] font-semibold text-ink leading-tight">{title}</h2>
          {subtitle && (
            <p className="text-[12px] text-ink-muted mt-1 leading-relaxed">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-[6px] text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer shrink-0"
          aria-label={`Close ${title}`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

      {footer && (
        <div className="px-5 py-3.5 border-t border-line bg-surface-muted flex items-center justify-end gap-2.5 shrink-0">
          {footer}
        </div>
      )}
    </MotionDrawer>
  );
}
