# RetailIQ API Contract (frontend expectations)

This document describes **exactly what the RetailIQ frontend sends and expects** from the Python FastAPI backend. It is generated from the typed service layer in `src/services/*.ts` and the TypeScript models in `src/types/*.ts`.

> Contract status legend
> - **Locked** — the frontend already integrates with this shape and it must match.
> - **Flexible** — the frontend accepts two shapes (documented inline).
> - **Pending confirmation** — the frontend needs the data, but the final field names/semantics should be confirmed with the backend team before implementation.

## 1. Conventions

| Topic | Rule |
| --- | --- |
| Base URL | `VITE_API_BASE_URL` (no trailing slash). All paths below are relative to it. |
| Format | JSON (`Content-Type: application/json`) except PDF/CSV/Blob responses. |
| Auth | `Authorization: Bearer <jwt>` on every protected request. Token is persisted by the client (`localStorage` when "Keep me signed in" is checked, otherwise `sessionStorage`). |
| Timeout | Axios timeout `VITE_API_TIMEOUT_MS` (default `12000` ms). |
| IDs | Opaque strings (`id`, `productId`, `categoryId`, `supplierId`, `customerId`, `saleId`, `purchaseId`). |
| Money | Numbers in INR (₹). No paise conversion — send rupees with decimals (e.g. `249.5`). |
| Dates | ISO-8601 date-time strings (`createdAt`, `updatedAt`, `lastPurchaseAt`) and ISO dates `YYYY-MM-DD` for `expenseDate`, `purchaseDate`, report `from`/`to`. |
| Nullability | Optional properties may be omitted or `null` in responses; the UI treats both as empty. |
| Pagination (Flexible) | `Product`, `StockMovement` list endpoints may return either a bare array `T[]` or `{ items, total, page, pageSize }`. The frontend normalises both. |
| Roles | `owner` (Shop Owner) and `cashier`. The UI hides/disables owner-only actions for cashiers, **but the backend must enforce authorization on every endpoint** (return `403`). |

### 1.1 Error format

The client parses FastAPI's default error envelope (`{ "detail": ... }`). Supported cases:

| HTTP status | Expected body | Frontend behaviour |
| --- | --- | --- |
| `401` on `/api/auth/login` | `{ "detail": "..." }` (optional) | Shown on the sign-in form (e.g. "Incorrect email or password."); storage is **not** cleared. |
| `401` on any other endpoint | `{ "detail": "..." }` (optional, not shown) | Clears stored token, stores a one-time notice, broadcasts `retailiq:unauthorized`, `AuthContext` drops the session and protected routes redirect to `/login`, where **"Your session has expired. Please sign in again to continue."** is displayed once. |
| `403` | `{ "detail": "..." }` | Shows message (role restriction). |
| `404` | `{ "detail": "..." }` | Shows message; barcode lookup and invoice lookup treat `404` with dedicated friendly copy. |
| `409` | `{ "detail": "..." }` | Shows conflict message (e.g. duplicate SKU/barcode/reference). |
| `422` | `{ "detail": [{ "loc": ["body","field"], "msg": "..." }] }` | Marks matching form fields (`fieldErrors`) and shows a summary message. |
| `429` | `{ "detail": "..." }` | Shows rate-limit message. |
| `5xx` | any (body ignored) | Generic **"Something went wrong on our side. Please try again shortly."** message, retry available. |
| Network / timeout | – | **"We're having trouble connecting. Please check your internet connection and try again."** / "The server took too long to respond. Please check your connection and try again." |

The client never inspects `message` for logic; it uses HTTP status codes. The central copy lives in `API_MESSAGES` in `src/services/api.ts`. In development builds only, failed requests are logged once as `[RetailIQ API] METHOD url -> status` (no headers or bodies, so no tokens are logged).

## 2. Authentication (`src/services/authService.ts`)

