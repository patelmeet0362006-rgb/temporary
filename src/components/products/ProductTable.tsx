import { Pencil, Trash2 } from 'lucide-react';
import { getProductStockHealth, type Product } from '../../types/product';
import { formatINR } from '../../utils/formatters';
import { StatusLabel } from '../ui/StatusLabel';

interface ProductTableProps {
  products: Product[];
  canManage: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onResetFilters?: () => void;
  hasActiveFilters: boolean;
}

export function ProductTable({
  products,
  canManage,
  onEdit,
  onDelete,
  onResetFilters,
  hasActiveFilters,
}: ProductTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[880px]">
        <thead>
          <tr className="bg-[#F4F5F7] border-b border-[#E2E4E9] text-[12px] font-medium text-[#5C6470]">
            <th scope="col" className="py-2.5 px-5 whitespace-nowrap">Product</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">SKU / Barcode</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Cost</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Selling</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Margin</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Stock</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">Status</th>
            <th scope="col" className="py-2.5 px-5 text-right whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E4E9] text-[13px]">
          {products.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-12 px-5 text-center text-[#5C6470]">
                {hasActiveFilters ? (
                  <>
                    No products match your current search or filters.{' '}
                    {onResetFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="text-[#254E8A] font-medium hover:underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    )}
                  </>
                ) : (
                  'No products added to the catalog yet.'
                )}
              </td>
            </tr>
          ) : (
            products.map((product) => {
              const health = getProductStockHealth(product);
              const profit = product.sellingPrice - product.costPrice;
              const marginPct =
                product.sellingPrice > 0 ? (profit / product.sellingPrice) * 100 : 0;

              return (
                <tr key={product.id} className="h-[54px] hover:bg-[#F8F9FB] transition-colors">
                  <td className="py-2.5 px-5">
                    <div className="font-medium text-[#161920] leading-tight">{product.name}</div>
                    <div className="text-[11px] text-[#5C6470] mt-0.5 flex items-center gap-1.5">
                      <span>{product.category}</span>
                      <span className="text-[#CBCFD8]" aria-hidden="true">&middot;</span>
                      <span>Updated {product.updatedAt}</span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 font-[var(--font-mono)] whitespace-nowrap">
                    <div className="text-[12px] font-medium text-[#161920]">{product.sku}</div>
                    <div className="text-[11px] text-[#5C6470] mt-0.5">{product.barcode}</div>
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] text-[#5C6470] tabular-nums whitespace-nowrap">
                    {formatINR(product.costPrice)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] font-medium text-[#161920] tabular-nums whitespace-nowrap">
                    {formatINR(product.sellingPrice)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] tabular-nums whitespace-nowrap">
                    <span className={marginPct < 0 ? 'text-[#B42318] font-medium' : 'text-[#166534]'}>
                      {marginPct.toFixed(1)}%
                    </span>
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] tabular-nums whitespace-nowrap">
                    <span className="font-medium text-[#161920]">{product.stockQty}</span>
                    <span className="text-[#7E8794]"> / {product.minThreshold}</span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {health === 'out_of_stock' && (
                      <StatusLabel tone="danger" label="Out of stock" />
                    )}
                    {health === 'low_stock' && (
                      <StatusLabel tone="warning" label="Low stock" />
                    )}
                    {health === 'in_stock' && (
                      <StatusLabel tone="success" label="In stock" />
                    )}
                  </td>

                  <td className="py-2.5 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        disabled={!canManage}
                        title={canManage ? `Edit ${product.name}` : 'Shop Owner permission required to edit products'}
                        aria-label={`Edit ${product.name}`}
                        className="p-2 rounded-[5px] text-[#5C6470] hover:text-[#161920] hover:bg-[#ECEEF2] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        disabled={!canManage}
                        title={canManage ? `Delete ${product.name}` : 'Shop Owner permission required to delete products'}
                        aria-label={`Delete ${product.name}`}
                        className="p-2 rounded-[5px] text-[#5C6470] hover:text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
