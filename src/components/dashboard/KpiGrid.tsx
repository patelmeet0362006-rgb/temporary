import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ReceiptText,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { DashboardKPI } from '../../types/dashboard';
import { formatINR, formatSignedPercent } from '../../utils/formatters';
import { AnimatedNumber } from '../motion/AnimatedNumber';
import { Reveal } from '../motion/Reveal';
import { Card } from '../ui/Card';

interface KpiGridProps {
  kpis: DashboardKPI | null;
  periodLabel?: string;
  onViewInventory: () => void;
}

/**
 * Hero Total Sales panel plus three compact secondary tiles.
 * Shows "—" cleanly when no records are recorded yet (never fake numbers).
 */
export function KpiGrid({ kpis, periodLabel, onViewInventory }: KpiGridProps) {
  const salesPositive = kpis ? kpis.salesDeltaPercent >= 0 : true;
  const expensesLower = kpis ? kpis.expensesDeltaPercent <= 0 : true;

  return (
    <section aria-label="Key business metrics" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Total Sales — hero KPI */}
      <Reveal className="lg:col-span-5 h-full">
        <div className="relative h-full overflow-hidden bg-gradient-to-br from-burgundy to-burgundy-deep text-on-ink rounded-panel p-5 sm:p-6 shadow-card flex flex-col justify-between gap-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 w-56 h-56 rounded-full border border-champagne/15"
          />
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-[var(--font-mono)] text-[10.5px] font-medium uppercase tracking-[0.12em] text-on-ink-muted">
                Total Sales
              </div>
              <div className="mt-3 font-[var(--font-mono)] text-[34px] sm:text-[40px] leading-none font-semibold tabular-nums tracking-[-0.03em] text-on-ink">
                {kpis ? (
                  <AnimatedNumber value={kpis.totalSales} format={(value) => formatINR(value)} />
                ) : (
                  <span className="text-on-ink-muted">&mdash;</span>
                )}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-white/10 px-2.5 py-1 text-[11px] font-[var(--font-mono)] text-champagne whitespace-nowrap">
              <ReceiptText className="w-3 h-3" aria-hidden="true" />
              {kpis ? `${kpis.billsCount} bills` : 'No bills yet'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
            {kpis ? (
              <>
                <span
                  className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${
                    salesPositive ? 'text-positive-on-dark' : 'text-danger-on-dark'
                  }`}
                >
                  {salesPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {formatSignedPercent(kpis.salesDeltaPercent)}
                </span>
                <span className="text-on-ink-muted">vs previous period</span>
                {periodLabel && (
                  <>
                    <span className="text-on-ink-muted" aria-hidden="true">
                      &middot;
                    </span>
                    <span className="text-on-ink-muted truncate">{periodLabel}</span>
                  </>
                )}
              </>
            ) : (
              <span className="text-on-ink-muted">No sales data available</span>
            )}
          </div>
        </div>
      </Reveal>

      {/* Secondary tiles */}
      <Reveal className="lg:col-span-7" delay={0.06}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 h-full">
          {/* Estimated Net Profit */}
          <Card className="p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted">Estimated Net Profit</span>
              <TrendingUp className="w-4 h-4 text-ink-faint shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="font-[var(--font-mono)] text-[24px] leading-[1.15] font-semibold text-ink tabular-nums tracking-[-0.02em]">
              {kpis ? (
                <AnimatedNumber value={kpis.netProfit} format={(value) => formatINR(value)} />
              ) : (
                '—'
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-ink-muted truncate">
              {kpis ? (
                <>
                  <span className="font-medium text-positive font-[var(--font-mono)] tabular-nums">
                    {kpis.profitMarginPercent.toFixed(1)}%
                  </span>
                  <span>margin</span>
                  {periodLabel && (
                    <>
                      <span className="text-line-strong" aria-hidden="true">
                        &middot;
                      </span>
                      <span className="truncate">{periodLabel.split('(')[0].trim()}</span>
                    </>
                  )}
                </>
              ) : (
                <span>No profit data available</span>
              )}
            </div>
          </Card>

          {/* Total Expenses */}
          <Card className="p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted">Total Expenses</span>
              <Wallet className="w-4 h-4 text-ink-faint shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="font-[var(--font-mono)] text-[24px] leading-[1.15] font-semibold text-ink tabular-nums tracking-[-0.02em]">
              {kpis ? (
                <AnimatedNumber value={kpis.totalExpenses} format={(value) => formatINR(value)} />
              ) : (
                '—'
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[12px]">
              {kpis ? (
                <>
                  <span
                    className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${
                      expensesLower ? 'text-positive' : 'text-warning'
                    }`}
                  >
                    {expensesLower ? (
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {formatSignedPercent(kpis.expensesDeltaPercent)}
                  </span>
                  <span className="text-ink-muted truncate">operating costs</span>
                </>
              ) : (
                <span className="text-ink-muted">No expense records available</span>
              )}
            </div>
          </Card>

          {/* Low Stock Items */}
          <Card className="p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted">Low Stock Items</span>
              <button
                type="button"
                onClick={onViewInventory}
                className="inline-flex items-center gap-0.5 text-[12px] font-medium text-burgundy hover:text-burgundy-hover hover:underline cursor-pointer whitespace-nowrap -mt-0.5"
              >
                Review
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
            <div className="font-[var(--font-mono)] text-[24px] leading-[1.15] font-semibold text-ink tabular-nums tracking-[-0.02em]">
              {kpis ? (
                <>
                  <AnimatedNumber value={kpis.lowStockCount} format={(value) => String(Math.round(value))} />{' '}
                  <span className="text-[14px] font-normal text-ink-muted">items</span>
                </>
              ) : (
                '—'
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[12px]">
              {kpis ? (
                <span className="inline-flex items-center gap-1.5 text-warning font-medium truncate">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {kpis.outOfStockCount > 0
                    ? `${kpis.outOfStockCount} out of stock · reorder soon`
                    : 'At or below reorder threshold'}
                </span>
              ) : (
                <span className="text-ink-muted">No inventory data available</span>
              )}
            </div>
          </Card>
        </div>
      </Reveal>
    </section>
  );
}
