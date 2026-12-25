import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

const BARS = [
  { x: 7.4, width: 2.4, rx: 1.2 },
  { x: 11.9, width: 1.5, rx: 0.75 },
  { x: 15.2, width: 3, rx: 1.5 },
  { x: 20, width: 1.6, rx: 0.8 },
  { x: 23.4, width: 2.2, rx: 1.1 },
];

interface BrandMarkProps {
  className?: string;
  intro?: boolean;
}

/** Barcode mark used on the Stage 2C homepage. Bars rise in sequence, then ripple on hover. */
export function BrandMark({ className = 'brandmark', intro = false }: BrandMarkProps) {
  return (
    <svg
      className={`${className}${intro ? ' brandmark--intro' : ''}`}
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <rect className="brandmark__tile" width="32" height="32" rx="9" fill="#7D2435" />
      {BARS.map((bar, index) => (
        <rect
          key={bar.x}
          className="brandmark__bar"
          style={{ '--i': index } as CSSProperties}
          x={bar.x}
          y="9"
          width={bar.width}
          height="14"
          rx={bar.rx}
          fill="#E9D8B8"
        />
      ))}
    </svg>
  );
}

interface HomeBrandProps {
  intro?: boolean;
  className?: string;
}

export function HomeBrand({ intro = false, className = '' }: HomeBrandProps) {
  return (
    <Link
      to="/"
      className={`hp-brand${intro ? ' hp-brand--intro' : ''}${className ? ` ${className}` : ''}`}
      aria-label="RetailIQ home"
    >
      <BrandMark intro={intro} />
      <span className="hp-brand__word">
        Retail<em>IQ</em>
      </span>
    </Link>
  );
}
