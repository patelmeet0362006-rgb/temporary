# RetailIQ — Backend Integration Guide (for the FastAPI team)

Audience: the Python FastAPI team building the RetailIQ API. This guide explains how the frontend is wired, what it expects from the API, and how to connect a real backend without touching the UI code.

The endpoint-by-endpoint contract lives in [`API_CONTRACT.md`](./API_CONTRACT.md). Read that alongside this guide.

## 1. How the frontend talks to the backend

```text
Page (src/pages/*)  →  Service (src/services/*.ts)  →  apiClient (src/services/api.ts)  →  FastAPI
        ↑                      ↑
   loaded state       typed request/response models (src/types/*.ts)
```

- **All HTTP calls go through one Axios instance**: `apiClient` in `src/services/api.ts`.
- **Base URL is centralized**: `VITE_API_BASE_URL` (no trailing slash). Nothing else hardcodes a host.
- **Timeouts**: `VITE_API_TIMEOUT_MS` (default `12000`).
- **Services are separate from UI**: components never call Axios directly and never build URLs. Adding or changing an endpoint is a change in `src/services/*.ts` + `src/types/*.ts` only.
- **No mock data fallback**: when `VITE_API_BASE_URL` is empty, every service throws `ApiError('not_configured')` and pages show honest empty/loading states. There is no sample-data layer to remove later.
- **Auth preview mode**: without a backend, the login screen offers "Open Dashboard Preview", which enters a session-only workspace preview with a Shop Owner / Cashier role switch. This preview is disabled automatically as soon as `VITE_API_BASE_URL` is set.

### 1.1 Connecting your backend

1. Copy `.env.example` to `.env` (or `.env.development.local`) and set:
   ```env
   VITE_API_BASE_URL="http://localhost:8000"
   ```
2. Start FastAPI with CORS enabled for the frontend origin(s) (see §2).
3. Restart the Vite dev server (`npm run dev`) so Vite picks up the new env value.
4. Sign in with real credentials. On boot the app calls `GET /api/auth/me` with the stored JWT to restore the session.

No component or route changes are required.

## 2. CORS

The browser calls the API from a different origin (dev: `http://localhost:3000`, prod: your frontend domain), and sends the `Authorization` and `Idempotency-Key` headers plus JSON bodies. Allow:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:3000"],  # exact origins, no "*" with credentials
    allow_credentials=False,          # the API uses Bearer tokens, not cookies
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Idempotency-Key"],
    expose_headers=["Content-Disposition"],
)
```

If CORS is misconfigured, the browser reports it as a network error and the UI shows: *"Unable to reach the server. Check your internet connection or verify the backend API URL."*

## 3. Authentication & session handling

### 3.1 Token flow

1. `POST /api/auth/login` (or `/register`) → `{ token, user }`.
2. The frontend stores `retailiq_auth_token` and `retailiq_auth_user` in `localStorage` when "Keep me signed in" is checked, otherwise in `sessionStorage`.
3. `apiClient` adds `Authorization: Bearer <token>` to every request.
4. On app boot, if a token exists, the app calls `GET /api/auth/me`:
   - `200` → user restored, workspace opens.
   - any error (including `401`) → the client clears stored credentials and shows the login page.
5. On `POST /api/auth/logout` the client always clears its own credentials even if the API call fails.

### 3.2 Expired / unauthorized sessions

- Any `401` response on a protected request clears stored auth, writes a one-time notice, dispatches an internal `retailiq:unauthorized` event, and `AuthContext` drops the session. `ProtectedRoute` immediately redirects to `/login`, where the notice **"Your session has expired. Please sign in again to continue."** is shown once. The backend's `detail` for a protected-request `401` is not displayed — keep it for logs.
- `401` on `POST /api/auth/login` is treated as bad credentials (not an expired session): nothing is cleared and the JSON form shows the `detail` (e.g. `"Incorrect email or password."`) or the default "Incorrect email or password. Please check your details and try again.".
- Protected pages unmount on session loss; in-flight requests may still reject — pages catch errors and show an error state, so no unhandled rejections occur.
- Return `401` (not `403`) for missing/invalid/expired JWTs. Return `403` for valid tokens with insufficient role.

### 3.3 Role enforcement (must be server-side)

The JWT (or a DB lookup per request) must yield the user's role. The frontend hides/disables owner-only actions for cashiers, but this is UX only — **enforce every rule in the API**:

```python
from fastapi import Depends, HTTPException, status

def require_owner(user = Depends(get_current_user)):
    if user.role != "owner":
        raise HTTPException(status_code=403, detail="Shop Owner permission is required for this action.")
    return user
