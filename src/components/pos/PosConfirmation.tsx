import { m, useReducedMotion } from 'motion/react';
import { Check, FileDown, ReceiptText } from 'lucide-react';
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

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const STAMP: [number, number, number, number] = [0.34, 1.56, 0.64, 1];

export function PosConfirmation({
  confirmation,
  downloadingPdf,
  onDownloadPdf,
  onNewBill,
}: PosConfirmationProps) {
  const reduce = useReducedMotion();

  return (
    <m.div
      role="status"
      aria-live="polite"
      initial={reduce ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
    >
      <Card className="p-5 border-positive-border bg-positive-soft/60 overflow-hidden relative">
        {/* Champagne confirmation rule sweeps across the top edge */}
        <m.span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-positive via-champagne to-coral"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        />

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <m.span
              className="shrink-0 mt-0.5 w-7 h-7 rounded-full bg-positive text-white flex items-center justify-center shadow-[0_6px_14px_-8px_rgba(31,107,74,0.9)]"
              initial={reduce ? false : { scale: 0.4, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.36, delay: 0.06, ease: STAMP }}
            >
              <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" />
            </m.span>
            <div>
              <h2 className="text-[15px] font-semibold text-positive flex flex-wrap items-center gap-2">
                Your bill is ready!
                <span className="inline-flex items-center gap-1 rounded-full border border-champagne-border bg-champagne-soft px-2 py-0.5 font-[var(--font-mono)] text-[12px] font-semibold text-champagne-ink tabular-nums">
                  <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
                  {confirmation.invoiceNumber}
                </span>
              </h2>
              <p className="text-[13px] text-positive mt-1">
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
            <Button variant="primary" size="sm" onClick={onNewBill}>
              New Bill
            </Button>
          </div>
        </div>

        {confirmation.updatedStock.length > 0 && (
          <div className="mt-4 pt-3 border-t border-positive-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {confirmation.updatedStock.map((row, index) => (
              <m.div
                key={row.productId}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.1 + index * 0.04, ease: EASE }}
                className="bg-surface border border-positive-border rounded-[8px] px-3 py-2 text-[12px] flex items-center justify-between gap-2"
              >
                <span className="text-ink font-medium truncate">{row.productName}</span>
                <span className="font-[var(--font-mono)] text-positive tabular-nums shrink-0">
                  {row.previousStock} &rarr; {row.remainingStock}
                </span>
              </m.div>
            ))}
          </div>
        )}
      </Card>
    </m.div>
  );
}
