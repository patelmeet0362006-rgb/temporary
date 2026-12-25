import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ai' | 'danger' | 'ghost' | 'inverted';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#161920] text-white border border-transparent hover:bg-[#272C36]',
  accent: 'bg-[#254E8A] text-white border border-transparent hover:bg-[#1C3D6E]',
  secondary: 'bg-white text-[#161920] border border-[#CBCFD8] hover:bg-[#F8F9FB]',
  ai: 'bg-[#5B4394] text-white border border-transparent hover:bg-[#4A357A]',
  danger: 'bg-white text-[#B42318] border border-[#FECACA] hover:bg-[#FEF3F2]',
  ghost: 'bg-transparent text-[#343942] border border-transparent hover:bg-[#ECEEF2]',
  inverted: 'bg-white text-[#161920] border border-transparent hover:bg-[#F4F5F7]',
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
      className={`inline-flex items-center justify-center gap-2 rounded-[6px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
