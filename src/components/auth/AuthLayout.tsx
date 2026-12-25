import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { Link } from 'react-router-dom';
import { RetailIQLogo } from '../ui/RetailIQLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const VALUE_POINTS = [
  'Barcode POS billing with Guest checkout and duplicate-safe invoices',
  'Connected products, stock alerts, suppliers, purchases, and expenses',
  'Owner-approved demand forecasts and margin risk checks',
];

const MODULES_SUMMARY = [
  { label: 'Checkout', detail: 'POS & Returns' },
  { label: 'Operations', detail: 'Catalog & Stock' },
  { label: 'Finance', detail: 'Expenses & Reports' },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PANEL_STAGGER = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
};

const PANEL_ITEM = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      {/* Left architectural brand panel (desktop) */}
      <aside className="hidden lg:flex lg:w-[44%] xl:w-[42%] bg-burgundy text-on-ink flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
        {/* Faint champagne ledger grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #E9D8B8 1px, transparent 1px), linear-gradient(to bottom, #E9D8B8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Champagne corner rule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 w-[420px] h-[420px] rounded-full border border-champagne/15"
        />

        <m.div
          className="relative z-10"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <Link
            to="/"
            aria-label="Return to RetailIQ home"
            className="inline-flex rounded-[6px] focus-visible:outline-champagne"
          >
            <RetailIQLogo variant="dark" size="lg" />
          </Link>
        </m.div>

        <m.div
          className="relative z-10 max-w-md space-y-6 my-auto py-12"
          variants={PANEL_STAGGER}
          initial="hidden"
          animate="visible"
        >
          <m.div variants={PANEL_ITEM} className="space-y-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-champagne">
              <span className="w-5 h-px bg-champagne/70" aria-hidden="true" />
              Every sale. Every shelf. One pulse.
            </span>
            <h2 className="font-[var(--font-display)] text-[32px] leading-[1.18] font-semibold tracking-[-0.025em] text-on-ink text-balance">
              Smart billing, clear stock, sharper decisions.
            </h2>
            <p className="text-[14px] leading-relaxed text-on-ink-muted">
              A focused retail workspace bringing daily checkout, stock control, supplier purchases, and financial reporting together under one ledger.
            </p>
          </m.div>

          <m.ul variants={PANEL_ITEM} className="space-y-3 pt-5 border-t border-champagne/20">
            {VALUE_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[13px] text-[#F5E7E9]">
                <span
                  className="w-1.5 h-1.5 rounded-[1px] bg-champagne mt-[7px] shrink-0"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </m.ul>

          <m.div
            variants={PANEL_ITEM}
            className="grid grid-cols-3 border border-champagne/20 rounded-[10px] divide-x divide-champagne/20 bg-white/[0.05]"
          >
            {MODULES_SUMMARY.map((item) => (
              <div key={item.label} className="px-3.5 py-3">
                <div className="text-[11px] font-semibold text-champagne">{item.label}</div>
                <div className="text-[12px] text-on-ink-muted mt-0.5">{item.detail}</div>
              </div>
            ))}
          </m.div>
        </m.div>

        <div className="relative z-10 flex items-center justify-between text-[12px] text-champagne/75">
          <span>RetailIQ</span>
          <span>Retail Operations Platform</span>
        </div>
      </aside>

      {/* Right form viewport */}
      <div className="flex-1 flex flex-col justify-between bg-canvas lg:bg-surface">
        {/* Compact mobile/tablet top bar */}
        <div className="lg:hidden h-[60px] px-4 sm:px-6 bg-surface border-b border-line flex items-center justify-between">
          <Link to="/" aria-label="Return to RetailIQ home">
            <RetailIQLogo />
          </Link>
          <Link
            to="/"
            className="text-[13px] font-medium text-burgundy hover:text-burgundy-hover whitespace-nowrap"
          >
            Back to home
          </Link>
        </div>

        <div className="hidden lg:flex justify-end px-8 pt-6">
          <Link
            to="/"
            className="text-[13px] font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap"
          >
            &larr; Back to home
          </Link>
        </div>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
          <m.div
            className="w-full max-w-[420px]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <div className="bg-surface lg:bg-transparent border border-line lg:border-0 rounded-[14px] p-6 sm:p-8 lg:p-0 shadow-card lg:shadow-none">
              <div className="mb-6">
                <h1 className="text-[26px] leading-[1.2] font-semibold text-ink tracking-[-0.025em]">
                  {title}
                </h1>
                <p className="text-[14px] text-ink-muted mt-1.5 leading-relaxed">{subtitle}</p>
              </div>

              {children}

              <div className="mt-6 pt-5 border-t border-line text-[13px] text-ink-muted text-center">
                {footer}
              </div>
            </div>
          </m.div>
        </main>

        <div className="px-6 py-4 text-center text-[12px] text-ink-muted lg:text-left lg:px-10">
          &copy; 2026 RetailIQ
        </div>
      </div>
    </div>
  );
}
