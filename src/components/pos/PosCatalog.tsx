import { useMemo } from 'react';
import { Plus, Search } from 'lucide-react';
import type { PosCatalogProduct } from '../../types/pos';
import { formatINR } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface PosCatalogProps {
  catalog: PosCatalogProduct[];
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: (product: PosCatalogProduct) => void;
}

export function PosCatalog({
  catalog,
  loading,
  search,
  onSearchChange,
  onAdd,
}: PosCatalogProps) {
  const filteredCatalog = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return catalog;
    return catalog.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.barcode.toLowerCase().includes(query)
    );
  }, [catalog, search]);

  return (
    <Card className="overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-[14px] font-semibold text-ink">Product Lookup</h2>
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search product name, SKU, or barcode"
            aria-label="Search POS product catalog"
            className="w-full h-9 pl-8 pr-3 text-[13px] text-ink placeholder:text-ink-faint bg-surface border border-line rounded-control hover:border-line-strong focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-5 space-y-3" aria-busy="true" aria-label="Loading catalog">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="skeleton h-3 w-40" />
                <div className="skeleton h-2.5 w-56" />
              </div>
              <div className="skeleton h-8 w-16" />
            </div>
          ))}
        </div>
      ) : catalog.length === 0 ? (
        <div className="p-6 text-center text-[13px] text-ink-muted">
          No active products found in the catalog yet.
        </div>
      ) : filteredCatalog.length === 0 ? (
        <div className="p-6 text-center text-[13px] text-ink-muted">
          No products match &ldquo;{search.trim()}&rdquo;.
        </div>
      ) : (
        <div className="divide-y divide-line max-h-[300px] overflow-y-auto">
          {filteredCatalog.map((product) => (
            <div
              key={product.id}
              className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-surface-muted transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-ink truncate">{product.name}</div>
                <div className="text-[11px] text-ink-muted font-[var(--font-mono)]">
                  {product.sku} &middot; {product.barcode} &middot;{' '}
                  <span className={product.stockQty <= 0 ? 'text-danger' : ''}>
                    Stock: {product.stockQty}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-[var(--font-mono)] text-[13px] font-medium text-ink tabular-nums">
                  {formatINR(product.sellingPrice)}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={product.stockQty <= 0}
                  onClick={() => onAdd(product)}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
