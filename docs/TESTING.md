# RetailIQ — Testing & QA Report (redesign pass — historical)

Date: 25 December 2026
Scope: app-wide Burgundy & Champagne redesign, motion system, loading/error/empty states, backend-readiness hardening (17 pages).

> **Superseded for final delivery:** see [`FINAL_VERIFICATION_REPORT.md`](./FINAL_VERIFICATION_REPORT.md) for the last audit, which re-tested all routes/responsive widths, added a mock-FastAPI integration run and lists the current known limitations. Some UI copy quoted below (e.g. the old invalid-barcode message) has since been updated.

> A backend was **not** connected during this pass (`VITE_API_BASE_URL` empty). Every test below was actually executed in this environment unless explicitly listed under "Not verified".

## 1. Static checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript (strict `tsc --noEmit`) | `npm run lint` | **Pass** — 0 errors |
| Production build (Vite 8 / Rolldown) | `npm run build` | **Pass** — 2,500+ modules, built in ~0.5 s; main bundle 452 kB (151 kB gzip) after route-level code splitting; Chart.js split into dashboard/reports/AI chunks; barcode scanner (`@zxing/browser`) remains lazy-loaded (480 kB, only fetched when the camera modal opens) |
| Route code splitting | `src/App.tsx` | 16 of 17 pages are `React.lazy` chunks behind one `Suspense` fallback; Landing stays in the initial bundle for LCP |

Build output highlights: `index.js 452.54 kB (gzip 151.36 kB)`, `DashboardPage 33.75 kB`, `PosBillingPage 24.58 kB`, `AiInsightsPage 17.77 kB`, `SalesReportsPage 8.29 kB`, `BarcodeScannerModal 479.74 kB (lazy)`.

## 2. Routes rendered (desktop 1280×900 and mobile 390×844)

All routes were opened in a fresh browser session; the document was checked for the expected heading, horizontal overflow (`scrollWidth <= innerWidth`) and uncaught errors.

| Route | Page | 390×844 overflow | Rendered |
| --- | --- | --- | --- |
| `/` | Landing | none | ✅ |
| `/login` | Sign In | none | ✅ |
| `/signup` | Sign Up | none | ✅ |
| `/forgot-password` | Reset password | none | ✅ |
| `/dashboard` | Dashboard | none | ✅ |
| `/products` | Product Management | none | ✅ |
| `/inventory` | Inventory Management | none | ✅ |
| `/customers` | Customer Management | none | ✅ |
| `/pos` | POS Billing | none | ✅ |
| `/sales-returns` | Sales Returns | none | ✅ |
| `/suppliers` | Supplier Management | none | ✅ |
| `/purchases` | Purchase Management | none | ✅ |
| `/purchase-returns` | Purchase Returns | none | ✅ |
| `/expenses` | Expense Management | none | ✅ |
| `/reports` | Sales Reports | none | ✅ |
| `/ai-insights` | AI Insights & Forecasts | none | ✅ |
| `/settings` | Settings | none | ✅ |

Console: fresh sessions (`agent-browser --session qa`, `--session final`) reported **0 runtime errors**. (The shared browser session had stale HMR error history from an earlier hot reload; a fresh session confirmed it was not reproducible.)

## 3. Interaction tests (executed in browser)

