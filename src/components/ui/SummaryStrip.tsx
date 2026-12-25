import type { ReactNode } from 'react';

export type SummaryTone = 'default' | 'positive' | 'warning' | 'danger' | 'accent' | 'ai';

export interface SummaryStripItem {
  label: string;
  value: string | number;
  helper?: ReactNode;
  tone?: SummaryTone;
  action?: ReactNode;
}

interface SummaryStripProps {
  ariaLabel: string;
  items: SummaryStripItem[];
  columns?: 3 | 4;
}

const VALUE_TONE_CLASSES: Record<SummaryTone, string> = {
  default: 'text-ink',
  positive: 'text-positive',
  warning: 'text-warning',
  danger: 'text-danger',
  accent: 'text-burgundy',
  ai: 'text-champagne-ink',
};

/**
 * Unified hairline-divided KPI/summary strip shared across RetailIQ modules.
 * Displays crisp tabular figures with balanced borders on desktop, tablet, and mobile.
 */
export function SummaryStrip({ ariaLabel, items, columns = 4 }: SummaryStripProps) {
  const gridColsClass =
    columns === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2 xl:grid-cols-4';

  return (
    <section
      aria-label={ariaLabel}
      className={`bg-surface border border-line rounded-card grid ${gridColsClass} overflow-hidden`}
    >
      {items.map((item, idx) => {
        const tone = item.tone ?? 'default';
        const borderClasses =
          columns === 3
            ? [idx < 2 ? 'border-b sm:border-b-0 sm:border-r border-line' : ''].join(' ')
            : [
                idx % 2 === 0 ? 'border-r border-line' : '',
                idx < 2 ? 'border-b xl:border-b-0 border-line' : '',
                idx === 1 ? 'xl:border-r border-line' : '',
              ].join(' ');

        return (
          <div
            key={item.label}
            className={`p-4 sm:p-5 flex flex-col justify-between gap-2 ${borderClasses}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted truncate">{item.label}</span>
              {item.action}
            </div>
            <div
              className={`font-[var(--font-mono)] text-[24px] sm:text-[26px] leading-[1.15] font-semibold tabular-nums tracking-[-0.02em] ${VALUE_TONE_CLASSES[tone]}`}
            >
              {item.value}
            </div>
            {item.helper && (
              <div className="text-[11px] sm:text-[12px] text-ink-muted leading-snug truncate">
                {item.helper}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
