export type ExpenseCategory =
  | 'rent'
  | 'utilities'
  | 'wages'
  | 'transport'
  | 'packaging'
  | 'maintenance'
  | 'marketing'
  | 'other';

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  rent: 'Shop Rent',
  utilities: 'Electricity & Utilities',
  wages: 'Staff Wages',
  transport: 'Transport & Delivery',
  packaging: 'Packaging Supplies',
  maintenance: 'Repairs & Maintenance',
  marketing: 'Local Promotion',
  other: 'Other Operating',
};

export type ExpensePaymentMethod = 'cash' | 'bank_transfer' | 'upi' | 'card';

export interface ExpenseRecord {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  expenseDate: string;
  paymentMethod: ExpensePaymentMethod;
  payee?: string;
  referenceNote?: string;
  createdAt: string;
}

export interface ExpensePayload {
  title: string;
  category: ExpenseCategory;
  amount: number;
  expenseDate: string;
  paymentMethod: ExpensePaymentMethod;
  payee?: string;
  referenceNote?: string;
}

export interface ExpenseSummary {
  totalExpenses: number;
  entryCount: number;
  topCategoryLabel: string | null;
  topCategoryAmount: number | null;
}