| Method | Path | Body / Query | Response | Status |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/login` | `{ email, password }` | `{ token: string, user: AuthUser }` | Locked |
| POST | `/api/auth/register` | `{ fullName, shopName, email, password, role }` | `{ token: string, user: AuthUser }` | Locked |
| POST | `/api/auth/forgot-password` | `{ email }` | `{ message: string }` | Locked (always respond 200/202 to avoid account enumeration) |
| GET | `/api/auth/me` | – | `AuthUser` | Locked (called on app boot when a token exists) |
| POST | `/api/auth/logout` | – | `204`/`200` (body ignored) | Locked (client clears credentials even if this fails) |

```ts
type UserRole = 'owner' | 'cashier';

interface AuthUser {
  id: string;
  fullName: string;
  shopName: string;
  email: string;
  role: UserRole;
}
```

Notes
- The frontend does **not** store or decode JWT claims; it trusts the `user` object returned by login/register/`/me`. The backend remains the source of truth for `role`.
- `rememberMe` is a client-side storage choice only; it is not sent to the API.
- The login form validates: email format and password length ≥ 6 (client side). Backend should enforce its own policy and return `422` for weak passwords on register.
- Registration lets the user choose role `owner` or `cashier` (pending confirmation from backend whether role selection is allowed at signup or owner-invited only).

## 3. Products & categories (`productService.ts`, `types/product.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/categories` | – | `Category[]` (`{ id, name }`) | Locked |
| GET | `/api/products` | optional `search, categoryId, stockStatus, page, pageSize` | `{ items: Product[], total, page, pageSize }` or `Product[]` | Flexible |
| POST | `/api/products` | `CreateProductPayload` | `Product` | Locked |
| PUT | `/api/products/{id}` | `UpdateProductPayload` | `Product` | Locked |
| DELETE | `/api/products/{id}` | – | `204` / empty | Locked |

```ts
interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  category: string;      // display name
  costPrice: number;
  sellingPrice: number;
  stockQty: number;
  minThreshold: number;
  description?: string;
  updatedAt: string;
}

interface CreateProductPayload {
  name: string;
  sku: string;
  barcode: string;
  categoryId?: string;    // existing category
  categoryName?: string;  // OR new category name — backend creates it
  costPrice: number;
  sellingPrice: number;
  openingStockQty: number;
  minThreshold: number;
  description?: string;
}

// Stock is intentionally NOT editable through product updates:
interface UpdateProductPayload {
  name: string;
  sku: string;
  barcode: string;
  categoryId?: string;
  categoryName?: string;
  costPrice: number;
  sellingPrice: number;
  minThreshold: number;
  description?: string;
}
```

Notes
- **Stock integrity:** `UpdateProductPayload` has no `stockQty`. All stock changes must flow through inventory movements (sale, purchase, sales return, purchase return, manual adjustment). Creating a product with `openingStockQty > 0` should create an `opening_stock` movement.
- The frontend sends either `categoryId` or `categoryName` (never both) depending on whether the user picked an existing category or typed a new one.
- Client-side validation: name ≥ 2 chars, unique SKU/barcode (checked against the loaded list), cost ≥ 0, selling > 0, integers for opening stock and threshold.
- **Barcode generation:** the Add Product drawer has a "Generate unique code" action that creates a valid **in-store EAN-13** (`200` GS1 prefix + 9 random digits + check digit) and re-rolls until it does not collide with any loaded product. The backend must still validate the format (`^[A-Za-z0-9-]{4,24}$`) and enforce a **unique index on `(shop_id, barcode)`**; on a duplicate return `422` with `detail: [{ loc: ["body", "barcode"], msg: "This barcode is already assigned to another product." }]` so the drawer can show the inline field error.
- Products are the unit that carries a barcode; a product variant must be its own product row with its own unique barcode.
- Client displays a warning when `sellingPrice < costPrice` (it does not block saving).
- `deleteProduct` is exposed by the service; confirm backend behaviour when a product has historical sales/movements (hard delete vs soft delete / archive) — **Pending confirmation**.

## 4. Inventory (`inventoryService.ts`, `types/inventory.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/inventory` | optional `search, status, page, pageSize` | `{ summary: InventorySummary, items: InventoryItem[] }` or `InventoryItem[]` | Flexible |
| GET | `/api/inventory/movements` | optional `search, type, page, pageSize` | `{ items: StockMovement[], total, page, pageSize }` or `StockMovement[]` | Flexible |
| POST | `/api/inventory/adjustments` | `CreateStockAdjustmentPayload` | `{ item: InventoryItem, movement: StockMovement }` | Locked |

```ts
interface InventoryItem {
  id: string; productId: string; productName: string; sku: string; barcode: string;
  category: string; currentStock: number; minThreshold: number; updatedAt: string;
}

