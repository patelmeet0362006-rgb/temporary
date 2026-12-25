import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Boxes,
  CornerUpLeft,
  LayoutDashboard,
  LineChart,
  Package,
  RotateCcw,
  ScanBarcode,
  Settings,
  ShoppingBag,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  section: 'Overview' | 'Operations' | 'Finance' | 'Intelligence';
  orderNumber: number;
  built: boolean;
  summary: string;
  aiAccent?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    section: 'Overview',
    orderNumber: 1,
    built: true,
    summary: 'Daily sales summary, profit trends, stock warnings, and invoice overview.',
  },
  {
    id: 'products',
    label: 'Products',
    path: '/products',
    icon: Package,
    section: 'Operations',
    orderNumber: 2,
    built: true,
    summary: 'Add, edit, and remove items with SKU, barcode, cost price, and selling price.',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    path: '/inventory',
    icon: Boxes,
    section: 'Operations',
    orderNumber: 3,
    built: true,
    summary: 'Stock levels, low-stock thresholds, movement logs, and manual adjustments.',
  },
  {
    id: 'customers',
    label: 'Customers',
    path: '/customers',
    icon: Users,
    section: 'Operations',
    orderNumber: 4,
    built: true,
    summary: 'Customer directory, quick search, new profile creation, and purchase history.',
  },
  {
    id: 'pos-billing',
    label: 'POS Billing',
    path: '/pos',
    icon: ScanBarcode,
    section: 'Operations',
    orderNumber: 5,
    built: true,
    summary: 'Camera barcode scanner, cart, Guest checkout, duplicate-safe billing, and PDF invoice.',
  },
  {
    id: 'sales-returns',
    label: 'Sales Returns',
    path: '/sales-returns',
    icon: RotateCcw,
    section: 'Operations',
    orderNumber: 6,
    built: true,
    summary: 'Process customer returns with sellable restocking and damaged item tracking.',
  },
  {
    id: 'suppliers',
    label: 'Suppliers',
    path: '/suppliers',
    icon: Truck,
    section: 'Finance',
    orderNumber: 7,
    built: true,
    summary: 'Supplier contact directory, payment terms, GSTIN, and linked purchase orders.',
  },
  {
    id: 'purchases',
    label: 'Purchases',
    path: '/purchases',
    icon: ShoppingBag,
    section: 'Finance',
    orderNumber: 8,
    built: true,
    summary: 'Record incoming supplier stock purchases and track payment status.',
  },
  {
    id: 'purchase-returns',
    label: 'Purchase Returns',
    path: '/purchase-returns',
    icon: CornerUpLeft,
    section: 'Finance',
    orderNumber: 9,
    built: true,
    summary: 'Return defective or excess stock to suppliers and track outgoing movements.',
  },
  {
    id: 'expenses',
    label: 'Expenses',
    path: '/expenses',
    icon: Wallet,
    section: 'Finance',
    orderNumber: 10,
    built: true,
    summary: 'Track daily rent, utilities, staff wages, and operating expenses.',
  },
  {
    id: 'reports',
    label: 'Sales Reports',
    path: '/reports',
    icon: BarChart3,
    section: 'Finance',
    orderNumber: 11,
    built: true,
    summary: 'Date-wise sales history, revenue vs expense vs profit charts, and CSV export.',
  },
  {
    id: 'ai-insights',
    label: 'AI Insights',
    path: '/ai-insights',
    icon: LineChart,
    section: 'Intelligence',
    orderNumber: 12,
    built: true,
    summary: '7-day and 30-day demand forecasts, loss alerts, pricing comparison, and owner approval queue.',
    aiAccent: true,
  },
];

export const SETTINGS_NAV_ITEM: NavItem = {
  id: 'settings',
  label: 'Settings',
  path: '/settings',
  icon: Settings,
  section: 'Overview',
  orderNumber: 13,
  built: true,
  summary: 'Store details, currency, invoice footer, scanner preferences, and role permissions.',
};
