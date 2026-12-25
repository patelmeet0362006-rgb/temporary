import type { ReactNode } from 'react';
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

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col lg:flex-row">
      {/* Left architectural brand panel (desktop) */}
      <aside className="hidden lg:flex lg:w-[44%] xl:w-[42%] bg-[#161920] text-white flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
        {/* Subtle flat geometric ledger grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #FFFFFF 1px, transparent 1px), linear-gradient(to bottom, #FFFFFF 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative z-10">
          <Link to="/" aria-label="Return to RetailIQ home" className="inline-flex">
            <RetailIQLogo variant="dark" size="lg" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6 my-auto py-12">
          <h2 className="font-[var(--font-display)] text-[32px] leading-[1.18] font-semibold tracking-[-0.025em] text-white text-balance">
            Smart billing, clear stock, sharper decisions.
          </h2>
          <p className="text-[14px] leading-relaxed text-[#CBD5E1]">
            A focused retail workspace bringing daily checkout, stock control, supplier purchases, and financial reporting together under one ledger.
          </p>

          <ul className="space-y-3 pt-5 border-t border-white/12">
            {VALUE_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[13px] text-[#E2E4E9]">
                <span
                  className="w-1.5 h-1.5 rounded-[1px] bg-[#93B4E8] mt-[7px] shrink-0"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-3 border border-white/12 rounded-[8px] divide-x divide-white/12 bg-white/[0.03]">
            {MODULES_SUMMARY.map((item) => (
              <div key={item.label} className="px-3.5 py-3">
                <div className="text-[11px] font-medium text-[#93B4E8]">{item.label}</div>
                <div className="text-[12px] text-[#E2E4E9] mt-0.5">{item.detail}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[12px] text-[#94A3B8]">
          <span>RetailIQ</span>
          <span>Retail Operations Platform</span>
        </div>
      </aside>

      {/* Right form viewport */}
      <div className="flex-1 flex flex-col justify-between bg-[#F4F5F7] lg:bg-white">
        {/* Compact mobile/tablet top bar */}
        <div className="lg:hidden h-[60px] px-4 sm:px-6 bg-white border-b border-[#E2E4E9] flex items-center justify-between">
          <Link to="/" aria-label="Return to RetailIQ home">
            <RetailIQLogo />
          </Link>
          <Link
            to="/"
            className="text-[13px] font-medium text-[#254E8A] hover:text-[#1C3D6E] whitespace-nowrap"
          >
            Back to home
          </Link>
        </div>

        <div className="hidden lg:flex justify-end px-8 pt-6">
          <Link
            to="/"
            className="text-[13px] font-medium text-[#5C6470] hover:text-[#161920] transition-colors whitespace-nowrap"
          >
            &larr; Back to home
          </Link>
        </div>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
          <div className="w-full max-w-[420px]">
            <div className="bg-white lg:bg-transparent border border-[#E2E4E9] lg:border-0 rounded-[8px] p-6 sm:p-8 lg:p-0">
              <div className="mb-6">
                <h1 className="text-[24px] leading-[1.25] font-semibold text-[#161920] tracking-[-0.02em]">
                  {title}
                </h1>
                <p className="text-[14px] text-[#5C6470] mt-1.5 leading-relaxed">{subtitle}</p>
              </div>

              {children}

              <div className="mt-6 pt-5 border-t border-[#E2E4E9] text-[13px] text-[#5C6470] text-center">
                {footer}
              </div>
            </div>
          </div>
        </main>

        <div className="px-6 py-4 text-center text-[12px] text-[#5C6470] lg:text-left lg:px-10">
          &copy; 2026 RetailIQ
        </div>
      </div>
    </div>
  );
}
