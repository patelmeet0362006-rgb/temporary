# RetailIQ — Smart Retail Management System

RetailIQ is a modern retail management web application designed for daily counter billing, inventory visibility, supplier purchases, expense tracking, financial reporting, and owner-approved forecasting insights.

## Repository Structure

```text
.
├── src/                # React + TypeScript frontend source code
├── public/             # Brand favicon and static assets
├── backend/            # FastAPI backend service folder
├── docs/               # Architecture, page structure, and API documentation
├── index.html          # Application HTML entry point
├── package.json        # Frontend dependencies and scripts
├── tsconfig.json       # TypeScript configuration
├── vite.config.ts      # Vite + Tailwind CSS configuration
└── .env.example        # Environment variable template (no secrets)
```

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, Lucide Icons, Chart.js
- **Barcode Scanning**: Camera scanning and manual barcode lookup
- **Backend Target**: Python FastAPI + PostgreSQL (configured via `VITE_API_BASE_URL`)

## Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Set VITE_API_BASE_URL to your FastAPI server URL when ready

# Start development server
npm run dev

# Build for production
npm run build
```

## Application Flow

- **Public Pages**: Landing Page (`/`), Login (`/login`), Sign Up (`/signup`), Forgot Password (`/forgot-password`)
- **Workspace Modules**: Dashboard, Products, Inventory, Customers, POS Billing, Sales Returns, Suppliers, Purchases, Purchase Returns, Expenses, Sales Reports, AI Insights, and Settings

See [`docs/README.md`](./docs/README.md) for the full route list and [`backend/README.md`](./backend/README.md) for backend setup guidance.
