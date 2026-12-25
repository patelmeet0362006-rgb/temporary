export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  totalOrders: number;
  totalSpent: number;
  lastPurchaseAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CustomerPayload {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
}

export interface CustomerSaleRecord {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  itemCount: number;
  paymentMethod: 'cash' | 'upi' | 'card' | 'credit';
  totalAmount: number;
  status: 'completed' | 'returned' | 'partial_return';
}

export interface CustomerSummary {
  totalCustomers: number;
  activeBuyers: number;
  repeatCustomers: number;
  totalBilledValue: number;
}
