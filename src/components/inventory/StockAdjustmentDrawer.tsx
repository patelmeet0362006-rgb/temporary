import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { isApiError } from '../../types/api';
import type {
  CreateStockAdjustmentPayload,
  InventoryItem,
  ManualAdjustmentType,
} from '../../types/inventory';
import { Button } from '../ui/Button';

interface StockAdjustmentDrawerProps {
  open: boolean;
  items: InventoryItem[];
  preselectedItem: InventoryItem | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateStockAdjustmentPayload) => Promise<void>;
}

interface AdjustmentErrors {
  productId?: string;
  quantity?: string;
  reason?: string;
}

const ADJUSTMENT_TYPES: Array<{ value: ManualAdjustmentType; label: string; direction: '+' | '-' }> = [
  { value: 'adjustment_in', label: 'Manual Restock (+)', direction: '+' },
  { value: 'sales_return', label: 'Sellable Return (+)', direction: '+' },
  { value: 'adjustment_out', label: 'Damage / Shrinkage (−)', direction: '-' },
];

export function StockAdjustmentDrawer({
  open,
  items,
  preselectedItem,
  submitting,
  onClose,
  onSubmit,
}: StockAdjustmentDrawerProps) {
  const [productId, setProductId] = useState('');
  const [type, setType] = useState<ManualAdjustmentType>('adjustment_in');
  const [quantity, setQuantity] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<AdjustmentErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setProductId(preselectedItem?.productId ?? items[0]?.productId ?? '');
    setType('adjustment_in');
    setQuantity('');
    setReferenceId('');
    setReason('');
    setErrors({});
    setSubmitError(null);
  }, [open, preselectedItem, items]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const selectedItem = items.find((item) => item.productId === productId) ?? null;
  const qtyNum = Number(quantity);
  const hasValidQty = quantity !== '' && Number.isInteger(qtyNum) && qtyNum > 0;
  const delta = type === 'adjustment_out' ? -qtyNum : qtyNum;
  const projectedStock = selectedItem && hasValidQty ? selectedItem.currentStock + delta : null;
  const wouldGoNegative = projectedStock !== null && projectedStock < 0;

  const validate = (): CreateStockAdjustmentPayload | null => {
    const next: AdjustmentErrors = {};
    if (!productId) {
      next.productId = 'Select a product from inventory.';
    }
    if (!hasValidQty) {
      next.quantity = 'Enter a whole number greater than 0.';
    } else if (wouldGoNegative) {
      next.quantity = `Cannot deduct ${qtyNum} units (only ${selectedItem?.currentStock ?? 0} in stock).`;
    }
    if (reason.trim().length < 4) {
      next.reason = 'Provide a short reason for this stock movement.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return null;

    return {
      productId,
      type,
      quantity: qtyNum,
      reason: reason.trim(),
      referenceId: referenceId.trim() || undefined,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const payload = validate();
    if (!payload) return;

    try {
      await onSubmit(payload);
    } catch (err) {
      if (isApiError(err) && err.fieldErrors) {
        setErrors((prev) => ({
          ...prev,
          productId: err.fieldErrors?.productId ?? prev.productId,
          quantity: err.fieldErrors?.quantity ?? prev.quantity,
          reason: err.fieldErrors?.reason ?? prev.reason,
        }));
      }
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to record stock adjustment.'
      );
    }
  };

  const fieldBase = (hasError?: string) =>
    `w-full h-10 px-3 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] transition-colors ${
      hasError
        ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/12'
        : 'border-[#E2E4E9] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:ring-[#254E8A]/12'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-adjustment-title"
    >
      <div
        className="fixed inset-0 bg-[#161920]/40"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[460px] h-full bg-white border-l border-[#E2E4E9] shadow-[0_12px_32px_rgba(22,25,32,0.14)] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E2E4E9] flex items-start justify-between gap-4">
          <div>
            <h2 id="stock-adjustment-title" className="text-[17px] font-semibold text-[#161920]">
              Record Stock Adjustment
            </h2>
            <p className="text-[12px] text-[#5C6470] mt-0.5">
              Every change is logged in the stock movements ledger.
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="p-1.5 rounded-[6px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer disabled:opacity-40"
            aria-label="Close adjustment drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="stock-adjustment-form" onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {submitError && (
            <div
              role="alert"
              className="bg-[#FEF3F2] border border-[#FECACA] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[#B42318]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{submitError}</span>
            </div>
          )}

          <div>
            <label htmlFor="adj-product" className="block text-[13px] font-medium text-[#161920] mb-1">
              Product <span className="text-[#B42318]">*</span>
            </label>
            <select
              id="adj-product"
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                if (errors.productId) setErrors((p) => ({ ...p, productId: undefined }));
              }}
              disabled={items.length === 0}
              className={`${fieldBase(errors.productId)} disabled:bg-[#F4F5F7] disabled:text-[#5C6470]`}
            >
              {items.length === 0 ? (
                <option value="">No products available yet</option>
              ) : (
                items.map((item) => (
                  <option key={item.productId} value={item.productId}>
                    {item.productName} ({item.sku}) &mdash; {item.currentStock} in stock
                  </option>
                ))
              )}
            </select>
            {errors.productId && (
              <p className="mt-1 text-[11px] text-[#B42318]">{errors.productId}</p>
            )}
          </div>

          <div>
            <label htmlFor="adj-type" className="block text-[13px] font-medium text-[#161920] mb-1">
              Adjustment Type <span className="text-[#B42318]">*</span>
            </label>
            <select
              id="adj-type"
              value={type}
              onChange={(e) => setType(e.target.value as ManualAdjustmentType)}
              className={fieldBase()}
            >
              {ADJUSTMENT_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="adj-qty" className="block text-[13px] font-medium text-[#161920] mb-1">
                Quantity <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="adj-qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (errors.quantity) setErrors((p) => ({ ...p, quantity: undefined }));
                }}
                placeholder="0"
                className={`${fieldBase(errors.quantity)} font-[var(--font-mono)] tabular-nums`}
              />
              {errors.quantity && (
                <p className="mt-1 text-[11px] text-[#B42318]">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label htmlFor="adj-ref" className="block text-[13px] font-medium text-[#161920] mb-1">
                Reference ID (optional)
              </label>
              <input
                id="adj-ref"
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="Invoice or note ID"
                className={`${fieldBase()} font-[var(--font-mono)]`}
              />
            </div>
          </div>

          {selectedItem && projectedStock !== null && (
            <div
              className={`rounded-[6px] border px-3.5 py-2.5 flex items-center justify-between text-[12px] ${
                wouldGoNegative
                  ? 'bg-[#FEF3F2] border-[#FECACA] text-[#B42318]'
                  : 'bg-[#F4F5F7] border-[#E2E4E9] text-[#343942]'
              }`}
            >
              <span className="font-medium">
                {wouldGoNegative ? 'Insufficient stock for deduction' : 'Projected stock level'}
              </span>
              <span className="font-[var(--font-mono)] font-medium tabular-nums">
                {selectedItem.currentStock} &rarr; {projectedStock}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="adj-reason" className="block text-[13px] font-medium text-[#161920] mb-1">
              Reason / Audit Note <span className="text-[#B42318]">*</span>
            </label>
            <textarea
              id="adj-reason"
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (errors.reason) setErrors((p) => ({ ...p, reason: undefined }));
              }}
              placeholder="Explain why stock quantity is being adjusted"
              className={`w-full px-3 py-2 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] resize-none ${
                errors.reason
                  ? 'border-[#B42318] focus:ring-[#B42318]/12'
                  : 'border-[#E2E4E9] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:ring-[#254E8A]/12'
              }`}
            />
            {errors.reason && <p className="mt-1 text-[11px] text-[#B42318]">{errors.reason}</p>}
          </div>
        </form>

        <div className="px-6 py-4 border-t border-[#E2E4E9] flex items-center justify-end gap-2.5">
          <Button variant="secondary" size="md" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="stock-adjustment-form"
            variant="primary"
            size="md"
            loading={submitting}
          >
            Record Adjustment
          </Button>
        </div>
      </div>
    </div>
  );
}
