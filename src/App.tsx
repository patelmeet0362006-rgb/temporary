/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyAuthRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { MotionProvider } from './components/motion/MotionProvider';
import { AuthProvider } from './context/AuthContext';
import { AiInsightsPage } from './pages/AiInsightsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { InventoryPage } from './pages/InventoryPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { PosBillingPage } from './pages/PosBillingPage';
import { ProductsPage } from './pages/ProductsPage';
import { PurchaseReturnsPage } from './pages/PurchaseReturnsPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { SalesReportsPage } from './pages/SalesReportsPage';
import { SalesReturnsPage } from './pages/SalesReturnsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SignUpPage } from './pages/SignUpPage';
import { SuppliersPage } from './pages/SuppliersPage';

interface WorkspaceRouteProps {
  activeNavId: string;
  pageTitle: string;
  children: ReactNode;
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
        </BrowserRouter>
      </MotionProvider>
    </AuthProvider>
  );
}
