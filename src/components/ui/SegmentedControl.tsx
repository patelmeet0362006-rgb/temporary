import type { ReactNode } from 'react';
import { m } from 'motion/react';
import type { LucideIcon } from 'lucide-react';

export interface SegmentedOption<T extends string> {
  value: T;
  label?: ReactNode;
  icon?: LucideIcon;
  /** Accessible name used when the option has no visible label. */
  ariaLabel?: string;
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  iconOnly?: boolean;
  className?: string;
}

/**
 * Equal-width segmented control with a sliding pill indicator.
 * The indicator moves via transform (no layout animation) and snaps when
 * reduced motion is requested.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  iconOnly = false,
  className = '',
}: SegmentedControlProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`relative inline-grid rounded-control border border-line bg-rail p-0.5 ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <m.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0.5 left-0.5 rounded-[6px] border border-line bg-surface shadow-card"
        style={{ width: `calc((100% - 4px) / ${options.length})` }}
        initial={false}
        animate={{ x: `${activeIndex * 100}%` }}
        transition={{ type: 'spring', stiffness: 520, damping: 40, mass: 0.7 }}
      />
      {options.map((option) => {
        const isActive = option.value === value;
        const Icon = option.icon;
        const sizeClass = iconOnly
          ? size === 'md'
            ? 'h-9 px-2'
            : 'h-7 px-2'
          : size === 'md'
            ? 'h-9 px-3'
            : 'py-1.5 px-3';

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            disabled={option.disabled}
            aria-pressed={isActive}
            aria-label={iconOnly || !option.label ? option.ariaLabel : undefined}
            title={iconOnly ? option.ariaLabel : undefined}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[6px] text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${sizeClass} ${
              isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {Icon && (
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-burgundy' : 'text-current'}`}
                strokeWidth={1.9}
                aria-hidden="true"
              />
            )}
            {iconOnly || !option.label ? (
              <span className="sr-only">{option.ariaLabel}</span>
            ) : (
              option.label
            )}
          </button>
        );
      })}
    </div>
  );
}
