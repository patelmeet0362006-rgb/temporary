import { apiClient, assertBackendConfigured } from './api';
import type { ExpensePayload, ExpenseRecord, ExpenseSummary } from '../types/expense';

export async function fetchExpenses(params?: {
  category?: string;
  from?: string;
  to?: string;
}): Promise<{
  items: ExpenseRecord[];
  summary: ExpenseSummary;
}> {
  assertBackendConfigured('Loading expenses');
  const { data } = await apiClient.get<{ items: ExpenseRecord[]; summary: ExpenseSummary }>(
    '/api/expenses',
    { params }
  );
  return data;
}

export async function createExpense(payload: ExpensePayload): Promise<ExpenseRecord> {
  assertBackendConfigured('Adding an expense');
  const { data } = await apiClient.post<ExpenseRecord>('/api/expenses', payload);
  return data;
}

export async function updateExpense(id: string, payload: ExpensePayload): Promise<ExpenseRecord> {
  assertBackendConfigured('Updating an expense');
  const { data } = await apiClient.put<ExpenseRecord>(`/api/expenses/${id}`, payload);
  return data;
}

export async function deleteExpense(id: string): Promise<void> {
  assertBackendConfigured('Deleting an expense');
  await apiClient.delete(`/api/expenses/${id}`);
}
