type LogoSize = 'sm' | 'md' | 'lg';
type LogoVariant = 'light' | 'dark';

interface RetailIQLogoProps {
  /** Legacy alias for variant="dark" on dark surfaces. */
  inverted?: boolean;
  /** Choose "light" on light backgrounds or "dark" on dark backgrounds. */
  variant?: LogoVariant;
  /** Render only the standalone geometric brand mark. */
  iconOnly?: boolean;
  size?: LogoSize;
  className?: string;
}

const SIZE_MAP: Record<LogoSize, { box: string; wordmark: string; gap: string }> = {
  sm: { box: 'w-6 h-6 rounded-[5px]', wordmark: 'text-[15px]', gap: 'gap-2' },
  md: { box: 'w-7 h-7 rounded-[6px]', wordmark: 'text-[17px]', gap: 'gap-2.5' },
  lg: { box: 'w-9 h-9 rounded-[8px]', wordmark: 'text-[20px]', gap: 'gap-3' },
};

/**
 * RetailIQ Concept A brand mark — Geometric Ledger + Upward Pulse.
 * Works cleanly on both light and dark surfaces and scales down to favicon sizes.
 */
export function RetailIQLogo({
  inverted = false,
  variant,
  iconOnly = false,
  size = 'md',
  className = '',
}: RetailIQLogoProps) {
  const isDarkSurface = variant ? variant === 'dark' : inverted;
  const dims = SIZE_MAP[size];

  const tileFill = isDarkSurface ? '#FFFFFF' : '#161920';
  const shelfFill = isDarkSurface ? '#161920' : '#FFFFFF';
  const bar1Opacity = isDarkSurface ? 0.52 : 0.72;
  const bar2Opacity = isDarkSurface ? 0.88 : 1;
  const accentBarFill = isDarkSurface ? '#254E8A' : '#4E83CF';
  const pulseStroke = isDarkSurface ? '#254E8A' : '#93B4E8';

  const mark = (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden ${dims.box}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
        <rect width="32" height="32" rx="7" fill={tileFill} />
        <rect x="6" y="24" width="20" height="2" rx="1" fill={shelfFill} fillOpacity="0.32" />
        <rect x="6.5" y="16" width="4.4" height="6.2" rx="1.1" fill={shelfFill} fillOpacity={bar1Opacity} />
        <rect x="13.8" y="11.8" width="4.4" height="10.4" rx="1.1" fill={shelfFill} fillOpacity={bar2Opacity} />
        <rect x="21.1" y="9.4" width="4.4" height="12.8" rx="1.1" fill={accentBarFill} />
        <path
          d="M8.7 13.2L16 8.8L23.3 5.4"
          stroke={pulseStroke}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23.3" cy="5.4" r="2.2" fill={pulseStroke} />
      </svg>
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
      <span className={`font-[var(--font-display)] tracking-[-0.03em] leading-none ${dims.wordmark}`}>
        <span className={isDarkSurface ? 'font-semibold text-white' : 'font-semibold text-[#161920]'}>
          Retail
        </span>
        <span className={isDarkSurface ? 'font-bold text-[#93B4E8]' : 'font-bold text-[#254E8A]'}>
          IQ
        </span>
      </span>
    </span>
  );
}
