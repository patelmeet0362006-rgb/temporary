import { useRef } from 'react';
import { FileText, X } from 'lucide-react';
import type { RecentSale } from '../../types/dashboard';
import { formatINR } from '../../utils/formatters';
import { MotionDrawer } from '../motion/Overlay';
import { Button } from '../ui/Button';
import { StatusLabel } from '../ui/StatusLabel';

interface InvoiceDrawerProps {
  sale: RecentSale | null;
  onClose: () => void;
}

export function InvoiceDrawer({ sale, onClose }: InvoiceDrawerProps) {
  // Keep rendering the last opened invoice while the exit animation plays.
  const lastSaleRef = useRef<RecentSale | null>(null);
  if (sale) lastSaleRef.current = sale;
  const shownSale = sale ?? lastSaleRef.current;

  return (
    <MotionDrawer
      open={Boolean(sale)}
      onClose={onClose}
      side="right"
      label="Invoice details"
      labelledBy="invoice-drawer-title"
      panelClassName="w-full max-w-[460px] h-full bg-surface border-l border-line shadow-panel flex flex-col"
    >
      {shownSale && (
        <>
          <div className="px-6 py-4 border-b border-line flex items-start justify-between gap-4">
            <div>
              <div className="text-[12px] text-ink-muted">Invoice Details</div>
              <h2
                id="invoice-drawer-title"
                className="font-[var(--font-mono)] text-[17px] font-semibold text-ink mt-0.5"
              >
                {shownSale.invoiceNumber}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-[6px] text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer"
              aria-label="Close invoice preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <div className="grid grid-cols-2 gap-4 text-[13px] pb-5 border-b border-line">
              <div>
                <div className="text-[11px] text-ink-muted mb-0.5">Customer</div>
                <div className="font-medium text-ink">{shownSale.customerName}</div>
                {shownSale.isGuest && (
                  <div className="text-[11px] text-ink-muted">Walk-in Guest checkout</div>
                )}
              </div>
              <div>
                <div className="text-[11px] text-ink-muted mb-0.5">Status</div>
                <StatusLabel
                  tone={shownSale.status === 'paid' ? 'success' : 'neutral'}
                  label={shownSale.status === 'paid' ? 'Paid' : 'Returned'}
                />
              </div>
              <div>
                <div className="text-[11px] text-ink-muted mb-0.5">Date &amp; Time</div>
                <div className="text-ink-soft">{shownSale.dateLabel}</div>
              </div>
              <div>
                <div className="text-[11px] text-ink-muted mb-0.5">Payment Method</div>
                <div className="text-ink-soft">{shownSale.paymentMethod}</div>
              </div>
            </div>

            <div>
              <h3 className="text-[13px] font-semibold text-ink mb-2.5">Line Items</h3>
              <div className="border border-line rounded-[9px] overflow-hidden">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-surface-muted border-b border-line text-[11px] font-medium text-ink-muted">
                      <th className="py-2 px-3">Item</th>
                      <th className="py-2 px-2 text-right">Qty</th>
                      <th className="py-2 px-2 text-right">Rate</th>
                      <th className="py-2 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {shownSale.items.map((line) => (
                      <tr key={line.sku}>
                        <td className="py-2.5 px-3">
                          <div className="text-ink font-medium leading-tight">{line.name}</div>
                          <div className="font-[var(--font-mono)] text-[11px] text-ink-muted mt-0.5">
                            {line.sku}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-[var(--font-mono)] text-[12px] tabular-nums">
                          {line.quantity}
                        </td>
                        <td className="py-2.5 px-2 text-right font-[var(--font-mono)] text-[12px] text-ink-muted tabular-nums">
                          {formatINR(line.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] font-medium text-ink tabular-nums">
                          {formatINR(line.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 text-[14px]">
              <span className="font-medium text-ink-soft">Invoice Total</span>
              <span className="font-[var(--font-mono)] text-[18px] font-semibold text-ink tabular-nums">
                {formatINR(shownSale.totalAmount, true)}
              </span>
            </div>

            <div className="bg-surface-muted border border-line rounded-[8px] px-3.5 py-2.5 text-[12px] text-ink-muted leading-relaxed">
              PDF invoice export is unavailable for this record.
            </div>
          </div>

          <div className="px-6 py-4 border-t border-line flex items-center justify-between gap-3">
            <Button variant="secondary" size="sm" disabled>
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Download PDF
            </Button>
            <Button variant="brand" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </>
      )}
    </MotionDrawer>
  );
}