| # | Flow | Steps | Result |
| --- | --- | --- | --- |
| 1 | Login validation | `/login` → **Sign In** with empty fields | Field messages "Enter your email address." / "Enter your password." ✅ |
| 2 | Login offline guard | Valid email + password → **Sign In** (no backend) | Friendly "Sign in is currently unavailable…" alert, no fake session ✅ |
| 3 | Forgot password validation | Empty → error; invalid email → "Enter a valid email address."; valid email → offline message | ✅ |
| 4 | Sign up validation | Empty submit → required-field errors (name, business, email, password, confirm) | ✅ |
| 5 | Workspace preview | **Open Dashboard Preview** → `/dashboard` | Protected route opens, sidebar/footer show preview role ✅ |
| 6 | Role switch → Cashier | Sidebar **Switch** → Products / Purchases / Expenses / AI Insights / Settings | Read-only banner on each; **Add Product** disabled; **Record Purchase** disabled; **Save Settings** disabled; AI approvals blocked (cashier banner) ✅ |
| 7 | Cashier can still bill | POS → **Confirm Payment & Generate Bill** | Enabled for Cashier (billing allowed) ✅ |
| 8 | Owner permissions restored | Switch back to Shop Owner → POS / Products | Controls re-enabled ✅ |
| 9 | Product drawer (motion + validation) | Products → **Add Product** → drawer slides in → submit empty → field errors → **Esc** | Drawer animates in, 7 field errors shown, Esc closes, focus returns to trigger; no console errors ✅ |
| 10 | Stock adjustment drawer | Inventory → **Record Adjustment** → submit empty → Esc | Opens, shows "Select a product / whole number greater than 0 / Provide a short reason", closes with Esc ✅ |
| 11 | Supplier drawer | Suppliers → **Add Supplier** → Esc | Opens/closes with animation ✅ |
| 12 | Sales return drawer | Sales Returns → **Record Return** → Esc | Opens, shows invoice lookup + Sellable/Damaged cards ✅ |
| 13 | POS empty-cart guard | POS → **Confirm Payment & Generate Bill** with empty cart | "Add at least one product to the cart before confirming payment." ✅ |
| 14 | Invalid barcode | POS → barcode `NOT-A-BARCODE` → Enter | "Unable to look up barcode … right now. Please try again." ✅ |
| 15 | Mobile navigation | 390×844 → hamburger → Escape | Drawer slides in, Escape closes, focus restored ✅ |
| 16 | Logout | Sidebar → **Log out** | Session cleared, redirected to Landing ✅ |
| 17 | Chart/reports/AI tabs | AI Insights tabs, Reports presets, Dashboard range control | Tabs and presets switch without errors ✅ |

A 37-second QA video walkthrough of flows 1, 5, 9, 10 (product drawer), 13, 14, 6 and 15 was recorded with `agent-browser` and attached to this chat, with a timeline report.

### Reduced motion

- Verified the OS/browser `prefers-reduced-motion: reduce` path is wired: `MotionConfig reducedMotion="user"`, `useReducedMotion()` guards in `AnimatedNumber`, chart entries and the landing CSS blocks, plus global CSS fallback in `src/index.css`.
- Not separately screenshot-diffed under emulated reduced motion.

## 4. Backend-dependent behaviours — not verified here

These flows require the FastAPI service and could only be verified by code review against the contract:

- Real persistence of products, customers, suppliers, purchases, expenses, settings and AI decisions.
- Live POS billing: cart add (catalog/scan), stock deduction, **duplicate submission** (idempotency key replay), PDF invoice download, sales return restocking.
- Barcode camera scanning (`getUserMedia` + `@zxing/browser`) — requires camera permission; the manual-entry path and error states were tested.
- Real API loading skeletons, retry after server errors, 401 session expiry redirect, 403/409/422 handling.
- Sales report CSV download and chart rendering with real series; AI forecast charts with real model output.

How they are protected in code:

- **Duplicate-safe billing**: `createIdempotencyKey()` per bill, sent as both `Idempotency-Key` header and `idempotencyKey` body field (`posService.submitSale`), kept across failures, regenerated only on success or "New Bill"; handler has an `if (submitting) return;` guard in addition to the disabled/loading button. Backend must dedupe transactionally (see `BACKEND_INTEGRATION.md` §5.1).
- **Stock integrity**: `UpdateProductPayload` has no `stockQty`; product form hides stock fields when editing; stock changes only via sale / purchase / return / adjustment endpoints.
- **Sellable return restock**: `createSalesReturn` sends `condition: 'sellable' | 'damaged'`; response's `restocked` flag drives the notice text; UI copy states damaged items do not restore stock.
- **Session expiry**: `apiClient` interceptor maps `401` → clears storage → `retailiq:unauthorized` event → `AuthContext` clears user → `ProtectedRoute` redirects to `/login`. Boot-time `/api/auth/me` failure does the same.
- **Role checks**: UI gates plus explicit requirement that FastAPI enforces every owner-only endpoint with `403` (role matrix in `API_CONTRACT.md` §14).

Recommended verification once the API is reachable: follow the 7-step checklist in `BACKEND_INTEGRATION.md` §9 (including a throttled duplicate-submit test and a cashier-token 403 check).