```

Apply `require_owner` to: product/category writes, stock adjustments, customer writes*, supplier writes, purchases, purchase returns, expense writes, settings `PUT`, AI recommendation decisions. (*Confirm whether cashiers may create customers at the counter — the current UI allows customers to be created only by the owner; POS uses Guest billing for cashiers.)

Also scope every query by the shop/store id of the authenticated user — never trust an id from the request body as the tenant boundary.

## 4. Error response contract

Use FastAPI's default shapes; the client already maps them (see `parseFastApiError` in `src/services/api.ts`):

```jsonc
// 400 / 403 / 404 / 409 / 429 — a human-readable sentence
{ "detail": "Insufficient stock for \"Amul Butter 100g\". Only 3 unit(s) available." }

// 422 — FastAPI validation errors; keys are matched to form fields by `loc`
{ "detail": [{ "loc": ["body", "sku"], "msg": "SKU already exists" }] }
```

Guidelines
- `detail` sentences are shown directly to shop staff: keep them short, specific and actionable. Field errors from `422` map to the matching form field when `loc` ends with the field name (`body.sku` → `sku`).
- Use `409` for business conflicts (returning more than sold, insufficient stock, already-decided recommendation).
- For duplicate **SKU/barcode** on `POST/PUT /api/products`, return `422` with a field error (`loc: ["body", "barcode"]` / `["body", "sku"]`) so the Product drawer highlights the field; a `409` with a plain `detail` is the fallback if validation can't pinpoint the field.
- Use `404` for missing records and unknown barcodes (`GET /api/pos/lookup/{barcode}`).
- `5xx` bodies are replaced on the client by **"Something went wrong on our side. Please try again shortly."**; log details server-side.
- `401` on a protected endpoint always shows the fixed session-expired message (see §3.2); `401` on login shows the `detail` you send.
- Never return `200` with an error body — the client checks HTTP status only.

## 5. Critical business rules the API must own

These are the rules the product brief calls out; the frontend protects them in the UX but the backend is the source of truth.

### 5.1 Duplicate-safe billing (`POST /api/sales`)

- The client sends an `Idempotency-Key` header **and** the same value in the body (`idempotencyKey`), generated once per bill.
- The client also ignores double clicks and disables the button while submitting, but network retries and double taps from multiple tabs must be safe on the server.

Recommended implementation sketch:

```python
from fastapi import Header, HTTPException
import uuid

@app.post("/api/sales", response_model=SaleConfirmation, status_code=201)
def create_sale(
    payload: CreateSalePayload,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    user=Depends(get_current_user),
    db=Depends(get_db),
):
    key = idempotency_key or payload.idempotencyKey
    if not key:
        raise HTTPException(422, detail="Idempotency-Key is required to submit a bill.")

    with db.begin():  # single transaction
        existing = sales_repo.find_by_idempotency_key(db, shop_id=user.shop_id, key=key)
        if existing:
            confirmation = sales_repo.to_confirmation(existing)
            confirmation.duplicateProtected = True
            return confirmation  # original invoice, stock untouched

        # 1) lock product rows (SELECT ... FOR UPDATE), validate stock and server prices
        # 2) price: subtotal / bill discount / tax / grand total computed server-side
        # 3) create sale + sale_items + invoice number (unique per shop)
        # 4) decrement stock, insert 'sale' stock movements
        # 5) persist idempotency key on the sale row (unique index (shop_id, key))
        # 6) update customer totals for saved customers (skip for Guest)
