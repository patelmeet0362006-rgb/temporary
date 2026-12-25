import { apiClient, assertBackendConfigured } from './api';
import type { DashboardPayload, DateRangeKey } from '../types/dashboard';

/**
 * Fetches live dashboard metrics from the Python FastAPI backend.
 * Throws ApiError('not_configured') when VITE_API_BASE_URL is unset —
 * never substitutes fake or hardcoded business records.
 */
export async function fetchDashboardSummary(range: DateRangeKey): Promise<DashboardPayload> {
  assertBackendConfigured('Loading dashboard metrics');
  const { data } = await apiClient.get<DashboardPayload>('/api/dashboard/summary', {
    params: { range },
  });
  return data;
}
