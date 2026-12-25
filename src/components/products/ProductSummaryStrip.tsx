import { AlertTriangle } from 'lucide-react';
import { getProductStockHealth, type Product } from '../../types/product';
import { SummaryStrip } from '../ui/SummaryStrip';

interface ProductSummaryStripProps {
  products: Product[];
  hasDataSource: boolean;
}

export function ProductSummaryStrip({ products, hasDataSource }: ProductSummaryStripProps) {
  const totalProducts = products.length;
  const categoriesCount = new Set(products.map((p) => p.category)).size;
  const lowStockCount = products.filter((p) => getProductStockHealth(p) === 'low_stock').length;
  const outOfStockCount = products.filter((p) => getProductStockHealth(p) === 'out_of_stock').length;

  return (
    <SummaryStrip
      ariaLabel="Catalog summary"
      items={[
        {
          label: 'Total Products',
          value: hasDataSource ? totalProducts : '—',
          helper: hasDataSource ? 'Active catalog SKUs' : 'No catalog items yet',
        },
        {
          label: 'Categories',
          value: hasDataSource ? categoriesCount : '—',
          helper: hasDataSource ? 'Product groups' : 'No categories loaded',
        },
        {
          label: 'Low Stock',
          value: hasDataSource ? lowStockCount : '—',
          tone: 'warning',
          helper: hasDataSource ? (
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
          value: hasDataSource ? outOfStockCount : '—',
          tone: 'danger',
          helper: hasDataSource ? 'Unavailable for billing' : 'No stockout alerts',
        },
      ]}
    />
  );
}
