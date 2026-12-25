import { useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Product } from '../../types/product';
import { MotionDialog } from '../motion/Overlay';
import { Button } from '../ui/Button';

interface DeleteProductModalProps {
  product: Product | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteProductModal({
  product,
  deleting,
  onCancel,
  onConfirm,
}: DeleteProductModalProps) {
  // Keep rendering the last product while the exit animation plays.
  const lastProductRef = useRef<Product | null>(null);
  if (product) lastProductRef.current = product;
  const shownProduct = product ?? lastProductRef.current;

  return (
    <MotionDialog
      open={Boolean(product)}
      onClose={onCancel}
      dismissible={!deleting}
      label="Delete Product"
      labelledBy="delete-product-title"
      panelClassName="relative w-full max-w-md bg-surface border border-line rounded-panel p-6 shadow-panel"
    >
      {shownProduct && (
        <>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[8px] bg-danger-soft border border-danger-border text-danger flex items-center justify-center shrink-0">
                <AlertTriangle className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <h2 id="delete-product-title" className="text-[16px] font-semibold text-ink">
                  Delete Product
                </h2>
                <p className="font-[var(--font-mono)] text-[12px] text-ink-muted">{shownProduct.sku}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={deleting}
              onClick={onCancel}
              className="p-1.5 rounded-[6px] text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer disabled:opacity-40"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[13px] text-ink-soft leading-relaxed mb-4">
            Are you sure you want to remove{' '}
            <strong className="font-semibold text-ink">{shownProduct.name}</strong> from your catalog?
            {shownProduct.stockQty > 0 && (
              <>
                {' '}This item currently has{' '}
                <span className="font-[var(--font-mono)] font-medium">{shownProduct.stockQty}</span>{' '}
                units recorded in stock.
              </>
            )}
          </p>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" size="sm" onClick={onCancel} disabled={deleting}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={deleting}
              onClick={() => void onConfirm()}
              className="!bg-danger !text-on-ink !border-danger hover:!bg-danger/90"
            >
              Delete Product
            </Button>
          </div>
        </>
      )}
    </MotionDialog>
  );
}
