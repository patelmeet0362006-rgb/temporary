export type DateRangeKey = '7d' | '30d' | '90d';

export type DashboardViewMode = 'populated' | 'loading' | 'empty' | 'error';

export type UserRole = 'owner' | 'cashier';

export type SaleStatus = 'paid' | 'returned';

export interface SaleLineItem {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface RecentSale {
  id: string;
  invoiceNumber: string;
  customerName: string;
  isGuest: boolean;
  itemCount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Card';
  dateLabel: string;
  totalAmount: number;
  status: SaleStatus;
  items: SaleLineItem[];
}

export interface LowStockItem {
  sku: string;
  name: string;
  category: string;
  remainingQty: number;
  minThreshold: number;
}

export interface ChartSeriesData {
  labels: string[];
  revenue: number[];
  expenses: number[];
  profit: number[];
}

export interface DashboardKPI {
  totalSales: number;
  salesDeltaPercent: number;
  netProfit: number;
  profitMarginPercent: number;
  totalExpenses: number;
  expensesDeltaPercent: number;
  lowStockCount: number;
  outOfStockCount: number;
  billsCount: number;
}

export interface DashboardPayload {
  range: DateRangeKey;
  source: 'api' | 'sample_preview';
  periodLabel: string;
  kpis: DashboardKPI;
  chart: ChartSeriesData;
  lowStockItems: LowStockItem[];
  recentSales: RecentSale[];
  aiConnected: boolean;
}
