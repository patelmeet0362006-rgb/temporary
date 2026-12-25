import { ArrowRight, PackageCheck } from 'lucide-react';
import type { LowStockItem } from '../../types/dashboard';
import { Card } from '../ui/Card';
import { StatusLabel } from '../ui/StatusLabel';

interface LowStockPanelProps {
  items: LowStockItem[];
  onViewInventory: () => void;
}

export function LowStockPanel({ items, onViewInventory }: LowStockPanelProps) {
  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-[#E2E4E9]">
          <div>
            <h2 className="text-[15px] font-semibold text-[#161920]">Low Stock Alerts</h2>
            <p className="text-[12px] text-[#5C6470] mt-0.5">
              Items at or below reorder threshold
            </p>
          </div>
          <span className="font-[var(--font-mono)] text-[12px] font-medium text-[#5C6470] tabular-nums">
            {items.length}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="my-4 py-10 px-4 bg-[#F8F9FB] border border-dashed border-[#E2E4E9] rounded-[6px] flex flex-col items-center justify-center text-center">
            <div className="w-9 h-9 rounded-[8px] bg-[#ECEEF2] text-[#5C6470] flex items-center justify-center mb-2.5">
              <PackageCheck className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="text-[13px] font-medium text-[#161920]">No low-stock alerts</p>
            <p className="text-[12px] text-[#5C6470] mt-1 leading-relaxed max-w-[240px]">
              Items reaching their reorder threshold will appear here automatically.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E4E9]">
            {items.map((item) => {
              const isOut = item.remainingQty === 0;
              const ratio = Math.min(100, Math.round((item.remainingQty / Math.max(1, item.minThreshold)) * 100));

              return (
                <li key={item.sku} className="py-3 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#161920] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#5C6470] flex items-center gap-1.5 mt-0.5">
                        <span className="font-[var(--font-mono)]">{item.sku}</span>
                        <span className="text-[#CBCFD8]" aria-hidden="true">&middot;</span>
                        <span>{item.category}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-[var(--font-mono)] text-[12px] font-medium text-[#161920] tabular-nums">
                        {item.remainingQty}
                        <span className="text-[#7E8794] font-normal"> / {item.minThreshold}</span>
                      </div>
                      <div className="mt-0.5 flex justify-end">
                        <StatusLabel
                          tone={isOut ? 'danger' : 'warning'}
                          label={isOut ? 'Out of stock' : 'Low stock'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Slim threshold progress bar */}
                  <div className="h-[4px] w-full bg-[#ECEEF2] rounded-full overflow-hidden" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${isOut ? 'bg-[#B42318]' : 'bg-[#A16207]'}`}
                      style={{ width: `${isOut ? 4 : Math.max(8, ratio)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="pt-3.5 border-t border-[#E2E4E9] mt-2">
        <button
          type="button"
          onClick={onViewInventory}
          className="w-full inline-flex items-center justify-between text-[13px] font-medium text-[#254E8A] hover:text-[#1C3D6E] py-1 cursor-pointer transition-colors"
        >
          <span>View Inventory</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}