type StockMovementType =
  | 'opening_stock' | 'sale' | 'purchase' | 'sales_return' | 'purchase_return'
  | 'adjustment_in' | 'adjustment_out';

interface StockMovement {
  id: string; productId: string; productName: string; sku: string;
  type: StockMovementType; quantityDelta: number;
  stockBefore: number; stockAfter: number;
  referenceId?: string; reason: string; recordedBy: string; createdAt: string;
}

interface InventorySummary {
  trackedSkus: number; totalUnits: number; lowStockCount: number; outOfStockCount: number;
}

type ManualAdjustmentType = 'adjustment_in' | 'adjustment_out' | 'sales_return';

interface CreateStockAdjustmentPayload {
  productId: string;
  type: ManualAdjustmentType;
  quantity: number;   // positive magnitude; direction comes from `type`
  reason: string;
  referenceId?: string;
}
```

Notes
- If `/api/inventory` returns a bare array, the frontend derives `summary` itself (low stock = `0 < stock <= threshold`, out of stock = `stock <= 0`).
- `adjustment_out` must never take stock below zero — return `409` or `422` with a clear `detail` and the UI will show it.
- `adjustments` is Owner-only in the UI; enforce `owner` role server-side (**403** for cashier).

## 5. POS billing & sales (`posService.ts`, `types/pos.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/pos/products` | optional `search` | `{ items: PosCatalogProduct[] }` | Locked |
| GET | `/api/pos/lookup/{barcode}` | – | `PosCatalogProduct` | Locked |
| POST | `/api/sales` | `CreateSalePayload` + header `Idempotency-Key` | `SaleConfirmation` | Locked (critical) |
| GET | `/api/sales/{saleId}/invoice` | – | PDF binary (`Content-Type: application/pdf`) | Locked |
| GET | `/api/sales/by-invoice/{invoiceNumber}` | – | `SaleRecord` | Locked |
| GET | `/api/sales-returns` | – | `{ items: SalesReturnRecord[], summary: SalesReturnSummary }` | Locked |
| POST | `/api/sales-returns` | `CreateSalesReturnPayload` | `SalesReturnRecord` | Locked |

```ts
type PaymentMethod = 'cash' | 'upi' | 'card';

interface PosCatalogProduct {
  id: string; name: string; sku: string; barcode: string; category: string;
  sellingPrice: number; costPrice: number; stockQty: number;
  lowStockThreshold: number; taxRatePercent?: number;
}

interface CreateSalePayload {
  idempotencyKey: string;     // duplicated in the Idempotency-Key header
  customerId: string | null;  // null for Guest billing
  isGuest: boolean;
  paymentMethod: PaymentMethod;
  billDiscountAmount: number;
  taxRatePercent: number;
  notes?: string;
  items: Array<{
    productId: string;
    quantity: number;         // integer >= 1
    unitPrice: number;        // captured at billing time
    discountAmount: number;   // line-level discount (currently always 0)
  }>;
}

