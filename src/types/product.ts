export type StockFilter = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  stockQty: number;
  minThreshold: number;
  description?: string;
  updatedAt: string;
}

export interface CreateProductPayload {
  name: string;
  sku: string;
  barcode: string;
  categoryId?: string;
  categoryName?: string;
  costPrice: number;
  sellingPrice: number;
  openingStockQty: number;
  minThreshold: number;
  description?: string;
}

/**
 * Updating an existing product intentionally omits stockQty so stock changes
 * always flow through tracked inventory movements (sales, purchases, returns, adjustments).
 */
export interface UpdateProductPayload {
  name: string;
  sku: string;
  barcode: string;
  categoryId?: string;
  categoryName?: string;
  costPrice: number;
  sellingPrice: number;
  minThreshold: number;
  description?: string;
}

export type StockHealth = 'in_stock' | 'low_stock' | 'out_of_stock';

export function getProductStockHealth(product: Pick<Product, 'stockQty' | 'minThreshold'>): StockHealth {
  if (product.stockQty <= 0) return 'out_of_stock';
  if (product.stockQty <= product.minThreshold) return 'low_stock';
  return 'in_stock';
}
