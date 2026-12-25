# RetailIQ — Smart Retail Management System

Every sale. Every shelf. One pulse.

RetailIQ is a premium retail management web application for daily counter billing, inventory visibility, supplier purchases, expense tracking, financial reporting, and owner-approved forecasting insights.

## Repository Structure

```text
.
├── src/                # React + TypeScript frontend source code
│   ├── components/     # UI, layout, landing, motion primitives, feature modules
│   ├── pages/          # 17 route-level pages (4 public + 13 workspace)
│   ├── services/       # Typed Axios service layer (FastAPI-ready)
│   ├── types/          # API request/response contracts
│   ├── utils/          # Formatters, POS totals and EAN-13 barcode helpers (+ unit tests)
│   ├── context/        # Auth, session and role state
│   └── index.css       # Burgundy & Champagne design tokens
├── public/             # Brand favicon and static assets
├── backend/            # FastAPI backend service folder (guide inside)
├── docs/               # Design system, API contract, backend guide, QA + final audit report
├── index.html          # Application HTML entry point
├── package.json        # Frontend dependencies and scripts
├── tsconfig.json       # Strict TypeScript configuration
├── vite.config.ts      # Vite + Tailwind CSS configuration
└── .env.example        # Environment variable template (no secrets)
```

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, Motion, Lucide Icons, Chart.js
- **Design system**: Burgundy & Champagne — Warm White `#FAF8F4`, Deep Burgundy `#7D2435`, Coral Red `#E64B55`, Champagne `#E9D8B8`; Plus Jakarta Sans headings + Inter body
- **Barcode scanning**: Camera scanning (`@zxing/browser`) and manual barcode lookup
- **Backend target**: Python FastAPI + PostgreSQL (configured via `VITE_API_BASE_URL`)

## Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Set VITE_API_BASE_URL to your FastAPI server URL when ready

# Start development server (Vite, port 3000)
npm run dev

# Type-check
npm run lint

# Unit tests (POS totals, EAN-13 generator) — uses the Bun test runner
bun test

# Production build
npm run build
```

A FastAPI backend is not required to run the frontend: with `VITE_API_BASE_URL` empty the app renders honest empty states and offers a session-only "workspace preview" from the sign-in page. Nothing is faked when a request fails.

## Application Flow

- **Public pages**: Landing (`/`), Sign In (`/login`), Sign Up (`/signup`), Forgot Password (`/forgot-password`)
- **Workspace modules**: Dashboard, Products, Inventory, Customers, POS Billing, Sales Returns, Suppliers, Purchases, Purchase Returns, Expenses, Sales Reports, AI Insights, Settings
- **Roles**: Shop Owner (full access) and Cashier (billing, returns, read-only elsewhere) — enforced in the UI and required to be enforced by the API
- **Without a backend**: the app shows honest empty states and offers a session-only "workspace preview" from the login page. It never fabricates sales, stock or invoices.

## Frontend Architecture Highlights

- **API layer** — `src/services/api.ts` centralises the base URL (`VITE_API_BASE_URL`), timeouts, Bearer token injection, typed FastAPI error parsing (401 session expiry, 403 role, 404, 409, 422 field errors, 429, 5xx) and is the only place that knows about HTTP.
- **Typed contracts** — `src/types/*.ts` mirrors every request/response model; services stay separate from components.
- **Duplicate-safe billing** — POS generates an idempotency key per bill, sends it as both `Idempotency-Key` header and body field, keeps it on failure so retries are safe, and regenerates it only after success; the API must dedupe transactionally.
- **Stock integrity** — stock changes only through inventory movements (sales, purchases, returns, adjustments); product updates never accept stock quantities.
- **Barcode workflow** — "Generate unique code" creates an in-store EAN-13 (`src/utils/barcode.ts`); duplicates are blocked client-side against loaded products and via backend `422` field errors; Products rows open a Code 128 label modal with a large on-screen barcode (scan a laptop screen from a phone) and a print-only label sheet; camera scanning falls back to manual entry and explains permission errors.
- **Messages & sessions** — all fallback copy lives in `API_MESSAGES` (`src/services/api.ts`); a `401` on a protected call redirects to `/login` with a one-time "Your session has expired…" notice, while bad login credentials stay on the form and never clear storage.
- **Unit tests** — `bun test` covers POS totals (rounding, discount/tax order, clamping) and EAN-13 generation (check digit, uniqueness, collision skipping).
- **Motion system** — `MotionProvider` + `PageTransition`, `Reveal`, `AnimatedNumber`, `MotionDialog`, `MotionDrawer`, chart entrances, POS cart/confirmation animations; all respect `prefers-reduced-motion`.
- **Accessibility** — focus-visible rings, focus-trapped overlays with Escape/restore, labelled icon buttons, announced validation errors, AA contrast.

## Documentation

- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — palette, typography, components, motion specs
- [`docs/API_CONTRACT.md`](./docs/API_CONTRACT.md) — endpoint-by-endpoint contract, role matrix, pending confirmations
- [`docs/BACKEND_INTEGRATION.md`](./docs/BACKEND_INTEGRATION.md) — FastAPI integration guide (start here on the backend team)
- [`docs/FINAL_VERIFICATION_REPORT.md`](./docs/FINAL_VERIFICATION_REPORT.md) — final audit: routes, responsive matrix, logic tests, barcode workflow, security and remaining limitations
- [`docs/TESTING.md`](./docs/TESTING.md) — earlier redesign QA pass
- [`docs/README.md`](./docs/README.md) — routes and source organization
- [`backend/README.md`](./backend/README.md) — backend folder quick-start
