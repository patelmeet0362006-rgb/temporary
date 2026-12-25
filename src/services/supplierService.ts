import { apiClient, assertBackendConfigured } from './api';
import type {
  Supplier,
  SupplierPayload,
  SupplierPurchaseRecord,
  SupplierSummary,
} from '../types/supplier';

export async function fetchSuppliers(search?: string): Promise<{
  items: Supplier[];
  summary: SupplierSummary;
}> {
  assertBackendConfigured('Loading suppliers');
  const { data } = await apiClient.get<{ items: Supplier[]; summary: SupplierSummary }>(
    '/api/suppliers',
    { params: search?.trim() ? { search: search.trim() } : undefined }
  );
  return data;
}

export async function createSupplier(payload: SupplierPayload): Promise<Supplier> {
  assertBackendConfigured('Adding a supplier');
  const { data } = await apiClient.post<Supplier>('/api/suppliers', payload);
  return data;
}

export async function updateSupplier(id: string, payload: SupplierPayload): Promise<Supplier> {
  assertBackendConfigured('Updating a supplier');
  const { data } = await apiClient.put<Supplier>(`/api/suppliers/${id}`, payload);
  return data;
}

export async function deleteSupplier(id: string): Promise<void> {
  assertBackendConfigured('Deleting a supplier');
  await apiClient.delete(`/api/suppliers/${id}`);
}

export async function fetchSupplierPurchases(supplierId: string): Promise<SupplierPurchaseRecord[]> {
  assertBackendConfigured('Loading supplier purchase orders');
  const { data } = await apiClient.get<{ items: SupplierPurchaseRecord[] }>(
    `/api/suppliers/${supplierId}/purchases`
  );
  return data.items;
}
