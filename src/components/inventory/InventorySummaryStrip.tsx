import { AlertTriangle } from 'lucide-react';
import type { InventorySummary } from '../../types/inventory';
import { SummaryStrip } from '../ui/SummaryStrip';

interface InventorySummaryStripProps {
  summary: InventorySummary | null;
}

export function InventorySummaryStrip({ summary }: InventorySummaryStripProps) {
  return (
    <SummaryStrip
      ariaLabel="Inventory summary"
      items={[
        {
          label: 'Tracked SKUs',
          value: summary ? summary.trackedSkus : '—',
          helper: summary ? 'Active stock items' : 'No inventory items yet',
        },
        {
          label: 'Total Units',
          value: summary ? summary.totalUnits.toLocaleString('en-IN') : '—',
          helper: summary ? 'Available on hand' : 'No stock counts loaded',
        },
        {
          label: 'Low Stock',
          value: summary ? summary.lowStockCount : '—',
          tone: 'warning',
          helper: summary ? (
            <span className="inline-flex items-center gap-1 text-[#8A5A12]">
              <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
              At or below threshold
            </span>
          ) : (
            'No threshold alerts'
          ),
        },
        {
          label: 'Out of Stock',
          value: summary ? summary.outOfStockCount : '—',
          tone: 'danger',
          helper: summary ? 'Needs immediate restock' : 'No stockout alerts',
        },
      ]}
    />
  );
}
