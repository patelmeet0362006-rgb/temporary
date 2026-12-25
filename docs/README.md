# RetailIQ Documentation

## Guides

- [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — Burgundy & Champagne palette, typography, components, motion rules, accessibility.
- [`API_CONTRACT.md`](./API_CONTRACT.md) — Every endpoint, payload and response the frontend expects, plus open questions for the backend team.
- [`BACKEND_INTEGRATION.md`](./BACKEND_INTEGRATION.md) — FastAPI integration guide: CORS, auth, error contract, idempotent billing, role enforcement, checklist.
- [`FINAL_VERIFICATION_REPORT.md`](./FINAL_VERIFICATION_REPORT.md) — final audit: every route, responsive matrix, browser + mock-API test evidence, barcode workflow, security audit, remaining limitations.
- [`TESTING.md`](./TESTING.md) — earlier redesign QA pass (historical), results and pending backend dependencies.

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
- `src/index.css` — Burgundy & Champagne design tokens, base typography, focus, skeleton, reduced-motion rules
- `src/components/layout/` — Burgundy sidebar, top bar, workspace shell
- `src/components/auth/` — Auth split-screen layout and protected route guards
- `src/components/landing/` — Counter Rhythm landing page (scoped `.hp` tokens in `landing.css`)
- `src/components/motion/` — `PageTransition`, `Reveal`, `AnimatedNumber`, `MotionDialog`, `MotionDrawer`
- `src/components/dashboard/` — KPI grid, charts, low-stock panel, recent bills, invoice drawer
- `src/components/products/` — Product summary, table, animated form drawer, delete dialog, barcode label modal (Code 128 + print sheet)
- `src/components/inventory/` — Inventory summary, stock table, movements table, adjustment drawer
- `src/components/pos/` — Cart table, catalog, barcode scanner modal, bill confirmation
- `src/components/ui/` — Shared brand logo, buttons, cards, dialogs, summary strips, loading skeletons, table tokens
- `src/hooks/` — Focus trap, Escape key
- `src/services/` — Typed FastAPI service modules and the Axios client (`api.ts`)
- `src/types/` — TypeScript domain models and API error types
- `src/context/` — Authentication and role state provider
- `src/config/` — Ordered navigation metadata
- `src/utils/` — Formatting helpers (INR, dates, percentages), POS totals (`posTotals.ts`), in-store EAN-13 generator (`barcode.ts`) and their `bun test` unit tests (`*.test.ts`)
- `src/components/ui/StateFeedback.tsx` / `PageChrome.tsx` — Empty/error states, role banners, success banners, drawer shell

## Role Permissions

- **Shop Owner**: Full access across products, stock adjustments, suppliers, purchases, expenses, settings, and approving/rejecting AI suggestions.
- **Cashier**: Fast billing, customer lookup, sales returns, and viewing dashboards/reports without modifying prices, stock adjustments, purchases, expenses, settings, or AI approvals.

The UI enforces these rules with disabled actions and read-only banners, and the API must enforce them independently (see `API_CONTRACT.md` §14).
