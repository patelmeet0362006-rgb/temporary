import { m } from 'motion/react';
import { CheckCircle2, FileDown } from 'lucide-react';
import type { SaleConfirmation } from '../../types/pos';
import { formatINR } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface PosConfirmationProps {
  confirmation: SaleConfirmation;
  downloadingPdf: boolean;
  onDownloadPdf: () => void;
  onNewBill: () => void;
}

export function PosConfirmation({
  confirmation,
  downloadingPdf,
  onDownloadPdf,
  onNewBill,
}: PosConfirmationProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="p-5 border-positive-border bg-positive-soft/60">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <m.span
              className="shrink-0 mt-0.5"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <CheckCircle2 className="w-5 h-5 text-positive" aria-hidden="true" />
            </m.span>
            <div>
              <h2 className="text-[15px] font-semibold text-positive">
                Bill confirmed &mdash; {confirmation.invoiceNumber}
              </h2>
              <p className="text-[13px] text-positive mt-0.5">
                Customer: {confirmation.isGuest ? 'Guest' : confirmation.customerName} &middot;
                Payment: {confirmation.paymentMethod.toUpperCase()} &middot; Total:{' '}
                <strong className="font-[var(--font-mono)] tabular-nums">
                  {formatINR(confirmation.grandTotal, true)}
                </strong>
              </p>
              {confirmation.duplicateProtected && (
                <p className="text-[12px] text-positive mt-1">
                  Duplicate submission detected &mdash; original invoice returned without deducting
                  stock again.
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              loading={downloadingPdf}
              onClick={onDownloadPdf}
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              PDF Invoice
            </Button>
            <Button variant="brand" size="sm" onClick={onNewBill}>
              New Bill
            </Button>
          </div>
        </div>

        {confirmation.updatedStock.length > 0 && (
          <div className="mt-4 pt-3 border-t border-positive-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {confirmation.updatedStock.map((row) => (
              <div
                key={row.productId}
                className="bg-surface border border-positive-border rounded-[8px] px-3 py-2 text-[12px] flex items-center justify-between gap-2"
              >
                <span className="text-ink font-medium truncate">{row.productName}</span>
                <span className="font-[var(--font-mono)] text-positive tabular-nums shrink-0">
                  {row.previousStock} &rarr; {row.remainingStock}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </m.div>
  );
}