```

- Add a unique constraint on `(shop_id, idempotency_key)` and handle the race with `ON CONFLICT` / retry-and-return-existing so two concurrent requests can't both deduct stock.
- Always recompute totals and validate `unitPrice` against the catalog; the submitted price is for reference only.
- Guest billing: `isGuest: true` and `customerId: null` must be accepted with no customer record. Honour the store's `allowGuestBilling` setting.
- Reject sales that would make stock negative with `409` and a clear `detail`; include current stock in the message.

### 5.2 Returns restore stock correctly

- `POST /api/sales-returns` with `condition: "sellable"` → create a `sales_return` stock movement (`quantityDelta > 0`) and return `restocked: true`.
- `condition: "damaged"` → no stock change; return `restocked: false`.
- Validate the returned quantity against `soldQty - returnedQty` for that invoice + product.
- Do it in one transaction; optionally accept `Idempotency-Key` here as well.

### 5.3 Stock movements are the only way stock changes

Every stock change (opening stock, sale, purchase, sales return, purchase return, manual adjustment) should insert a row in the stock-movement ledger with `stockBefore`, `stockAfter`, `type`, `quantityDelta`, `referenceId`, `reason`, `recordedBy`, `createdAt`. `PUT /api/products/{id}` must not accept `stockQty`.

### 5.4 AI insights are estimates and require owner approval

- Return empty arrays when there is not enough history; never fabricate recommendations or forecasts.
- Only `owner` may `POST /api/ai/recommendations/{id}/decision`.
- A decision is terminal; record `decidedAt` + approver.
- Approving purchase/pricing suggestions must not silently mutate catalog prices or post stock — draft actions for review (confirm exact side effects with product).

### 5.5 Barcode workflow (generation → label → scan → cart → bill)

| Step | Where it happens | Backend touchpoint |
| --- | --- | --- |
| Generate a unique code | Add Product drawer → **Generate unique code** (`src/utils/barcode.ts`). Creates an in-store EAN-13: GS1 prefix `200` + 9 random digits + valid check digit, re-rolled if it matches a loaded product. Also available for edits. | `POST/PUT /api/products` must accept any `^[A-Za-z0-9-]{4,24}$` value, enforce `UNIQUE (shop_id, barcode)`, and return the `422` field error on conflicts. |
| Store the code | One barcode per product row. A variant (size/colour) must be its own product row with its own barcode. | DB unique index is the final authority; never reuse a code across shop rows. |
| Display & print label | Products table → **View barcode label** (`src/components/products/BarcodeLabelModal.tsx`). Renders Code 128 with JsBarcode, shows a large scannable code (for scanning a laptop screen with a phone), and prints a 70 mm label via a print-only portal (`window.print()`). | None — fully client-side. |
| Scan on a phone (mobile POS) | POS Billing → **Scan Camera** (`BarcodeScannerModal`, lazy-loaded `@zxing/browser`). Permission/denied/no-camera errors are explained and a manual code field is always available in the same modal. | `GET /api/pos/lookup/{barcode}` with URL-encoded code. |
| Scan a laptop screen with a phone | Phone opens RetailIQ POS Billing (same shop), taps **Scan Camera**, points at the label modal on the laptop. | Same lookup endpoint, authenticated as the phone's session. The cart is client-side, so the item lands in the phone's cart and the bill is completed from the phone. |
| Manual entry | POS barcode field (Enter adds, Esc clears, F9 jumps to payment) or the scanner modal's "Or type the barcode manually". | Same `GET /api/pos/lookup/{barcode}` — the client never fabricates a product on a miss. |
| Cart & quantity | Client adds the product, increments quantity on repeat scans, caps at `stockQty` returned by lookup. | Lookup must return live `stockQty`; `POST /api/sales` re-validates stock and returns `409` if it changed. |
| Errors | `404` → "We couldn't find this product. Please check the barcode and try again."; `stockQty = 0` → "… is currently unavailable. Please check the available stock."; over-stock → "Only N unit(s) of … are available in stock." | No extra endpoints required. |

### 5.6 Validation (server side is authoritative)

Mirror the client rules and add anything stricter:
- Product: `name` ≥ 2 chars, `sku` and `barcode` unique per shop, `costPrice ≥ 0`, `sellingPrice > 0`, integer `openingStockQty ≥ 0`, integer `minThreshold ≥ 0`.
- Customer/Supplier: `name` required, `phone` required (normalise digits), email format when present.
- Expense: `title` required, `amount > 0`, valid category/payment method.
- Purchase: at least one item, positive integer quantities, `unitCost ≥ 0`, valid `supplierId`, `paymentStatus` in `paid|pending|partial`.
- Sale: at least one item, `quantity ≥ 1` integer, valid `paymentMethod`, either Guest or a real customer id.
- Settings: fixed `currency = "INR"`, `defaultTaxRatePercent` 0–100, `invoicePrefix` non-empty.

## 6. Response shapes that need care

- **Lists**: several endpoints return `{ items, summary }` (customers, suppliers, purchases, purchase returns, sales returns, expenses, dashboard, settings are objects). Products/inventory/movements accept a bare array or a paginated envelope — returning the envelope is recommended.
- **Formatting is client-side**: send raw numbers/ISO dates; `dateLabel` fields are display strings (the API owns their format; examples: report series `"12 Dec"`, dashboard period label `"1–7 Dec 2026 (vs previous 7 days)"`).
- **PDF & CSV**: return binary with the correct `Content-Type` (`application/pdf`, `text/csv`). The client sets the download filename.
- **Dashboard `source`** must be `"api"` for real data.
- **Empty states**: empty periods/lists return `200` with zeros and empty arrays — not `404`.

## 7. Suggested FastAPI project layout

```text
backend/
├── app/
│   ├── main.py               # FastAPI(), CORS, routers, exception handlers
│   ├── core/
│   │   ├── config.py         # Settings (DATABASE_URL, JWT_SECRET, ...)
│   │   ├── security.py       # password hashing, JWT create/decode, get_current_user, require_owner
│   │   └── deps.py           # db session, shop scoping
│   ├── models/               # SQLAlchemy models
│   ├── schemas/
│   │   ├── auth.py           # AuthUser, LoginPayload, RegisterPayload, AuthResponse
│   │   ├── product.py        # Product, CreateProductPayload, UpdateProductPayload, Category
│   │   ├── inventory.py      # InventoryItem, StockMovement, CreateStockAdjustmentPayload
│   │   ├── pos.py            # PosCatalogProduct, CreateSalePayload, SaleConfirmation, sales returns
│   │   ├── customer.py, supplier.py, purchase.py, expense.py, report.py, dashboard.py, ai.py, settings.py
│   └── routers/              # auth.py, products.py, inventory.py, pos.py, sales.py, customers.py, ...
├── alembic/                  # migrations
└── tests/
```

Mirror the TypeScript field names exactly (camelCase). If you prefer snake_case in Python, map with Pydantic `alias_generator=to_camel` and `populate_by_name=True` on request models so JSON stays camelCase.

### Example: typed response mirroring the frontend contract

```python
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)

