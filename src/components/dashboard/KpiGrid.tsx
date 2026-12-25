import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { DashboardKPI } from '../../types/dashboard';
import { formatINR, formatSignedPercent } from '../../utils/formatters';

interface KpiGridProps {
  kpis: DashboardKPI | null;
  periodLabel?: string;
  onViewInventory: () => void;
}

/**
 * Unified hairline-divided KPI strip.
 * Shows "—" cleanly when no records are recorded yet (never fake numbers).
 */
export function KpiGrid({ kpis, periodLabel, onViewInventory }: KpiGridProps) {
  const salesPositive = kpis ? kpis.salesDeltaPercent >= 0 : true;
  const expensesLower = kpis ? kpis.expensesDeltaPercent <= 0 : true;

  return (
    <section
      aria-label="Key business metrics"
      className="bg-white border border-[#E2E4E9] rounded-[8px] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 divide-[#E2E4E9] overflow-hidden"
    >
      {/* Total Sales */}
      <div className="p-5 sm:border-r sm:border-b xl:border-b-0 border-[#E2E4E9] flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[#5C6470]">Total Sales</span>
          {kpis && (
            <span className="text-[11px] text-[#5C6470] font-[var(--font-mono)] tabular-nums">
              {kpis.billsCount} bills
            </span>
          )}
        </div>
        <div className="font-[var(--font-mono)] text-[28px] sm:text-[30px] leading-[1.1] font-semibold text-[#161920] tabular-nums tracking-[-0.025em]">
          {kpis ? formatINR(kpis.totalSales) : '—'}
        </div>
        <div className="flex items-center gap-1.5 text-[12px]">
          {kpis ? (
            <>
              <span
                className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${
                  salesPositive ? 'text-[#166534]' : 'text-[#B42318]'
                }`}
              >
                {salesPositive ? (
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {formatSignedPercent(kpis.salesDeltaPercent)}
              </span>
              <span className="text-[#5C6470] truncate">vs previous period</span>
            </>
          ) : (
            <span className="text-[#5C6470]">No sales data available</span>
          )}
        </div>
      </div>

      {/* Estimated Net Profit */}
      <div className="p-5 sm:border-b xl:border-b-0 xl:border-r border-[#E2E4E9] flex flex-col justify-between gap-2.5">
        <div className="text-[12px] font-medium text-[#5C6470]">Estimated Net Profit</div>
        <div className="font-[var(--font-mono)] text-[24px] leading-[1.15] font-semibold text-[#161920] tabular-nums tracking-[-0.02em]">
          {kpis ? formatINR(kpis.netProfit) : '—'}
        </div>
        <div className="flex items-center gap-1.5 text-[12px] text-[#5C6470] truncate">
          {kpis ? (
            <>
              <span className="font-medium text-[#166534] font-[var(--font-mono)] tabular-nums">
                {kpis.profitMarginPercent.toFixed(1)}%
              </span>
              <span>margin</span>
              {periodLabel && (
                <>
                  <span className="text-[#CBCFD8]" aria-hidden="true">&middot;</span>
                  <span className="truncate">{periodLabel.split('(')[0].trim()}</span>
                </>
              )}
            </>
          ) : (
            <span>No profit data available</span>
          )}
        </div>
      </div>

      {/* Total Expenses */}
      <div className="p-5 sm:border-r border-[#E2E4E9] flex flex-col justify-between gap-2.5">
        <div className="text-[12px] font-medium text-[#5C6470]">Total Expenses</div>
        <div className="font-[var(--font-mono)] text-[24px] leading-[1.15] font-semibold text-[#161920] tabular-nums tracking-[-0.02em]">
          {kpis ? formatINR(kpis.totalExpenses) : '—'}
        </div>
        <div className="flex items-center gap-1.5 text-[12px]">
          {kpis ? (
            <>
              <span
                className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${
                  expensesLower ? 'text-[#166534]' : 'text-[#A16207]'
                }`}
              >
                {kpis.expensesDeltaPercent <= 0 ? (
                  <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {formatSignedPercent(kpis.expensesDeltaPercent)}
              </span>
              <span className="text-[#5C6470] truncate">operating costs</span>
            </>
          ) : (
            <span className="text-[#5C6470]">No expense records available</span>
          )}
        </div>
      </div>

      {/* Low Stock Items */}
      <div className="p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[#5C6470]">Low Stock Items</span>
          <button
            type="button"
            onClick={onViewInventory}
            className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#254E8A] hover:text-[#1C3D6E] hover:underline cursor-pointer whitespace-nowrap"
          >
            Review
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
        <div className="font-[var(--font-mono)] text-[24px] leading-[1.15] font-semibold text-[#161920] tabular-nums tracking-[-0.02em]">
          {kpis ? (
            <>
              {kpis.lowStockCount} <span className="text-[14px] font-normal text-[#5C6470]">items</span>
            </>
          ) : (
            '—'
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[12px]">
          {kpis ? (
            <span className="inline-flex items-center gap-1.5 text-[#A16207] font-medium truncate">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {kpis.outOfStockCount > 0
                ? `${kpis.outOfStockCount} out of stock · reorder soon`
                : 'At or below reorder threshold'}
            </span>
          ) : (
            <span className="text-[#5C6470]">No inventory data available</span>
          )}
        </div>
      </div>
    </section>
  );
}
