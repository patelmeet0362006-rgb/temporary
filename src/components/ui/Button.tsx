import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant =
  | 'brand'
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'ai'
  | 'danger'
  | 'ghost'
  | 'inverted';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  /** Deep burgundy — strong in-product actions that are not the single page CTA. */
  brand: 'bg-burgundy text-on-ink border border-transparent hover:bg-burgundy-hover shadow-[0_8px_18px_-12px_rgba(125,36,53,0.65)]',
  /** Coral Red — the primary action on a screen. */
  primary: 'bg-coral-deep text-on-ink border border-transparent hover:bg-coral-press shadow-coral',
  /** Champagne highlight — quiet accent action on light surfaces. */
  accent: 'bg-champagne text-champagne-ink border border-champagne-border hover:bg-champagne-hover',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-surface-muted',
  ai: 'bg-champagne-ink text-on-ink border border-transparent hover:bg-champagne-ink-hover',
  danger: 'bg-surface text-danger border border-danger-border hover:bg-danger-soft',
  ghost: 'bg-transparent text-ink-soft border border-transparent hover:bg-rail hover:text-ink',
  inverted: 'bg-surface text-ink border border-transparent hover:bg-canvas',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 sm:h-8 px-3 text-[13px]',
  md: 'h-11 sm:h-10 px-4 text-[13px]',
  lg: 'h-11 px-5 text-[14px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap shrink-0 transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 disabled:active:scale-100 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
