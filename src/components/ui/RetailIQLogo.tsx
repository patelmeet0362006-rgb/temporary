type LogoSize = 'sm' | 'md' | 'lg';
type LogoVariant = 'light' | 'dark';

interface RetailIQMarkProps {
  /** Background the mark sits on. "light" renders an ink tile, "dark" a white tile. */
  variant?: LogoVariant;
  className?: string;
}

interface RetailIQLogoProps {
  /** Legacy alias for variant="dark" on dark surfaces. */
  inverted?: boolean;
  /** Choose "light" on light backgrounds or "dark" on dark backgrounds. */
  variant?: LogoVariant;
  /** Render only the standalone Ledger Pulse symbol. */
  iconOnly?: boolean;
  size?: LogoSize;
  className?: string;
}

const SIZE_MAP: Record<LogoSize, { box: string; wordmark: string; gap: string }> = {
  sm: { box: 'w-6 h-6', wordmark: 'text-[15px]', gap: 'gap-2' },
  md: { box: 'w-7 h-7', wordmark: 'text-[17px]', gap: 'gap-2.5' },
  lg: { box: 'w-9 h-9', wordmark: 'text-[20px]', gap: 'gap-3' },
};

const PALETTE: Record<LogoVariant, { tile: string; glyph: string; node: string }> = {
  light: { tile: '#10141C', glyph: '#FFFFFF', node: '#8FB4E6' },
  dark: { tile: '#FFFFFF', glyph: '#10141C', node: '#1F4F8F' },
};

/**
 * RetailIQ "Ledger Pulse" symbol — three ledger rules, a counter pulse line,
 * and a single sapphire decision node. Flat and geometric by design.
 */
export function RetailIQMark({ variant = 'light', className = '' }: RetailIQMarkProps) {
  const palette = PALETTE[variant];

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="7.6" fill={palette.tile} />
      <g
        stroke={palette.glyph}
        strokeOpacity="0.34"
        strokeWidth="1.9"
        strokeLinecap="round"
      >
        <line x1="7" y1="9.8" x2="15" y2="9.8" />
        <line x1="7" y1="14.4" x2="11.8" y2="14.4" />
        <line x1="7" y1="19" x2="9.8" y2="19" />
      </g>
      <path
        d="M7 25.2 H11.2 L14 13.2 L17.4 24.2 L20 18.2 H23.6"
        fill="none"
        stroke={palette.glyph}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24.2" cy="18.2" r="2.3" fill={palette.node} />
    </svg>
  );
}

/**
 * Horizontal RetailIQ lockup: Ledger Pulse tile + wordmark.
 * Works on both light and dark surfaces and scales down to favicon sizes.
 */
export function RetailIQLogo({
  inverted = false,
  variant,
  iconOnly = false,
  size = 'md',
  className = '',
}: RetailIQLogoProps) {
  const surface: LogoVariant = variant ?? (inverted ? 'dark' : 'light');
  const isDarkSurface = surface === 'dark';
  const dims = SIZE_MAP[size];

  const mark = (
    <span className={`inline-flex items-center justify-center shrink-0 overflow-hidden ${dims.box}`}>
      <RetailIQMark variant={surface} className="w-full h-full" />
    </span>
  );

  if (iconOnly) {
    return (
      <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        {mark}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center select-none whitespace-nowrap shrink-0 ${dims.gap} ${className}`}
    >
      {mark}
      <span
        className={`font-[var(--font-display)] tracking-[-0.03em] leading-none ${dims.wordmark}`}
      >
        <span className={isDarkSurface ? 'font-semibold text-on-ink' : 'font-semibold text-ink'}>
          Retail
        </span>
        <span
          className={
            isDarkSurface ? 'font-bold text-sapphire-on-dark' : 'font-bold text-sapphire'
          }
        >
          IQ
        </span>
      </span>
    </span>
  );
}
