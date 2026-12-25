import { apiClient, assertBackendConfigured } from './api';
import type {
  Customer,
  CustomerPayload,
  CustomerSaleRecord,
  CustomerSummary,
} from '../types/customer';

export async function fetchCustomers(search?: string): Promise<{
  items: Customer[];
  summary: CustomerSummary;
}> {
  assertBackendConfigured('Loading customers');
  const { data } = await apiClient.get<{ items: Customer[]; summary: CustomerSummary }>(
    '/api/customers',
    { params: search?.trim() ? { search: search.trim() } : undefined }
  );
  return data;
}

export async function createCustomer(payload: CustomerPayload): Promise<Customer> {
  assertBackendConfigured('Adding a customer');
  const { data } = await apiClient.post<Customer>('/api/customers', payload);
  return data;
}

export async function updateCustomer(id: string, payload: CustomerPayload): Promise<Customer> {
  assertBackendConfigured('Updating a customer');
  const { data } = await apiClient.put<Customer>(`/api/customers/${id}`, payload);
  return data;
}

export async function deleteCustomer(id: string): Promise<void> {
  assertBackendConfigured('Deleting a customer');
  await apiClient.delete(`/api/customers/${id}`);
}

export async function fetchCustomerSales(customerId: string): Promise<CustomerSaleRecord[]> {
  assertBackendConfigured('Loading customer purchase history');
  const { data } = await apiClient.get<{ items: CustomerSaleRecord[] }>(
    `/api/customers/${customerId}/sales`
  );
  return data.items;
}
