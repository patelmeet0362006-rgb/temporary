import { SlidersHorizontal } from 'lucide-react';
import { getInventoryHealth, type InventoryItem } from '../../types/inventory';
import { Button } from '../ui/Button';
import { StatusLabel } from '../ui/StatusLabel';

interface InventoryTableProps {
  items: InventoryItem[];
  canAdjust: boolean;
  onAdjust: (item: InventoryItem) => void;
  hasActiveFilters: boolean;
  onResetFilters?: () => void;
}

export function InventoryTable({
  items,
  canAdjust,
  onAdjust,
  hasActiveFilters,
  onResetFilters,
}: InventoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[820px]">
        <thead>
          <tr className="bg-[#F4EEE4] border-b border-[#E8DDD0] text-[12px] font-medium text-[#6E5C60]">
            <th scope="col" className="py-2.5 px-5 whitespace-nowrap">Product</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">SKU / Barcode</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">Stock Level</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">On Hand</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Threshold</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">Status</th>
            <th scope="col" className="py-2.5 px-5 text-right whitespace-nowrap">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E8DDD0] text-[13px]">
          {items.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-12 px-5 text-center text-[#6E5C60]">
                {hasActiveFilters ? (
                  <>
                    No inventory items match your current filters.{' '}
                    {onResetFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="text-[#7D2435] font-medium hover:underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    )}
                  </>
                ) : (
                  'No inventory data available.'
                )}
              </td>
            </tr>
          ) : (
            items.map((item) => {
              const health = getInventoryHealth(item);
              const ratio = Math.min(
                100,
                Math.round((item.currentStock / Math.max(1, item.minThreshold)) * 100)
              );
              const barColor =
                health === 'out_of_stock'
                  ? 'bg-[#A62E37]'
                  : health === 'low_stock'
                  ? 'bg-[#8A5A12]'
                  : 'bg-[#1F6B4A]';

              return (
                <tr key={item.id} className="h-[56px] hover:bg-[#FBF7F1] transition-colors">
                  <td className="py-2.5 px-5">
                    <div className="font-medium text-[#7D2435] leading-tight">
                      {item.productName}
                    </div>
                    <div className="text-[11px] text-[#6E5C60] mt-0.5 flex items-center gap-1.5">
                      <span>{item.category}</span>
                      <span className="text-[#D8C7AE]" aria-hidden="true">&middot;</span>
                      <span>Updated {item.updatedAt}</span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 font-[var(--font-mono)] whitespace-nowrap">
                    <div className="text-[12px] font-medium text-[#7D2435]">{item.sku}</div>
                    <div className="text-[11px] text-[#6E5C60] mt-0.5">{item.barcode}</div>
                  </td>

                  <td className="py-2.5 px-3 w-[160px]">
                    <div
                      className="h-[4px] w-full bg-[#F0E7DB] rounded-full overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{
                          width: `${health === 'out_of_stock' ? 4 : Math.max(8, ratio)}%`,
                        }}
                      />
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] font-medium text-[#7D2435] tabular-nums whitespace-nowrap">
                    {item.currentStock}
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] text-[#6E5C60] tabular-nums whitespace-nowrap">
                    {item.minThreshold}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {health === 'out_of_stock' && (
                      <StatusLabel tone="danger" label="Out of stock" />
                    )}
                    {health === 'low_stock' && <StatusLabel tone="warning" label="Low stock" />}
                    {health === 'in_stock' && <StatusLabel tone="success" label="In stock" />}
                  </td>

                  <td className="py-2.5 px-5 text-right whitespace-nowrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!canAdjust}
                      onClick={() => onAdjust(item)}
                      title={
                        canAdjust
                          ? `Record stock adjustment for ${item.productName}`
                          : 'Shop Owner permission required to adjust stock'
                      }
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                      Adjust
                    </Button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
