import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Product } from '../../types/product';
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
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, deleting, onCancel]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-product-title"
    >
      <div
        className="fixed inset-0 bg-[#161920]/40"
        onClick={() => !deleting && onCancel()}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md bg-white border border-[#E2E4E9] rounded-[10px] p-6 shadow-[0_12px_32px_rgba(22,25,32,0.14)]">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#FEF3F2] border border-[#FECACA] text-[#B42318] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h2 id="delete-product-title" className="text-[16px] font-semibold text-[#161920]">
                Delete Product
              </h2>
              <p className="font-[var(--font-mono)] text-[12px] text-[#5C6470]">{product.sku}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="p-1.5 rounded-[6px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer disabled:opacity-40"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[13px] text-[#343942] leading-relaxed mb-4">
          Are you sure you want to remove{' '}
          <strong className="font-semibold text-[#161920]">{product.name}</strong> from your catalog?
          {product.stockQty > 0 && (
            <> This item currently has <span className="font-[var(--font-mono)] font-medium">{product.stockQty}</span> units recorded in stock.</>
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
            className="!bg-[#B42318] !text-white !border-[#B42318] hover:!bg-[#912018]"
          >
            Delete Product
          </Button>
        </div>
      </div>
    </div>
  );
}
