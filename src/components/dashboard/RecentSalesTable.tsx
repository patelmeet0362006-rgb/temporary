import { useMemo, useState } from 'react';
import { ReceiptText, Search, X } from 'lucide-react';
import type { RecentSale } from '../../types/dashboard';
import { formatINR } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { StatusLabel } from '../ui/StatusLabel';

interface RecentSalesTableProps {
  sales: RecentSale[];
  selectedSaleId?: string | null;
  onSelectSale: (sale: RecentSale) => void;
  onViewReports: () => void;
}

function getCustomerInitials(name: string, isGuest: boolean): string {
  if (isGuest) return 'G';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function RecentSalesTable({
  sales,
  selectedSaleId,
  onSelectSale,
  onViewReports,
}: RecentSalesTableProps) {
  const [query, setQuery] = useState('');

  const filteredSales = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return sales;
    return sales.filter(
      (sale) =>
        sale.invoiceNumber.toLowerCase().includes(normalized) ||
        sale.customerName.toLowerCase().includes(normalized) ||
        sale.paymentMethod.toLowerCase().includes(normalized)
    );
  }, [sales, query]);

  return (
    <Card className="overflow-hidden flex flex-col">
      <div className="p-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">Recent Bills</h2>
          <p className="text-[12px] text-ink-muted mt-0.5">
            Select any invoice row to inspect line items
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-[220px]">
            <Search
              className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search invoice or customer"
              aria-label="Search recent bills"
              className="w-full h-9 pl-8 pr-8 text-[13px] text-ink placeholder:text-ink-faint bg-surface border border-line rounded-control hover:border-line-strong focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onViewReports}
            className="text-[12px] font-medium text-burgundy hover:text-burgundy-hover hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            All reports
          </button>
        </div>
      </div>

      <div className="overflow-auto max-h-[420px]">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="text-[11.5px] font-medium text-ink-muted">
              <th
                scope="col"
                className="sticky top-0 z-10 bg-surface-muted border-b border-line py-2.5 px-5 whitespace-nowrap"
              >
                Invoice
              </th>
              <th
                scope="col"
                className="sticky top-0 z-10 bg-surface-muted border-b border-line py-2.5 px-3 whitespace-nowrap"
              >
                Customer
              </th>
              <th
                scope="col"
                className="sticky top-0 z-10 bg-surface-muted border-b border-line py-2.5 px-3 text-right whitespace-nowrap"
              >
                Items
              </th>
              <th
                scope="col"
                className="sticky top-0 z-10 bg-surface-muted border-b border-line py-2.5 px-3 whitespace-nowrap"
              >
                Payment
              </th>
              <th
                scope="col"
                className="sticky top-0 z-10 bg-surface-muted border-b border-line py-2.5 px-3 text-right whitespace-nowrap"
              >
                Total
              </th>
              <th
                scope="col"
                className="sticky top-0 z-10 bg-surface-muted border-b border-line py-2.5 px-5 whitespace-nowrap"
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-[13px]">
            {filteredSales.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-5 text-center">
                  {query.trim() ? (
                    <span className="text-ink-muted">
                      No bills match &ldquo;{query}&rdquo;.{' '}
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="text-burgundy font-medium hover:underline cursor-pointer"
                      >
                        Clear search
                      </button>
                    </span>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-2">
                      <div className="w-9 h-9 rounded-[9px] bg-rail text-ink-muted flex items-center justify-center mb-2.5">
                        <ReceiptText className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <p className="text-[13px] font-medium text-ink">No recent bills yet</p>
                      <p className="text-[12px] text-ink-muted mt-1">
                        Completed invoices from POS Billing will appear here.
                      </p>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              filteredSales.map((sale) => {
                const isSelected = selectedSaleId === sale.id;
                return (
                  <tr
                    key={sale.id}
                    onClick={() => onSelectSale(sale)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectSale(sale);
                      }
                    }}
                    tabIndex={0}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`h-[44px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-burgundy ${
                      isSelected
                        ? 'bg-burgundy-soft hover:bg-burgundy-soft'
                        : 'hover:bg-surface-muted focus:bg-surface-muted'
                    }`}
                  >
                    <td className="py-2 px-5 font-[var(--font-mono)] text-[12px] font-medium text-ink whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`w-[2px] h-4 rounded-full ${
                            isSelected ? 'bg-burgundy' : 'bg-transparent'
                          }`}
                          aria-hidden="true"
                        />
                        {sale.invoiceNumber}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-ink-soft">
                      <div className="flex items-center gap-2.5 whitespace-nowrap">
                        <span
                          className="w-6 h-6 rounded-[5px] bg-rail text-ink-soft text-[10px] font-semibold inline-flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          {getCustomerInitials(sale.customerName, sale.isGuest)}
                        </span>
                        <span>{sale.customerName}</span>
                        {sale.isGuest && (
                          <span className="text-[11px] text-ink-muted">&middot; Guest</span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 px-3 text-right font-[var(--font-mono)] text-[12px] text-ink-soft tabular-nums">
                      {sale.itemCount}
                    </td>
                    <td className="py-2 px-3 text-ink-soft whitespace-nowrap">
                      {sale.paymentMethod}
                      <span className="text-line-strong"> &middot; </span>
                      <span className="text-[12px] text-ink-muted">{sale.dateLabel}</span>
                    </td>
                    <td className="py-2 px-3 text-right font-[var(--font-mono)] font-medium text-ink tabular-nums whitespace-nowrap">
                      {formatINR(sale.totalAmount)}
                    </td>
                    <td className="py-2 px-5 whitespace-nowrap">
                      <StatusLabel
                        tone={sale.status === 'paid' ? 'success' : 'neutral'}
                        label={sale.status === 'paid' ? 'Paid' : 'Returned'}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
