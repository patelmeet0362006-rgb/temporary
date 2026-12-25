export type PurchasePaymentStatus = 'paid' | 'pending' | 'partial';

export interface PurchaseItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseOrder {
  id: string;
  referenceNumber: string;
  supplierId: string;
  supplierName: string;
  purchaseDate: string;
  paymentStatus: PurchasePaymentStatus;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  items: PurchaseItem[];
  createdAt: string;
}

export interface CreatePurchasePayload {
  supplierId: string;
  referenceNumber: string;
  purchaseDate: string;
  paymentStatus: PurchasePaymentStatus;
  taxRatePercent: number;
  notes?: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitCost: number;
  }>;
}

export interface PurchaseSummary {
  totalOrders: number;
  totalSpend: number;
  pendingOrders: number;
  unitsReceived: number;
}

export type PurchaseReturnStatus = 'pending' | 'completed';

export interface PurchaseReturnRecord {
  id: string;
  returnNumber: string;
  purchaseId?: string;
  purchaseReference: string;
  supplierId: string;
  supplierName: string;
  productId?: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
  totalCreditAmount: number;
  reason: string;
  status: PurchaseReturnStatus;
  createdAt: string;
}

export interface CreatePurchaseReturnPayload {
  purchaseId?: string;
  purchaseReference: string;
  supplierId: string;
  productId: string;
  quantity: number;
  unitCost: number;
  reason: string;
}

export interface PurchaseReturnSummary {
  totalReturns: number;
  pendingReturns: number;
  unitsReturned: number;
  totalCreditValue: number;
}
