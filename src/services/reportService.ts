import { apiClient, assertBackendConfigured } from './api';
import type { SalesReportResponse } from '../types/report';

export async function fetchSalesReport(params: {
  from: string;
  to: string;
}): Promise<SalesReportResponse> {
  assertBackendConfigured('Loading sales reports');
  const { data } = await apiClient.get<SalesReportResponse>('/api/reports/sales', { params });
  return data;
}

export async function downloadSalesReportCsv(params: {
  from: string;
  to: string;
}): Promise<Blob> {
  assertBackendConfigured('Exporting sales report CSV');
  const { data } = await apiClient.get<Blob>('/api/reports/sales/export', {
    params,
    responseType: 'blob',
    headers: { Accept: 'text/csv, application/octet-stream' },
  });
  return data;
}
