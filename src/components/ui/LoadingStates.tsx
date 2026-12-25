import { Loader2 } from 'lucide-react';

interface ListSkeletonProps {
  /** Accessible description of what is loading. */
  label: string;
  rows?: number;
  /** Hide the toolbar row when the table has no search/filter bar. */
  toolbar?: boolean;
}

/**
 * Loading placeholder that mirrors the summary + table geometry used by the
 * RetailIQ record pages, so content does not jump when real data arrives.
 */
export function ListSkeleton({ label, rows = 5, toolbar = true }: ListSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="bg-surface border border-line rounded-card shadow-card p-4 sm:p-5 space-y-3"
    >
      {toolbar && (
        <div className="flex items-center justify-between gap-3 pb-2">
          <div className="skeleton h-9 w-full max-w-md" />
          <div className="skeleton h-8 w-24 hidden sm:block" />
        </div>
      )}
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 py-1.5" aria-hidden="true">
          <div className="skeleton h-4 flex-1 max-w-[36%]" />
          <div className="skeleton h-4 w-20 hidden sm:block" />
          <div className="skeleton h-4 w-16 hidden md:block" />
          <div className="skeleton h-4 w-24 shrink-0" />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

interface PanelSkeletonProps {
  label: string;
  /** Height class for the main chart/content block. */
  heightClass?: string;
}

/** Loading placeholder for chart or insight panels. */
export function PanelSkeleton({
  label,
  heightClass = 'h-[260px] sm:h-[280px]',
}: PanelSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="bg-surface border border-line rounded-card shadow-card p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="skeleton h-4 w-44" />
          <div className="skeleton h-3 w-56" />
        </div>
        <div className="skeleton h-8 w-24" />
      </div>
      <div className={`skeleton w-full rounded-[8px] ${heightClass}`} />
      <span className="sr-only">{label}</span>
    </div>
  );
}

interface InlineLoadingProps {
  label: string;
  className?: string;
}

/** Compact inline loader for forms that load configuration before editing. */
export function InlineLoading({ label, className = '' }: InlineLoadingProps) {
  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2 text-[12px] font-medium text-ink-muted ${className}`}
    >
      <Loader2 className="w-3.5 h-3.5 animate-spin text-burgundy" aria-hidden="true" />
      {label}
    </div>
  );
}
