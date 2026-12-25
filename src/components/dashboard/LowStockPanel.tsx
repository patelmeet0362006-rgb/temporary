import { useMemo } from 'react';
import { m } from 'motion/react';
import { ArrowRight, PackageCheck } from 'lucide-react';
import type { LowStockItem } from '../../types/dashboard';
import { Card } from '../ui/Card';
import { StatusLabel } from '../ui/StatusLabel';

interface LowStockPanelProps {
  items: LowStockItem[];
  onViewInventory: () => void;
}

function severityScore(item: LowStockItem): number {
  if (item.remainingQty <= 0) return -1;
  return item.remainingQty / Math.max(1, item.minThreshold);
}

export function LowStockPanel({ items, onViewInventory }: LowStockPanelProps) {
  const sortedItems = useMemo(
    () => [...items].sort((a, b) => severityScore(a) - severityScore(b)),
    [items]
  );

  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-line">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">Low Stock Alerts</h2>
            <p className="text-[12px] text-ink-muted mt-0.5">
              Items at or below reorder threshold
            </p>
          </div>
          <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-2 rounded-full bg-warning-soft border border-warning-border font-[var(--font-mono)] text-[11px] font-medium text-warning tabular-nums">
            {sortedItems.length}
          </span>
        </div>

        {sortedItems.length === 0 ? (
          <div className="my-4 py-10 px-4 bg-surface-muted border border-dashed border-line rounded-[8px] flex flex-col items-center justify-center text-center">
            <div className="w-9 h-9 rounded-[9px] bg-rail text-ink-muted flex items-center justify-center mb-2.5">
              <PackageCheck className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="text-[13px] font-medium text-ink">No low-stock alerts</p>
            <p className="text-[12px] text-ink-muted mt-1 leading-relaxed max-w-[240px]">
              Items reaching their reorder threshold will appear here automatically.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {sortedItems.map((item) => {
              const isOut = item.remainingQty === 0;
              const ratio = Math.min(
                100,
                Math.round((item.remainingQty / Math.max(1, item.minThreshold)) * 100)
              );

              return (
                <li key={item.sku} className="py-3 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-ink truncate">{item.name}</div>
                      <div className="text-[11px] text-ink-muted flex items-center gap-1.5 mt-0.5">
                        <span className="font-[var(--font-mono)]">{item.sku}</span>
                        <span className="text-line-strong" aria-hidden="true">
                          &middot;
                        </span>
                        <span>{item.category}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-[var(--font-mono)] text-[12px] font-medium text-ink tabular-nums">
                        {item.remainingQty}
                        <span className="text-ink-faint font-normal"> / {item.minThreshold}</span>
                      </div>
                      <div className="mt-0.5 flex justify-end">
                        <StatusLabel
                          tone={isOut ? 'danger' : 'warning'}
                          label={isOut ? 'Out of stock' : 'Low stock'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Slim threshold bar */}
                  <div className="h-[4px] w-full bg-rail rounded-full overflow-hidden" aria-hidden="true">
                    <m.div
                      className={`h-full rounded-full ${isOut ? 'bg-danger' : 'bg-warning'}`}
                      style={{
                        width: `${isOut ? 4 : Math.max(8, ratio)}%`,
                        transformOrigin: 'left',
                      }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="pt-3.5 border-t border-line mt-2">
        <button
          type="button"
          onClick={onViewInventory}
          className="w-full inline-flex items-center justify-between text-[13px] font-medium text-sapphire hover:text-sapphire-hover py-1 cursor-pointer transition-colors"
        >
          <span>View Inventory</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}
