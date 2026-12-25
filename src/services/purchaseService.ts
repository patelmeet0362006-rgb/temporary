import { apiClient, assertBackendConfigured } from './api';
import type {
  CreatePurchasePayload,
  CreatePurchaseReturnPayload,
  PurchaseOrder,
  PurchaseReturnRecord,
  PurchaseReturnSummary,
  PurchaseSummary,
} from '../types/purchase';

export async function fetchPurchases(): Promise<{
  items: PurchaseOrder[];
  summary: PurchaseSummary;
}> {
  assertBackendConfigured('Loading purchases');
  const { data } = await apiClient.get<{ items: PurchaseOrder[]; summary: PurchaseSummary }>(
    '/api/purchases'
  );
  return data;
}

export async function createPurchase(payload: CreatePurchasePayload): Promise<PurchaseOrder> {
  assertBackendConfigured('Recording a purchase');
  const { data } = await apiClient.post<PurchaseOrder>('/api/purchases', payload);
  return data;
}

export async function updatePurchasePaymentStatus(
  id: string,
  paymentStatus: PurchaseOrder['paymentStatus']
): Promise<PurchaseOrder> {
  assertBackendConfigured('Updating payment status');
  const { data } = await apiClient.patch<PurchaseOrder>(`/api/purchases/${id}/payment-status`, {
    paymentStatus,
  });
  return data;
}

export async function fetchPurchaseReturns(): Promise<{
  items: PurchaseReturnRecord[];
  summary: PurchaseReturnSummary;
}> {
  assertBackendConfigured('Loading purchase returns');
  const { data } = await apiClient.get<{
    items: PurchaseReturnRecord[];
    summary: PurchaseReturnSummary;
  }>('/api/purchase-returns');
  return data;
}

export async function createPurchaseReturn(
  payload: CreatePurchaseReturnPayload
): Promise<PurchaseReturnRecord> {
  assertBackendConfigured('Recording a purchase return');
  const { data } = await apiClient.post<PurchaseReturnRecord>('/api/purchase-returns', payload);
  return data;
}
