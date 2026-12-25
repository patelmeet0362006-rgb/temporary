import { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import type { RecentSale } from '../../types/dashboard';
import { formatINR } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { StatusLabel } from '../ui/StatusLabel';

interface InvoiceDrawerProps {
  sale: RecentSale | null;
  onClose: () => void;
}

export function InvoiceDrawer({ sale, onClose }: InvoiceDrawerProps) {
  useEffect(() => {
    if (!sale) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sale, onClose]);

  if (!sale) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="invoice-drawer-title">
      <div className="fixed inset-0 bg-[#161920]/40" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-[460px] h-full bg-white border-l border-[#E2E4E9] shadow-[0_12px_32px_rgba(22,25,32,0.14)] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E2E4E9] flex items-start justify-between gap-4">
          <div>
            <div className="text-[12px] text-[#5C6470]">Invoice Details</div>
            <h2
              id="invoice-drawer-title"
              className="font-[var(--font-mono)] text-[17px] font-semibold text-[#161920] mt-0.5"
            >
              {sale.invoiceNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[6px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer"
            aria-label="Close invoice preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-[13px] pb-5 border-b border-[#E2E4E9]">
            <div>
              <div className="text-[11px] text-[#5C6470] mb-0.5">Customer</div>
              <div className="font-medium text-[#161920]">{sale.customerName}</div>
              {sale.isGuest && (
                <div className="text-[11px] text-[#5C6470]">Walk-in Guest checkout</div>
              )}
            </div>
            <div>
              <div className="text-[11px] text-[#5C6470] mb-0.5">Status</div>
              <StatusLabel
                tone={sale.status === 'paid' ? 'success' : 'neutral'}
                label={sale.status === 'paid' ? 'Paid' : 'Returned'}
              />
            </div>
            <div>
              <div className="text-[11px] text-[#5C6470] mb-0.5">Date &amp; Time</div>
              <div className="text-[#343942]">{sale.dateLabel}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#5C6470] mb-0.5">Payment Method</div>
              <div className="text-[#343942]">{sale.paymentMethod}</div>
            </div>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-[#161920] mb-2.5">Line Items</h3>
            <div className="border border-[#E2E4E9] rounded-[8px] overflow-hidden">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#F4F5F7] border-b border-[#E2E4E9] text-[11px] font-medium text-[#5C6470]">
                    <th className="py-2 px-3">Item</th>
                    <th className="py-2 px-2 text-right">Qty</th>
                    <th className="py-2 px-2 text-right">Rate</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E4E9]">
                  {sale.items.map((line) => (
                    <tr key={line.sku}>
                      <td className="py-2.5 px-3">
                        <div className="text-[#161920] font-medium leading-tight">{line.name}</div>
                        <div className="font-[var(--font-mono)] text-[11px] text-[#5C6470] mt-0.5">
                          {line.sku}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-[var(--font-mono)] text-[12px] tabular-nums">
                        {line.quantity}
                      </td>
                      <td className="py-2.5 px-2 text-right font-[var(--font-mono)] text-[12px] text-[#5C6470] tabular-nums">
                        {formatINR(line.unitPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] font-medium text-[#161920] tabular-nums">
                        {formatINR(line.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 text-[14px]">
            <span className="font-medium text-[#343942]">Invoice Total</span>
            <span className="font-[var(--font-mono)] text-[18px] font-semibold text-[#161920] tabular-nums">
              {formatINR(sale.totalAmount, true)}
            </span>
          </div>

          <div className="bg-[#F4F5F7] border border-[#E2E4E9] rounded-[6px] px-3.5 py-2.5 text-[12px] text-[#5C6470] leading-relaxed">
            PDF invoice export is unavailable for this record.
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#E2E4E9] flex items-center justify-between gap-3">
          <Button variant="secondary" size="sm" disabled>
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Download PDF
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
