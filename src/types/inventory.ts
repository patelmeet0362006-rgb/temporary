export type InventoryTab = 'stock' | 'movements';

export type InventoryStatusFilter = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';

export type StockMovementType =
  | 'opening_stock'
  | 'sale'
  | 'purchase'
  | 'sales_return'
  | 'purchase_return'
  | 'adjustment_in'
  | 'adjustment_out';

export type ManualAdjustmentType =
  | 'adjustment_in'
  | 'adjustment_out'
  | 'sales_return';

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  category: string;
  currentStock: number;
  minThreshold: number;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: StockMovementType;
  quantityDelta: number;
  stockBefore: number;
  stockAfter: number;
  referenceId?: string;
  reason: string;
  recordedBy: string;
  createdAt: string;
}

export interface InventorySummary {
  trackedSkus: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export interface CreateStockAdjustmentPayload {
  productId: string;
  type: ManualAdjustmentType;
  quantity: number;
  reason: string;
  referenceId?: string;
}

export function getInventoryHealth(
  item: Pick<InventoryItem, 'currentStock' | 'minThreshold'>
): 'in_stock' | 'low_stock' | 'out_of_stock' {
  if (item.currentStock <= 0) return 'out_of_stock';
  if (item.currentStock <= item.minThreshold) return 'low_stock';
  return 'in_stock';
}

export const MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  opening_stock: 'Opening Stock',
  sale: 'Sale',
  purchase: 'Purchase',
  sales_return: 'Sales Return',
  purchase_return: 'Purchase Return',
  adjustment_in: 'Manual Restock',
  adjustment_out: 'Damage / Shrinkage',
};
