import { Pencil, ScanBarcode, Trash2 } from 'lucide-react';
import { getProductStockHealth, type Product } from '../../types/product';
import { formatINR } from '../../utils/formatters';
import { StatusLabel } from '../ui/StatusLabel';

interface ProductTableProps {
  products: Product[];
  canManage: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onShowBarcode: (product: Product) => void;
  onResetFilters?: () => void;
  hasActiveFilters: boolean;
}

export function ProductTable({
  products,
  canManage,
  onEdit,
  onDelete,
  onShowBarcode,
  onResetFilters,
  hasActiveFilters,
}: ProductTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[880px]">
        <thead>
          <tr className="bg-[#F4EEE4] border-b border-[#E8DDD0] text-[12px] font-medium text-[#6E5C60]">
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
        <tbody className="divide-y divide-[#E8DDD0] text-[13px]">
          {products.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-12 px-5 text-center text-[#6E5C60]">
                {hasActiveFilters ? (
                  <>
                    No products match your current search or filters.{' '}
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
                <tr key={product.id} className="h-[54px] hover:bg-[#FBF7F1] transition-colors">
                  <td className="py-2.5 px-5">
                    <div className="font-medium text-[#7D2435] leading-tight">{product.name}</div>
                    <div className="text-[11px] text-[#6E5C60] mt-0.5 flex items-center gap-1.5">
                      <span>{product.category}</span>
                      <span className="text-[#D8C7AE]" aria-hidden="true">&middot;</span>
                      <span>Updated {product.updatedAt}</span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 font-[var(--font-mono)] whitespace-nowrap">
                    <div className="text-[12px] font-medium text-[#7D2435]">{product.sku}</div>
                    <div className="text-[11px] text-[#6E5C60] mt-0.5">{product.barcode}</div>
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] text-[#6E5C60] tabular-nums whitespace-nowrap">
                    {formatINR(product.costPrice)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] font-medium text-[#7D2435] tabular-nums whitespace-nowrap">
                    {formatINR(product.sellingPrice)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] tabular-nums whitespace-nowrap">
                    <span className={marginPct < 0 ? 'text-[#A62E37] font-medium' : 'text-[#1F6B4A]'}>
                      {marginPct.toFixed(1)}%
                    </span>
                  </td>

                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] tabular-nums whitespace-nowrap">
                    <span className="font-medium text-[#7D2435]">{product.stockQty}</span>
                    <span className="text-[#9A888C]"> / {product.minThreshold}</span>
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
                        onClick={() => onShowBarcode(product)}
                        title={`View or print barcode label for ${product.name}`}
                        aria-label={`View barcode label for ${product.name}`}
                        className="p-2 rounded-[5px] text-[#6E5C60] hover:text-[#7D2435] hover:bg-[#F0E7DB] cursor-pointer transition-colors"
                      >
                        <ScanBarcode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        disabled={!canManage}
                        title={canManage ? `Edit ${product.name}` : 'Shop Owner permission required to edit products'}
                        aria-label={`Edit ${product.name}`}
                        className="p-2 rounded-[5px] text-[#6E5C60] hover:text-[#7D2435] hover:bg-[#F0E7DB] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        disabled={!canManage}
                        title={canManage ? `Delete ${product.name}` : 'Shop Owner permission required to delete products'}
                        aria-label={`Delete ${product.name}`}
                        className="p-2 rounded-[5px] text-[#6E5C60] hover:text-[#A62E37] hover:bg-[#FCEEEF] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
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
