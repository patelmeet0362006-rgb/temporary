# RetailIQ Documentation

## Page & Navigation Order

### Public Pages
1. Landing Page (`/`)
2. Login (`/login`)
3. Sign Up (`/signup`)
4. Forgot Password (`/forgot-password`)

### Main Application Pages (Protected)
1. Dashboard (`/dashboard`)
2. Products (`/products`)
3. Inventory (`/inventory`)
4. Customers (`/customers`)
5. POS Billing (`/pos`)
6. Sales Returns (`/sales-returns`)
7. Suppliers (`/suppliers`)
8. Purchases (`/purchases`)
9. Purchase Returns (`/purchase-returns`)
10. Expenses (`/expenses`)
11. Sales Reports (`/reports`)
12. AI Insights (`/ai-insights`)
13. Settings (`/settings`)

## Source Organization

- `src/pages/` — Route-level page components
- `src/components/layout/` — Sidebar, TopBar, and workspace layout shell
- `src/components/auth/` — Auth split-screen layout and protected route guards
- `src/components/landing/` — Public navbar and Hero workspace preview
- `src/components/dashboard/` — KPI strip, charts, low-stock panel, recent bills, and invoice drawer
- `src/components/products/` — Product summary, table, form drawer, and delete modal
- `src/components/inventory/` — Inventory summary, stock table, movements table, and adjustment drawer
- `src/components/pos/` — Camera barcode scanner modal
- `src/components/ui/` — Shared brand logo, buttons, cards, dialogs, summary strips, and table tokens
- `src/hooks/` — Reusable React hooks
- `src/services/` — Typed FastAPI service modules and Axios client (`api.ts`)
- `src/types/` — TypeScript domain models and API error types
- `src/context/` — Authentication and role state provider
- `src/config/` — Ordered navigation metadata
- `src/utils/` — Formatting helpers

## Role Permissions

- **Shop Owner**: Full access across products, stock adjustments, suppliers, purchases, expenses, settings, and approving/rejecting AI suggestions.
- **Cashier**: Fast billing, customer lookup, sales returns, and viewing dashboards/reports without modifying prices, stock adjustments, purchases, expenses, settings, or AI approvals.
