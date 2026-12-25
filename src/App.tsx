/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyAuthRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { MotionProvider } from './components/motion/MotionProvider';
import { AuthProvider } from './context/AuthContext';
const AiInsightsPage = lazy(() => import('./pages/AiInsightsPage').then((module) => ({ default: module.AiInsightsPage })));
const CustomersPage = lazy(() => import('./pages/CustomersPage').then((module) => ({ default: module.CustomersPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const ExpensesPage = lazy(() => import('./pages/ExpensesPage').then((module) => ({ default: module.ExpensesPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((module) => ({ default: module.ForgotPasswordPage })));
const InventoryPage = lazy(() => import('./pages/InventoryPage').then((module) => ({ default: module.InventoryPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })));
const PosBillingPage = lazy(() => import('./pages/PosBillingPage').then((module) => ({ default: module.PosBillingPage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((module) => ({ default: module.ProductsPage })));
const PurchaseReturnsPage = lazy(() => import('./pages/PurchaseReturnsPage').then((module) => ({ default: module.PurchaseReturnsPage })));
const PurchasesPage = lazy(() => import('./pages/PurchasesPage').then((module) => ({ default: module.PurchasesPage })));
const SalesReportsPage = lazy(() => import('./pages/SalesReportsPage').then((module) => ({ default: module.SalesReportsPage })));
const SalesReturnsPage = lazy(() => import('./pages/SalesReturnsPage').then((module) => ({ default: module.SalesReturnsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })));
const SignUpPage = lazy(() => import('./pages/SignUpPage').then((module) => ({ default: module.SignUpPage })));
const SuppliersPage = lazy(() => import('./pages/SuppliersPage').then((module) => ({ default: module.SuppliersPage })));

interface WorkspaceRouteProps {
  activeNavId: string;
  pageTitle: string;
  children: ReactNode;
}

/** Lightweight route-level loading state while a lazily imported page chunk downloads. */
function RouteFallback() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center" role="status" aria-label="Loading page">
      <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-ink-muted">
        <span className="w-4 h-4 rounded-full border-2 border-champagne border-t-burgundy animate-spin" aria-hidden="true" />
        Loading RetailIQ&hellip;
      </span>
    </div>
  );
}

function WorkspaceRoute({ activeNavId, pageTitle, children }: WorkspaceRouteProps) {
  return (
    <ProtectedRoute>
      <AppLayout activeNavId={activeNavId} pageTitle={pageTitle}>
        {children}
      </AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MotionProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication Routes */}
          <Route
            path="/login"
            element={
              <PublicOnlyAuthRoute>
                <LoginPage />
              </PublicOnlyAuthRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicOnlyAuthRoute>
                <SignUpPage />
              </PublicOnlyAuthRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Protected Workspace Routes */}
          <Route
            path="/dashboard"
            element={
              <WorkspaceRoute activeNavId="dashboard" pageTitle="Dashboard">
                <DashboardPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/products"
            element={
              <WorkspaceRoute activeNavId="products" pageTitle="Products">
                <ProductsPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/inventory"
            element={
              <WorkspaceRoute activeNavId="inventory" pageTitle="Inventory">
                <InventoryPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <WorkspaceRoute activeNavId="customers" pageTitle="Customers">
                <CustomersPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/pos"
            element={
              <WorkspaceRoute activeNavId="pos-billing" pageTitle="POS Billing">
                <PosBillingPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/sales-returns"
            element={
              <WorkspaceRoute activeNavId="sales-returns" pageTitle="Sales Returns">
                <SalesReturnsPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/suppliers"
            element={
              <WorkspaceRoute activeNavId="suppliers" pageTitle="Suppliers">
                <SuppliersPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/purchases"
            element={
              <WorkspaceRoute activeNavId="purchases" pageTitle="Purchases">
                <PurchasesPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/purchase-returns"
            element={
              <WorkspaceRoute activeNavId="purchase-returns" pageTitle="Purchase Returns">
                <PurchaseReturnsPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/expenses"
            element={
              <WorkspaceRoute activeNavId="expenses" pageTitle="Expenses">
                <ExpensesPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <WorkspaceRoute activeNavId="reports" pageTitle="Sales Reports">
                <SalesReportsPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/ai-insights"
            element={
              <WorkspaceRoute activeNavId="ai-insights" pageTitle="AI Insights">
                <AiInsightsPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <WorkspaceRoute activeNavId="settings" pageTitle="Settings">
                <SettingsPage />
              </WorkspaceRoute>
            }
          />

          {/* Redirect unknown routes to Landing Page */}
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </MotionProvider>
    </AuthProvider>
  );
}
