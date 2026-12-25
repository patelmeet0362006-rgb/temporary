import { AnimatePresence, m } from 'motion/react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '../../types/pos';
import { formatINR } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { TABLE_HEAD_ROW_CLASS } from '../ui/DataTable';
import { EmptyState } from '../ui/StateFeedback';

interface PosCartTableProps {
  cart: CartItem[];
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemove: (productId: string) => void;
}

export function PosCartTable({ cart, onUpdateQty, onRemove }: PosCartTableProps) {
  const unitCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Card className="overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-line flex items-center justify-between gap-3">
        <h2 className="text-[14px] font-semibold text-ink">Current Cart</h2>
        <span className="font-[var(--font-mono)] text-[11px] text-ink-muted tabular-nums">
          {unitCount} unit(s)
        </span>
      </div>

      {cart.length === 0 ? (
        <EmptyState
          title="Cart is empty"
          description="Scan a barcode, enter a code above, or add a product from the catalog lookup below."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={TABLE_HEAD_ROW_CLASS}>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Item</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Unit Price</th>
                <th className="py-2.5 px-3 text-center whitespace-nowrap">Qty</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Line Total</th>
                <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13px]">
              <AnimatePresence initial={false}>
                {cart.map((item) => {
                  const atStockLimit = item.quantity >= item.product.stockQty;
                  return (
                    <m.tr
                      key={item.product.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 14 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="hover:bg-surface-muted transition-colors"
                    >
                      <td className="py-3 px-4 sm:px-5">
                        <div className="font-medium text-ink">{item.product.name}</div>
                        <div className="text-[11px] text-ink-muted font-[var(--font-mono)] mt-0.5">
                          {item.product.sku} &middot; Stock: {item.product.stockQty}
                        </div>
                        {atStockLimit && (
                          <div className="text-[11px] text-warning font-medium mt-1">
                            Stock limit reached for this bill
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-[var(--font-mono)] tabular-nums whitespace-nowrap text-ink-soft">
                        {formatINR(item.unitPrice, true)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="inline-flex items-center border border-line rounded-[7px] bg-surface overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer transition-colors"
                            aria-label={`Decrease quantity for ${item.product.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <m.span
                            key={item.quantity}
                            initial={{ scale: 1.35 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                            className="min-w-[30px] text-center font-[var(--font-mono)] text-[12px] font-medium tabular-nums text-ink inline-block"
                          >
                            {item.quantity}
                          </m.span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer transition-colors"
                            aria-label={`Increase quantity for ${item.product.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-[var(--font-mono)] font-medium tabular-nums text-ink whitespace-nowrap">
                        {formatINR(item.quantity * item.unitPrice - item.discountAmount, true)}
                      </td>
                      <td className="py-3 px-4 sm:px-5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemove(item.product.id)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </m.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