## 5. Known limitations

1. **No live backend** — every data-driven feature shows honest empty states in this environment; no sample data is injected anywhere.
2. **Preview mode** — the login screen's "Open Dashboard Preview" is available only when `VITE_API_BASE_URL` is empty. Preview role selection resets to Shop Owner on a full browser reload (it is not persisted); real roles come from the API.
3. **Barcode camera** — hardware/camera permission dependent; the scanner modal's error state and manual barcode input were verified.
4. **Bundle size** — the lazy barcode-scanner chunk is ~480 kB (ZXing). Acceptable for an on-demand modal; could be reduced with a lighter decoder later.
5. **Contract items awaiting backend confirmation** — 10 open questions listed in `docs/API_CONTRACT.md` §15 (tax rounding, purchase cost policy, product delete semantics, duplicate contact handling, return idempotency, report return treatment & CSV columns, AI approval side effects, signup role selection, logout verb, multi-shop scoping).
6. **Reduced-motion emulation** — wired and code-verified; not visually diff-tested in this pass.

## 6. Environment

- Workspace: Vercel Sandbox (Linux), Node 24, Vite 8 dev server on port 3000.
- Browser: `agent-browser` (Chromium 153) inside the sandbox, light color scheme.
- TypeScript 7.0.2, React 19.0.1, Tailwind CSS 4.3.3, motion 15.

## Appendix — Changed files

**Foundation & config (5)**
`src/index.css`, `index.html`, `src/App.tsx`, `.env.example`, `README.md`

**API layer & contracts (4)**
`src/services/api.ts`, `src/services/posService.ts`, `src/services/reportService.ts`, `src/types/api.ts`

**New shared UI (1)**
`src/components/ui/LoadingStates.tsx`

**Shell, auth & brand (5)**
`src/components/layout/Sidebar.tsx`, `src/components/layout/TopBar.tsx`, `src/components/auth/AuthLayout.tsx`, `src/components/auth/ProtectedRoute.tsx`, `src/components/ui/RetailIQLogo.tsx`

**Shared UI kit (7)**
`src/components/ui/Button.tsx`, `ConfirmDialog.tsx`, `DataTable.tsx`, `PageChrome.tsx`, `SegmentedControl.tsx`, `StateFeedback.tsx`, `SummaryStrip.tsx`

**Dashboard (6)**
`src/components/dashboard/KpiGrid.tsx`, `RevenueChartCard.tsx`, `AiSummaryPanel.tsx`, `DashboardSkeleton.tsx`, `LowStockPanel.tsx`, `RecentSalesTable.tsx`

**Feature components (12 + landing stylesheet)**
`src/components/products/ProductFormDrawer.tsx`, `DeleteProductModal.tsx`, `ProductSummaryStrip.tsx`, `ProductTable.tsx`,
`src/components/inventory/StockAdjustmentDrawer.tsx`, `InventorySummaryStrip.tsx`, `InventoryTable.tsx`, `MovementsTable.tsx`,
`src/components/pos/PosConfirmation.tsx`, `PosCartTable.tsx`, `PosCatalog.tsx`, `BarcodeScannerModal.tsx`,
`src/components/landing/HomeBrand.tsx` + `src/components/landing/landing.css`

**Pages (15)**
`src/pages/LoginPage.tsx`, `SignUpPage.tsx`, `ForgotPasswordPage.tsx`, `ProductsPage.tsx`, `InventoryPage.tsx`, `CustomersPage.tsx`, `PosBillingPage.tsx`, `SalesReturnsPage.tsx`, `SuppliersPage.tsx`, `PurchasesPage.tsx`, `PurchaseReturnsPage.tsx`, `ExpensesPage.tsx`, `SalesReportsPage.tsx`, `AiInsightsPage.tsx`, `SettingsPage.tsx`
(Landing and Dashboard pages were rethemed via shared tokens without page-file edits; Dashboard KPI/chart/skeleton components were edited.)

**Documentation (6)**
`docs/API_CONTRACT.md` (new), `docs/BACKEND_INTEGRATION.md` (new), `docs/DESIGN_SYSTEM.md` (new), `docs/TESTING.md` (new), `docs/README.md`, `backend/README.md`