class AuthUser(ApiModel):
    id: str
    full_name: str
    shop_name: str
    email: str
    role: Literal["owner", "cashier"]
```

### Example: JWT auth dependency

```python
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

bearer = HTTPBearer(auto_error=False)

def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db=Depends(get_db),
):
    if creds is None or creds.scheme.lower() != "bearer":
        raise HTTPException(401, detail="Sign in to continue.")
    try:
        claims = jwt.decode(creds.credentials, settings.JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, detail="Your session has expired. Please sign in again.")
    except jwt.InvalidTokenError:
        raise HTTPException(401, detail="Invalid session. Please sign in again.")
    user = users_repo.get(db, claims["sub"])
    if user is None:
        raise HTTPException(401, detail="Session is no longer valid. Please sign in again.")
    return user
```

## 8. Integrator checklist

- [ ] `.env` has `VITE_API_BASE_URL` pointing at FastAPI; dev server restarted.
- [ ] CORS allows the frontend origin and the `Authorization`, `Content-Type`, `Idempotency-Key` headers.
- [ ] `POST /api/auth/login`, `/register`, `/forgot-password`, `GET /api/auth/me`, `POST /api/auth/logout` implemented with `{ token, user }` and `AuthUser` shape.
- [ ] JWT expiry returns `401`; role violations return `403`.
- [ ] `UNIQUE (shop_id, barcode)` and `UNIQUE (shop_id, sku)` enforced; duplicates return the `422` field error.
- [ ] Every endpoint from `API_CONTRACT.md` implemented with camelCase JSON fields.
- [ ] `Idempotency-Key` handled atomically on `POST /api/sales`.
- [ ] Stock only changes via movements; returns restock sellable items only.
- [ ] Totals/prices recomputed server-side.
- [ ] PDF invoice and CSV report return binary with correct content types.
- [ ] List endpoints return `{ items, summary }` (or documented envelope); empty data returns `200` with zeros/empty arrays.
- [ ] Settings `PUT` and AI decisions are owner-only.
- [ ] Confirm the open items listed in `API_CONTRACT.md` §15.

## 9. Testing the integration locally

1. Run FastAPI: `uvicorn app.main:app --reload --port 8000`.
2. Set `VITE_API_BASE_URL="http://localhost:8000"` in `.env.development.local` and restart `npm run dev`.
3. Sign in with a real owner account → Dashboard loads real KPIs.
4. Verify: add a product, record an opening stock adjustment, bill it in POS (Guest), download the PDF, process a sellable return, check inventory and stock movements.
5. Duplicate-submission test: in DevTools → Network, throttle to Slow 3G, click **Confirm Payment**; re-send the same request (or click again quickly) and confirm the API returns the original invoice with `duplicateProtected: true` and stock is deducted once.
6. Switch the user's role to `cashier` (or do the request with a cashier token via curl) and confirm owner-only endpoints return `403`.
7. Expire the JWT and confirm the next request returns `401` and the app redirects to `/login`.

## 10. Change management

- **Renaming or adding a response field**: update the matching `src/types/*.ts` and `src/services/*.ts` in the same PR as the backend change; TypeScript will flag every consumer.
- **New endpoint**: add a typed function in the relevant `src/services/*.ts`, a model in `src/types/`, and document it in `docs/API_CONTRACT.md` (mark new items "Pending confirmation" until both sides agree).
- **Never** put secrets in `VITE_*` variables — anything prefixed `VITE_` is bundled into the browser.
