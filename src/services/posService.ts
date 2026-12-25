import { apiClient, assertBackendConfigured } from './api';
import type {
  CreateSalePayload,
  CreateSalesReturnPayload,
  PosCatalogProduct,
  SaleConfirmation,
  SaleRecord,
  SalesReturnRecord,
  SalesReturnSummary,
} from '../types/pos';

export async function fetchPosCatalog(search?: string): Promise<PosCatalogProduct[]> {
  assertBackendConfigured('Searching POS product catalog');
  const { data } = await apiClient.get<{ items: PosCatalogProduct[] } | PosCatalogProduct[]>(
    '/api/pos/products',
    { params: search?.trim() ? { search: search.trim() } : undefined }
  );
  return Array.isArray(data) ? data : data.items;
}

export async function lookupProductByBarcode(barcode: string): Promise<PosCatalogProduct> {
  assertBackendConfigured('Barcode lookup');
  const { data } = await apiClient.get<PosCatalogProduct>(
    `/api/pos/lookup/${encodeURIComponent(barcode.trim())}`
  );
  return data;
}

/**
 * Submits a bill with an Idempotency-Key header so retrying or double-submitting
 * the same bill never deducts stock twice.
 */
export async function submitSale(payload: CreateSalePayload): Promise<SaleConfirmation> {
  assertBackendConfigured('Completing a sale');
  const { data } = await apiClient.post<SaleConfirmation>('/api/sales', payload, {
    headers: {
      'Idempotency-Key': payload.idempotencyKey,
    },
  });
  return data;
}

export async function fetchInvoicePdfBlob(saleId: string): Promise<Blob> {
  assertBackendConfigured('Downloading PDF invoice');
  const { data } = await apiClient.get<Blob>(`/api/sales/${saleId}/invoice`, {
    responseType: 'blob',
    headers: { Accept: 'application/pdf' },
  });
  return data;
}

export async function lookupSaleByInvoiceNumber(invoiceNumber: string): Promise<SaleRecord> {
  assertBackendConfigured('Looking up invoice');
  const { data } = await apiClient.get<SaleRecord>(
    `/api/sales/by-invoice/${encodeURIComponent(invoiceNumber.trim())}`
  );
  return data;
}

export async function fetchSalesReturns(): Promise<{
  items: SalesReturnRecord[];
  summary: SalesReturnSummary;
}> {
  assertBackendConfigured('Loading sales returns');
  const { data } = await apiClient.get<{
    items: SalesReturnRecord[];
    summary: SalesReturnSummary;
  }>('/api/sales-returns');
  return data;
}

export async function createSalesReturn(
  payload: CreateSalesReturnPayload
): Promise<SalesReturnRecord> {
  assertBackendConfigured('Recording a sales return');
  const { data } = await apiClient.post<SalesReturnRecord>('/api/sales-returns', payload);
  return data;
}
