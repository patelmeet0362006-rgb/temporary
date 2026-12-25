import { apiClient, assertBackendConfigured } from './api';
import type { StoreSettings } from '../types/settings';

export async function fetchSettings(): Promise<StoreSettings> {
  assertBackendConfigured('Loading store settings');
  const { data } = await apiClient.get<StoreSettings>('/api/settings');
  return data;
}

export async function updateSettings(payload: StoreSettings): Promise<StoreSettings> {
  assertBackendConfigured('Saving store settings');
  const { data } = await apiClient.put<StoreSettings>('/api/settings', payload);
  return data;
}
