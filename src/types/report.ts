export type ReportPreset = 'today' | '7d' | '30d' | 'custom';

export interface ReportSummary {
  revenue: number;
  expenses: number;
  estimatedNetProfit: number;
  completedBills: number;
  returnsTotal: number;
  averageBillValue: number;
}

export interface ReportSeriesPoint {
  dateLabel: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface ReportSaleRow {
  id: string;
  invoiceNumber: string;
  dateLabel: string;
  customerName: string;
  isGuest: boolean;
  paymentMethod: 'cash' | 'upi' | 'card';
  itemCount: number;
  revenue: number;
  discount: number;
  status: 'completed' | 'returned' | 'partial_return';
}

export interface SalesReportResponse {
  summary: ReportSummary | null;
  series: ReportSeriesPoint[];
  sales: ReportSaleRow[];
}