interface SaleConfirmation {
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
  duplicateProtected?: boolean; // true when the idempotency key matched an existing sale
  updatedStock: Array<{
    productId: string; productName: string; previousStock: number; remainingStock: number;
  }>;
}
```

### 5.1 Idempotency requirements (locked)

- The frontend generates one UUID per bill (`crypto.randomUUID()`), sends it in **both** the request body (`idempotencyKey`) and the `Idempotency-Key` HTTP header, and keeps reusing it if a submission fails so a retry is safe.
- The key is regenerated only after a successful sale or when the user starts a new bill.
- The backend **must**:
  1. Store the key with the created sale (unique index per shop).
  2. When a request arrives with an already-processed key, return the **original** `SaleConfirmation` (HTTP 200 or 201) with `duplicateProtected: true` and **not** deduct stock again.
  3. Ensure the whole sale (invoice number, sale + items, stock deduction, stock movements, customer totals) is one database transaction.
- The UI blocks the confirm button while submitting and ignores repeat clicks in the handler.

### 5.2 Frontend-side totals

The bill summary the user sees is calculated client-side by `computePosTotals` (`src/utils/posTotals.ts`, unit-tested):
`subtotal = round2(Σ (quantity × unitPrice − discountAmount))`, `taxable = round2(max(0, subtotal − billDiscountAmount))`, `taxTotal = round2(taxable × taxRatePercent / 100)`, `grandTotal = round2(taxable + taxTotal)`. Amounts are rounded to paise (2 decimals) on the client.
**The backend must recompute totals and prices server-side** (never trust the submitted `unitPrice`/`discountAmount` blindly — validate against the product record) and return its authoritative figures in `SaleConfirmation`. Confirm tax rounding rules (half-up vs bankers) — **Pending confirmation**.

### 5.3 Barcode lookup, generation and printing

- `GET /api/pos/lookup/{barcode}` returns the matching active product, or `404` when no product matches. On `404` the UI shows **"We couldn't find this product. Please check the barcode and try again."**
- Products with `stockQty = 0` can be returned; the client blocks adding them with **"… is currently unavailable. Please check the available stock."**
- The client caps cart quantity at `stockQty` and shows **"Only N unit(s) of … are available in stock."**
- The client sends the barcode URL-encoded (`encodeURIComponent`). Alphanumeric, hyphenated and numeric codes must all be accepted. Lookups should be scoped to the authenticated user's shop.
- `GET /api/pos/products` may return `{ items: PosCatalogProduct[] }` or a bare `PosCatalogProduct[]`; both are accepted since the hardening pass.
- **Generation** happens in the browser (in-store EAN-13, prefix `200`, valid check digit, checked against loaded products). Backend: validate format, enforce unique `(shop_id, barcode)`, return `422` field error on duplicates.
- **Display & printing** are client-side: the Products table has a "View barcode label" action that renders a Code 128 barcode (JsBarcode) in a modal with a print-only label sheet (`window.print()`), so no endpoint is needed for labels.
- **Phone → laptop screen:** a phone signed in to the same shop opens POS Billing, uses the camera scanner, and posts the same `GET /api/pos/lookup/{barcode}`. The cart is client-side, so the scanned item is added to the phone's cart; the sale is then completed from that device via `POST /api/sales`.

### 5.4 Invoice PDF

- Returns raw PDF bytes; the frontend saves it as `<invoiceNumber>.pdf`.
- Should include store profile, GSTIN, invoice number, line items, discounts, tax, grand total, footer note from settings, and "Guest" for walk-in bills.
- Use `Content-Disposition: attachment; filename="<invoiceNumber>.pdf"` (auxiliary; client sets the filename itself).

### 5.5 Sales returns

```ts
type ReturnCondition = 'sellable' | 'damaged';
type RefundMethod = 'cash' | 'upi' | 'card' | 'store_credit';

