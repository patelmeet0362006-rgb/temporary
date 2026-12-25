# RetailIQ Backend (Python FastAPI + PostgreSQL)

This folder is reserved for the FastAPI service. The frontend is already prepared to talk to it — no UI rebuild is needed when the API goes live.

## Connect the frontend

Set the following in the repository root `.env` (or `.env.development.local`):

```env
VITE_API_BASE_URL="http://localhost:8000"
VITE_API_TIMEOUT_MS="12000"
```

Restart `npm run dev`. The "workspace preview" entry on the login screen disappears automatically once a base URL is configured, and all pages switch to real API data, loading skeletons and error/retry states.

## Start here

1. [`../docs/API_CONTRACT.md`](../docs/API_CONTRACT.md) — every endpoint, request body, response shape, status code and role rule the frontend already sends/expects (camelCase JSON).
2. [`../docs/BACKEND_INTEGRATION.md`](../docs/BACKEND_INTEGRATION.md) — CORS, JWT auth, error envelope, transactional idempotent billing, stock/returns rules, suggested project layout and checklist.

## Required behaviours (summary)

- **Auth**: `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/forgot-password`, `GET /api/auth/me`, `POST /api/auth/logout`. JWT in `Authorization: Bearer …`. `401` clears the client session; `403` signals a role restriction.
- **Catalog & stock**: `/api/products`, `/api/categories`, `/api/inventory`, `/api/inventory/movements`, `/api/inventory/adjustments`. Stock changes only through the stock movement ledger.
- **Billing & returns**: `/api/pos/products`, `/api/pos/lookup/{barcode}`, `POST /api/sales` (**honour `Idempotency-Key`**, recompute totals, deduct stock once in one transaction), `GET /api/sales/{id}/invoice` (PDF), `GET /api/sales/by-invoice/{invoiceNumber}`, `/api/sales-returns` (sellable items restock; damaged items do not).
- **Contacts & supply chain**: `/api/customers`, `/api/customers/{id}/sales`, `/api/suppliers`, `/api/suppliers/{id}/purchases`, `/api/purchases`, `/api/purchases/{id}/payment-status`, `/api/purchase-returns`.
- **Finance & reports**: `/api/expenses`, `/api/reports/sales`, `/api/reports/sales/export` (CSV), `/api/dashboard/summary?range=7d|30d|90d`.
- **Forecasting & approvals**: `/api/ai/insights?horizon=7|30`, `/api/ai/recommendations/{id}/decision`. Estimates only — never fabricate forecasts, and only Shop Owners may approve/reject.
- **Settings**: `GET /api/settings`, `PUT /api/settings` (owner only).

## Pending confirmation

`docs/API_CONTRACT.md` §15 lists the contract questions still open (tax rounding, purchase cost policy, product deletion semantics, report CSV columns, AI approval side effects, etc.). Until they are confirmed, implement sensible defaults and document them in your OpenAPI schema.
