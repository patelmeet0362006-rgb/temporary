export type PaymentMethod = 'cash' | 'upi' | 'card';

export interface PosCatalogProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  sellingPrice: number;
  costPrice: number;
  stockQty: number;
  lowStockThreshold: number;
  taxRatePercent?: number;
}

export interface CartItem {
  product: PosCatalogProduct;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
}

export interface CreateSaleItemPayload {
  productId: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
}

export interface CreateSalePayload {
  idempotencyKey: string;
  customerId: string | null;
  isGuest: boolean;
  paymentMethod: PaymentMethod;
  billDiscountAmount: number;
  taxRatePercent: number;
  notes?: string;
  items: CreateSaleItemPayload[];
}

export interface SaleConfirmation {
  saleId: string;
  invoiceNumber: string;
  createdAt: string;
  customerName: string;
  isGuest: boolean;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  pdfUrl?: string;
  duplicateProtected?: boolean;
  updatedStock: Array<{
    productId: string;
    productName: string;
    previousStock: number;
    remainingStock: number;
  }>;
}

export type ReturnCondition = 'sellable' | 'damaged';
export type RefundMethod = 'cash' | 'upi' | 'card' | 'store_credit';

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  customerName: string;
  isGuest: boolean;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  items: Array<{
    productId: string;
    productName: string;
    sku: string;
    soldQty: number;
    returnedQty: number;
    unitPrice: number;
  }>;
}

export interface SalesReturnRecord {
  id: string;
  returnNumber: string;
  invoiceNumber: string;
  saleId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  condition: ReturnCondition;
  restocked: boolean;
  refundMethod: RefundMethod;
  refundAmount: number;
  reason: string;
  processedBy?: string;
  createdAt: string;
}

export interface CreateSalesReturnPayload {
  saleId?: string;
  invoiceNumber: string;
  productId?: string;
  productName?: string;
  sku?: string;
  quantity: number;
  condition: ReturnCondition;
  refundMethod: RefundMethod;
  refundAmount: number;
  reason: string;
}

export interface SalesReturnSummary {
  totalReturns: number;
  sellableRestockedUnits: number;
  damagedUnits: number;
  totalRefundValue: number;
}