interface CreateSalesReturnPayload {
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

interface SalesReturnRecord {
  id: string; returnNumber: string; invoiceNumber: string; saleId: string;
  productId: string; productName: string; sku: string; quantity: number;
  condition: ReturnCondition;
  restocked: boolean;        // true when condition === 'sellable' and stock was added back
  refundMethod: RefundMethod; refundAmount: number; reason: string;
  processedBy?: string; createdAt: string;
}

interface SalesReturnSummary {
  totalReturns: number; sellableRestockedUnits: number; damagedUnits: number; totalRefundValue: number;
}
```

Business rules the backend must enforce
- `condition === 'sellable'` ⇒ restore stock (`sales_return` movement, `quantityDelta > 0`, `restocked: true`).
- `condition === 'damaged'` ⇒ no stock restoration (`restocked: false`); log it for audit.
- Quantity returned must not exceed `soldQty − returnedQty` for that invoice line; reject with `409`/`422` and an explicit `detail`.
- Return creation must be transactional and idempotent-safe (optional `Idempotency-Key` support is a **Pending confirmation** improvement).

## 6. Customers (`customerService.ts`, `types/customer.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/customers` | optional `search` | `{ items: Customer[], summary: CustomerSummary }` | Locked |
| POST | `/api/customers` | `CustomerPayload` | `Customer` | Locked |
| PUT | `/api/customers/{id}` | `CustomerPayload` | `Customer` | Locked |
| DELETE | `/api/customers/{id}` | – | `204` | Locked |
| GET | `/api/customers/{customerId}/sales` | – | `{ items: CustomerSaleRecord[] }` | Locked |

```ts
interface CustomerPayload { name: string; phone: string; email?: string; address?: string; notes?: string; }

interface Customer extends CustomerPayload {
  id: string; totalOrders: number; totalSpent: number;
  lastPurchaseAt?: string; createdAt: string; updatedAt?: string;
}

interface CustomerSaleRecord {
  id: string; invoiceNumber: string; createdAt: string; itemCount: number;
  paymentMethod: 'cash' | 'upi' | 'card' | 'credit';
  totalAmount: number; status: 'completed' | 'returned' | 'partial_return';
}

interface CustomerSummary {
  totalCustomers: number; activeBuyers: number; repeatCustomers: number; totalBilledValue: number;
}
```

Notes
- Guest billing does **not** require a customer profile; POS sends `isGuest: true, customerId: null`.
- Phone format is validated lightly on the client (digits/`+`/spaces, 7–15 digits) — backend should normalise. Duplicate phone handling — **Pending confirmation** (return `409`?).

## 7. Suppliers (`supplierService.ts`, `types/supplier.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/suppliers` | optional `search` | `{ items: Supplier[], summary: SupplierSummary }` | Locked |
| POST | `/api/suppliers` | `SupplierPayload` | `Supplier` | Locked |
| PUT | `/api/suppliers/{id}` | `SupplierPayload` | `Supplier` | Locked |
| DELETE | `/api/suppliers/{id}` | – | `204` | Locked |
| GET | `/api/suppliers/{supplierId}/purchases` | – | `{ items: SupplierPurchaseRecord[] }` | Locked |

```ts
interface SupplierPayload {
  name: string; contactPerson?: string; phone: string; email?: string;
  gstNumber?: string; address?: string; paymentTerms?: string; notes?: string;
}

interface Supplier extends SupplierPayload {
  id: string; totalPurchases: number; totalSpend: number;
  lastPurchaseAt?: string; createdAt: string;
}

interface SupplierPurchaseRecord {
  id: string; referenceNumber: string; purchaseDate: string;
  itemCount: number; totalAmount: number; paymentStatus: 'paid' | 'pending' | 'partial';
}

interface SupplierSummary {
  totalSuppliers: number; activeSuppliers: number; totalPurchaseOrders: number; totalSpend: number;
}
```

## 8. Purchases & purchase returns (`purchaseService.ts`, `types/purchase.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/purchases` | – | `{ items: PurchaseOrder[], summary: PurchaseSummary }` | Locked |
| POST | `/api/purchases` | `CreatePurchasePayload` | `PurchaseOrder` | Locked |
| PATCH | `/api/purchases/{id}/payment-status` | `{ paymentStatus }` | `PurchaseOrder` | Locked |
| GET | `/api/purchase-returns` | – | `{ items: PurchaseReturnRecord[], summary: PurchaseReturnSummary }` | Locked |
| POST | `/api/purchase-returns` | `CreatePurchaseReturnPayload` | `PurchaseReturnRecord` | Locked |

```ts
type PurchasePaymentStatus = 'paid' | 'pending' | 'partial';

interface CreatePurchasePayload {
  supplierId: string;
  referenceNumber: string;
  purchaseDate: string;            // YYYY-MM-DD
  paymentStatus: PurchasePaymentStatus;
  taxRatePercent: number;
  notes?: string;
  items: Array<{ productId: string; quantity: number; unitCost: number }>;
}

interface PurchaseOrder {
  id: string; referenceNumber: string; supplierId: string; supplierName: string;
  purchaseDate: string; paymentStatus: PurchasePaymentStatus;
  subtotal: number; taxAmount: number; totalAmount: number; notes?: string;
  items: Array<{ productId, productName, sku, quantity, unitCost, lineTotal }>;
  createdAt: string;
}

interface PurchaseSummary {
  totalOrders: number; totalSpend: number; pendingOrders: number; unitsReceived: number;
}

interface CreatePurchaseReturnPayload {
  purchaseId?: string;
  purchaseReference: string;
  supplierId: string;
  productId: string;
  quantity: number;
  unitCost: number;
  reason: string;
}

interface PurchaseReturnRecord {
  id: string; returnNumber: string; purchaseId?: string; purchaseReference: string;
  supplierId: string; supplierName: string; productId?: string; productName: string; sku: string;
  quantity: number; unitCost: number; totalCreditAmount: number; reason: string;
  status: 'pending' | 'completed'; createdAt: string;
}

interface PurchaseReturnSummary {
  totalReturns: number; pendingReturns: number; unitsReturned: number; totalCreditValue: number;
}
```

Business rules
- Creating a purchase increases stock (`purchase` movement, `quantityDelta > 0`), updates the product's `costPrice` if changed (pending confirmation: weighted-average cost vs last cost), and totals: `subtotal = Σ quantity × unitCost`, `taxAmount = subtotal × taxRatePercent / 100`, `totalAmount = subtotal + taxAmount` (server recomputes).
- Creating a purchase return decreases stock (`purchase_return` movement) and must not take stock negative (`409`/`422`).
- Owner-only in the UI.

## 9. Expenses (`expenseService.ts`, `types/expense.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/expenses` | optional `category, from, to` | `{ items: ExpenseRecord[], summary: ExpenseSummary }` | Locked |
| POST | `/api/expenses` | `ExpensePayload` | `ExpenseRecord` | Locked |
| PUT | `/api/expenses/{id}` | `ExpensePayload` | `ExpenseRecord` | Locked |
| DELETE | `/api/expenses/{id}` | – | `204` | Locked |

```ts
type ExpenseCategory =
  | 'rent' | 'utilities' | 'wages' | 'transport'
  | 'packaging' | 'maintenance' | 'marketing' | 'other';

type ExpensePaymentMethod = 'cash' | 'bank_transfer' | 'upi' | 'card';

interface ExpensePayload {
  title: string; category: ExpenseCategory; amount: number;   // > 0
  expenseDate: string;                                        // YYYY-MM-DD
  paymentMethod: ExpensePaymentMethod; payee?: string; referenceNote?: string;
}

interface ExpenseRecord extends ExpensePayload { id: string; createdAt: string; }

interface ExpenseSummary {
  totalExpenses: number; entryCount: number;
  topCategoryLabel: string | null; topCategoryAmount: number | null;
}
```

Owner-only in the UI.

## 10. Dashboard (`dashboardService.ts`, `types/dashboard.ts`)

| Method | Path | Query | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/dashboard/summary` | `range=7d \| 30d \| 90d` | `DashboardPayload` | Locked |

```ts
interface DashboardPayload {
  range: '7d' | '30d' | '90d';
  source: 'api' | 'sample_preview';   // must be 'api' from the real backend
  periodLabel: string;                // e.g. "1–7 Dec 2026 (vs previous 7 days)"
  kpis: {
    totalSales: number; salesDeltaPercent: number;
    netProfit: number; profitMarginPercent: number;
    totalExpenses: number; expensesDeltaPercent: number;
    lowStockCount: number; outOfStockCount: number; billsCount: number;
  };
  chart: { labels: string[]; revenue: number[]; expenses: number[]; profit: number[] };
  lowStockItems: Array<{ sku, name, category, remainingQty, minThreshold }>;
  recentSales: Array<{
    id: string; invoiceNumber: string; customerName: string; isGuest: boolean;
    itemCount: number; paymentMethod: 'Cash' | 'UPI' | 'Card';
    dateLabel: string; totalAmount: number; status: 'paid' | 'returned';
    items: Array<{ sku, name, quantity, unitPrice, lineTotal }>;
  }>;
  aiConnected: boolean;   // whether forecast data exists for the period
}
```

Notes
- `netProfit` is an **estimate** (revenue − expenses); all KPI labels in the UI say "Estimated Net Profit".
- `dateLabel` is a display string; the frontend does not parse it.
- `lowStockItems` are items with `0 < stock <= minThreshold` (plus out-of-stock items if applicable — confirm desired inclusion, **Pending confirmation**).
- Empty periods must return zeros/empty arrays with `200`, not an error.

## 11. Sales reports (`reportService.ts`, `types/report.ts`)

| Method | Path | Query | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/reports/sales` | `from=YYYY-MM-DD&to=YYYY-MM-DD` | `SalesReportResponse` | Locked |
| GET | `/api/reports/sales/export` | same | CSV binary (`text/csv`) | Locked |

```ts
interface ReportSummary {
  revenue: number; expenses: number; estimatedNetProfit: number;
  completedBills: number; returnsTotal: number; averageBillValue: number;
}

interface ReportSeriesPoint { dateLabel: string; revenue: number; expenses: number; profit: number; }

interface ReportSaleRow {
  id: string; invoiceNumber: string; dateLabel: string; customerName: string; isGuest: boolean;
  paymentMethod: 'cash' | 'upi' | 'card'; itemCount: number; revenue: number; discount: number;
  status: 'completed' | 'returned' | 'partial_return';
}

interface SalesReportResponse {
  summary: ReportSummary | null;   // null allowed when no data
  series: ReportSeriesPoint[];
  sales: ReportSaleRow[];
}
```

Notes
- The frontend requests `from`/`to` as inclusive dates (presets: today, last 7 days, last 30 days, custom range).
- CSV export is client-triggered as a Blob download named `retailiq-sales-report-<from>_<to>.csv` (client sets the filename). Columns should mirror the on-screen report: invoice, date, customer, payment, items, revenue, discount, status (verify final columns with product) — **Pending confirmation**.
- Returns are subtracted from revenue or shown separately? The UI labels `returnsTotal` separately and `estimatedNetProfit` is an estimate — confirm formula — **Pending confirmation**.

## 12. AI insights (`aiInsightsService.ts`, `types/aiInsights.ts`)

| Method | Path | Query / Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/ai/insights` | `horizon=7 \| 30` | `AiInsightsPayload` | Locked |
| POST | `/api/ai/recommendations/{recommendationId}/decision` | `{ decision: 'approved' \| 'rejected', note?: string }` | `AiRecommendation` | Locked |

```ts
type ForecastModelName = 'moving_average' | 'random_forest' | 'xgboost';
type RecommendationDecision = 'pending' | 'approved' | 'rejected';

interface DemandForecastPoint { dateLabel: string; actualUnits: number | null; forecastUnits: number | null; }

interface ProductForecastSummary {
  productId: string; productName: string; sku: string; currentStock: number;
  predictedDemand: number; suggestedReorderQty: number; modelUsed: ForecastModelName;
}

interface ModelMetricRow {
  model: ForecastModelName; label: string; mae: number; wapePercent: number;
  isSelected: boolean; splitNote: string;
}

interface ShapDriver { feature: string; impactDirection: 'up' | 'down'; relativeWeight: number; summary: string; }

interface LossRiskAlert {
  id: string; productId: string; productName: string; sku: string;
  costPrice: number; estimatedFeesAndOverhead: number;
  sellingPrice: number; noDiscountPrice: number;
  estimatedMarginPerUnit: number; reason: string;
}

interface AiRecommendation {
  id: string;
  type: 'pricing' | 'discount' | 'purchase' | 'combo';
  title: string; productOrBundle: string; rationale: string;
  currentValue?: string; suggestedValue?: string;
  engineSource: string;
  status: RecommendationDecision;
  createdAt: string; decidedAt?: string;
}

interface AiInsightsPayload {
  forecastSeries: DemandForecastPoint[];
  productForecasts: ProductForecastSummary[];
  modelMetrics: ModelMetricRow[];
  shapDrivers: ShapDriver[];
  lossAlerts: LossRiskAlert[];
  recommendations: AiRecommendation[];
  lastTrainedAt?: string;
}
```

Rules
- **No fabricated insights:** when there isn't enough sales history, return empty arrays and omit `lastTrainedAt`; the UI shows "Awaiting sales history" empty states.
- Forecasts are estimates, not guarantees — the UI labels them "Estimates only — not guaranteed profit".
- Only `owner` may call the decision endpoint; `cashier` gets `403`. Decisions should record `decidedAt` and the approver; a recommendation can only move out of `pending` once (return `409` if already decided, or return the decided record — confirm).
- Approving a `purchase` recommendation should **draft** a purchase order (not silently post stock) — the landing page copy says "Draft a … purchase order … for review in Purchases". Confirm the side effects of each recommendation type — **Pending confirmation**.
- `horizon=7|30` controls the forecast window.

## 13. Settings (`settingsService.ts`, `types/settings.ts`)

| Method | Path | Body | Response | Status |
| --- | --- | --- | --- | --- |
| GET | `/api/settings` | – | `StoreSettings` | Locked |
| PUT | `/api/settings` | `StoreSettings` | `StoreSettings` | Locked |

```ts
interface StoreSettings {
  storeName: string; ownerName: string; phone: string; email: string;
  gstNumber: string; address: string;
  currency: 'INR';
  invoicePrefix: string;
  defaultTaxRatePercent: number;
  invoiceFooterNote: string;
  allowGuestBilling: boolean;
  barcodeCameraFacing: 'environment' | 'user';
  autoIncrementDuplicateScan: boolean;
  scannerBeepEnabled: boolean;
}
```

Notes
- `currency` is fixed to `INR` in the UI (select disabled).
- `PUT` is Owner-only (**403** for cashier).
- `allowGuestBilling` is a store policy flag; the UI shows it as a preference — the backend must enforce it on `POST /api/sales` when false.
- `invoicePrefix` + `defaultTaxRatePercent` + `invoiceFooterNote` must be honoured by the PDF invoice generator and by the default tax rate in POS (pending whether POS should prefill tax from settings — **Pending confirmation**).

## 14. Role matrix (server-side enforcement required)

| Capability | Owner | Cashier |
| --- | :---: | :---: |
| View dashboard, products, inventory, customers, reports | ✅ | ✅ |
| Create / edit / delete products, customers, suppliers | ✅ | ❌ (403) |
| Record stock adjustments | ✅ | ❌ |
| POS billing (Guest or saved customer), sales returns, invoice PDF | ✅ | ✅ |
| Purchases, purchase returns, expenses (create/update/delete) | ✅ | ❌ |
| Settings (read) | ✅ | ✅ |
| Settings (update) | ✅ | ❌ |
| AI insights (read) | ✅ | ✅ |
| Approve / reject AI recommendations | ✅ | ❌ |

The client uses the `role` from `/api/auth/me` (or login response) to hide/disable controls, but must never be trusted as the security boundary.

## 15. Still pending confirmation with the backend team

1. Tax rounding rules and whether prices are tax-inclusive or tax-exclusive.
2. Purchase cost update policy (last cost vs weighted average) and `totalAmount` calculation details.
3. Product delete behaviour with historical transactions (hard delete vs archive) and whether `DELETE /api/products/{id}` returns `409` when referenced by sales.
4. Duplicate customer phone / duplicate supplier GSTIN handling (unique constraint + `409`?).
5. Sales return idempotency and whether partial returns update invoice status to `partial_return`.
6. Whether reports subtract returns from revenue; exact CSV column set and delimiter/locale.
7. Side effects of approving AI recommendations per type (draft purchase order, price update, etc.).
8. Whether registration may self-select the `owner` role; any invite flow for cashiers.
9. `GET /api/auth/logout` vs `POST` (frontend currently uses `POST`).
10. Whether multi-branch / multi-shop scoping is required (all data currently assumed scoped to the authenticated user's shop).
