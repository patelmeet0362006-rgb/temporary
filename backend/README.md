# RetailIQ Backend

This folder is prepared for the Python **FastAPI + PostgreSQL** backend service.

## Frontend Integration

Set the following variable in the root `.env` file when connecting the backend:

```env
VITE_API_BASE_URL="https://your-fastapi-server-url"
```

## Expected API Areas

- **Auth**: Login, Registration, Password Recovery, and `GET /api/auth/me`
- **Catalog & Stock**: `/api/products`, `/api/categories`, `/api/inventory`
- **Billing & Returns**: `/api/sales` (with `Idempotency-Key` duplicate protection), invoice PDF export, `/api/sales-returns`
- **Contacts & Supply Chain**: `/api/customers`, `/api/suppliers`, `/api/purchases`, `/api/purchase-returns`
- **Finance & Reports**: `/api/expenses`, `/api/reports`
- **Forecasting & Approvals**: `/api/ai-insights` (owner approval required for price/reorder recommendations)
- **Settings**: `/api/settings`
