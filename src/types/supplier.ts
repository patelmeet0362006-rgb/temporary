export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  gstNumber?: string;
  address?: string;
  paymentTerms?: string;
  notes?: string;
  totalPurchases: number;
  totalSpend: number;
  lastPurchaseAt?: string;
  createdAt: string;
}

export interface SupplierPayload {
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  gstNumber?: string;
  address?: string;
  paymentTerms?: string;
  notes?: string;
}

export interface SupplierPurchaseRecord {
  id: string;
  referenceNumber: string;
  purchaseDate: string;
  itemCount: number;
  totalAmount: number;
  paymentStatus: 'paid' | 'pending' | 'partial';
}

export interface SupplierSummary {
  totalSuppliers: number;
  activeSuppliers: number;
  totalPurchaseOrders: number;
  totalSpend: number;
}
