import { apiClient, assertBackendConfigured } from './api';
import type { PaginatedResponse } from '../types/api';
import type {
  CreateStockAdjustmentPayload,
  InventoryItem,
  InventorySummary,
  StockMovement,
} from '../types/inventory';

export interface InventoryQueryParams {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface MovementQueryParams {
  search?: string;
  type?: string;
  page?: number;
  pageSize?: number;
}

export interface InventorySnapshot {
  summary: InventorySummary;
  items: InventoryItem[];
}

/**
 * Inventory & stock movement service wired to Python FastAPI endpoints.
 * Throws ApiError('not_configured') when VITE_API_BASE_URL is unset —
 * never substitutes fake stock counts or pretends adjustments succeeded.
 */
export async function fetchInventory(
  params?: InventoryQueryParams
): Promise<InventorySnapshot> {
  assertBackendConfigured('Loading inventory');
  const { data } = await apiClient.get<InventorySnapshot | InventoryItem[]>('/api/inventory', {
    params,
  });

  if (Array.isArray(data)) {
    const lowStockCount = data.filter(
      (i) => i.currentStock > 0 && i.currentStock <= i.minThreshold
    ).length;
    const outOfStockCount = data.filter((i) => i.currentStock <= 0).length;
    const totalUnits = data.reduce((sum, i) => sum + i.currentStock, 0);
    return {
      items: data,
      summary: {
        trackedSkus: data.length,
        totalUnits,
        lowStockCount,
        outOfStockCount,
      },
    };
  }

  return data;
}

export async function fetchStockMovements(
  params?: MovementQueryParams
): Promise<PaginatedResponse<StockMovement>> {
  assertBackendConfigured('Loading stock movements');
  const { data } = await apiClient.get<PaginatedResponse<StockMovement> | StockMovement[]>(
    '/api/inventory/movements',
    { params }
  );

  if (Array.isArray(data)) {
    return {
      items: data,
      total: data.length,
      page: 1,
      pageSize: data.length || 50,
    };
  }

  return data;
}

export async function createStockAdjustment(
  payload: CreateStockAdjustmentPayload
): Promise<{ item: InventoryItem; movement: StockMovement }> {
  assertBackendConfigured('Recording a stock adjustment');
  const { data } = await apiClient.post<{ item: InventoryItem; movement: StockMovement }>(
    '/api/inventory/adjustments',
    payload
  );
  return data;
}
