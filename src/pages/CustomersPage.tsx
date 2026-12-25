import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Edit3,
  History,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import {
  DrawerShell,
  SuccessBanner,
} from '../components/ui/PageChrome';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { ListSkeleton } from '../components/ui/LoadingStates';
import { StatusLabel } from '../components/ui/StatusLabel';
import { useAuth } from '../context/auth-context';
import { isBackendConfigured } from '../services/api';
import {
  createCustomer,
  deleteCustomer,
  fetchCustomers,
  fetchCustomerSales,
  updateCustomer,
} from '../services/customerService';
import { isApiError } from '../types/api';
import type {
  Customer,
  CustomerPayload,
  CustomerSaleRecord,
  CustomerSummary,
} from '../types/customer';
import { formatINR } from '../utils/formatters';

const PHONE_PATTERN = /^[+]?[\d\s-]{7,16}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CustomersPage() {
  const { effectiveRole } = useAuth();
  const canDelete = effectiveRole === 'owner';

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [summary, setSummary] = useState<CustomerSummary | null>(null);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Add / Edit drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerPayload>({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Purchase history drawer state
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [historyRows, setHistoryRows] = useState<CustomerSaleRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    if (!isBackendConfigured) {
      setCustomers([]);
      setSummary(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetchCustomers();
      setCustomers(res.items);
      setSummary(res.summary);
    } catch (err) {
      setCustomers([]);
      setSummary(null);
      setError(err instanceof Error ? err.message : 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email?.toLowerCase().includes(q) ?? false)
    );
  }, [customers, search]);

  const openCreateDrawer = () => {
    setEditingCustomer(null);
    setForm({ name: '', phone: '', email: '', address: '', notes: '' });
    setFieldErrors({});
    setFormError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (customer: Customer) => {
    setEditingCustomer(customer);
    setForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email ?? '',
      address: customer.address ?? '',
      notes: customer.notes ?? '',
    });
    setFieldErrors({});
    setFormError(null);
    setDrawerOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) {
      errors.name = 'Customer name is required.';
    }
    if (!form.phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!PHONE_PATTERN.test(form.phone.trim())) {
      errors.phone = 'Enter a valid phone number.';
    }
    if (form.email?.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validateForm() || submitting) return;

    const payload: CustomerPayload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email?.trim() || undefined,
      address: form.address?.trim() || undefined,
      notes: form.notes?.trim() || undefined,
    };

    setSubmitting(true);
    try {
      if (editingCustomer) {
        const updated = await updateCustomer(editingCustomer.id, payload);
        setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setNotice(`Customer "${updated.name}" updated.`);
      } else {
        const created = await createCustomer(payload);
        setCustomers((prev) => [created, ...prev]);
        setNotice(`Customer "${created.name}" added.`);
      }
      setDrawerOpen(false);
      void loadCustomers();
    } catch (err) {
      if (isApiError(err) && err.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setFormError(err instanceof Error ? err.message : 'Unable to save customer.');
    } finally {
      setSubmitting(false);
    }
  };

  const openHistory = async (customer: Customer) => {
    setHistoryCustomer(customer);
    setHistoryRows([]);
    setHistoryError(null);
    if (!isBackendConfigured) return;

    setHistoryLoading(true);
    try {
      const rows = await fetchCustomerSales(customer.id);
      setHistoryRows(rows);
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : 'Unable to load purchase history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteCustomer(deleteTarget.id);
      setCustomers((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setNotice(`Customer "${deleteTarget.name}" removed.`);
      setDeleteTarget(null);
      void loadCustomers();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete customer.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Customer Management
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Maintain customer profiles, search existing buyers, and review purchase history.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadCustomers()}
            loading={loading}
            aria-label="Refresh customers"
          >
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateDrawer}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Guest Billing note per PDF */}
      <div className="bg-[#F7EFE1] border border-[#E5D5BA] rounded-[8px] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#7D2435]">
        <span className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          Walk-in shoppers can be billed as <strong>Guest</strong> in POS Billing without saving a customer profile.
        </span>
        <Link
          to="/pos"
          className="font-medium text-[#7D2435] hover:text-[#641B2A] hover:underline whitespace-nowrap shrink-0"
        >
          Open POS Billing →
        </Link>
      </div>

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      {/* Summary strip */}
      <Card className="grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          {
            label: 'Total Customers',
            value: summary ? String(summary.totalCustomers) : '—',
            sub: 'Saved profiles',
          },
          {
            label: 'Active Buyers',
            value: summary ? String(summary.activeBuyers) : '—',
            sub: 'With 1+ orders',
          },
          {
            label: 'Repeat Customers',
            value: summary ? String(summary.repeatCustomers) : '—',
            sub: 'With 2+ orders',
          },
          {
            label: 'Total Billed Value',
            value: summary ? formatINR(summary.totalBilledValue) : '—',
            sub: 'Linked invoices',
          },
        ].map((metric) => (
          <div key={metric.label} className="p-4 sm:p-5">
            <div className="text-[12px] font-medium text-[#6E5C60]">{metric.label}</div>
            <div className="text-[22px] font-semibold text-[#7D2435] tabular-nums mt-1.5 leading-none">
              {metric.value}
            </div>
            <div className="text-[11px] text-[#9A888C] mt-1.5">{metric.sub}</div>
          </div>
        ))}
      </Card>

      {loading && !error && <ListSkeleton label="Loading customers" rows={5} />}

      {error && (
        <ErrorState
          title="Unable to load customers"
          description={error}
          onRetry={() => void loadCustomers()}
        />
      )}

      {!error && !loading && customers.length === 0 && (
        <Card>
          <EmptyState
            title="No customers found"
            description="Add your first customer profile to track repeat purchases and linked invoices."
            actionLabel="Add Customer"
            onAction={openCreateDrawer}
          />
        </Card>
      )}

      {!error && !loading && customers.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, or email"
                aria-label="Search customers"
                className="w-full h-9 pl-8 pr-8 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border border-[#E8DDD0] rounded-[6px] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6E5C60] hover:text-[#7D2435] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <span className="font-[var(--font-mono)] text-[11px] text-[#6E5C60] tabular-nums">
              {filteredCustomers.length} of {customers.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Customer</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Phone</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Email</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Orders</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Total Spent</th>
                  <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FBF7F1] transition-colors">
                    <td className="py-3 px-4 sm:px-5">
                      <div className="font-medium text-[#7D2435]">{c.name}</div>
                      {c.address && (
                        <div className="text-[11px] text-[#6E5C60] truncate max-w-[220px]">
                          {c.address}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-[var(--font-mono)] text-[12px] text-[#4A3B3F] tabular-nums whitespace-nowrap">
                      {c.phone}
                    </td>
                    <td className="py-3 px-4 text-[#6E5C60]">{c.email || '—'}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums text-[#4A3B3F]">
                      {c.totalOrders}
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums font-medium text-[#7D2435]">
                      {formatINR(c.totalSpent)}
                    </td>
                    <td className="py-3 px-4 sm:px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void openHistory(c)}
                          aria-label={`View purchase history for ${c.name}`}
                          title="Purchase history"
                        >
                          <History className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDrawer(c)}
                          aria-label={`Edit ${c.name}`}
                          title="Edit customer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(c);
                            }}
                            aria-label={`Delete ${c.name}`}
                            title="Delete customer"
                            className="text-[#A62E37] hover:bg-[#FCEEEF]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[13px] text-[#6E5C60]">
                      No customers match &ldquo;{search}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add / Edit Drawer */}
      <DrawerShell
        open={drawerOpen}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
        subtitle="Add contact details to link invoices and purchase history."
        onClose={() => !submitting && setDrawerOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={() => setDrawerOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="customer-form"
              variant="primary"
              size="sm"
              loading={submitting}
            >
              {editingCustomer ? 'Save Changes' : 'Create Customer'}
            </Button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#A62E37]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="customer-name" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Full name <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="customer-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, name: e.target.value }));
                setFieldErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="Enter customer full name"
              className={`w-full h-10 px-3 text-[13px] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                fieldErrors.name
                  ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                  : 'border-[#E8DDD0] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            {fieldErrors.name && <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.name}</p>}
          </div>

          <div>
            <label htmlFor="customer-phone" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Phone number <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="customer-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, phone: e.target.value }));
                setFieldErrors((prev) => ({ ...prev, phone: '' }));
              }}
              placeholder="10-digit mobile number"
              className={`w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                fieldErrors.phone
                  ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                  : 'border-[#E8DDD0] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            {fieldErrors.phone && <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.phone}</p>}
          </div>

          <div>
            <label htmlFor="customer-email" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Email address <span className="text-[#9A888C] font-normal">(optional)</span>
            </label>
            <input
              id="customer-email"
              type="email"
              value={form.email ?? ''}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
                setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="customer@domain.com"
              className={`w-full h-10 px-3 text-[13px] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                fieldErrors.email
                  ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                  : 'border-[#E8DDD0] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            {fieldErrors.email && <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="customer-address" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Address <span className="text-[#9A888C] font-normal">(optional)</span>
            </label>
            <textarea
              id="customer-address"
              rows={2}
              value={form.address ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Street, city, PIN code"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
            />
          </div>

          <div>
            <label htmlFor="customer-notes" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Notes <span className="text-[#9A888C] font-normal">(optional)</span>
            </label>
            <textarea
              id="customer-notes"
              rows={2}
              value={form.notes ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Preferences or billing note"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
            />
          </div>
        </form>
      </DrawerShell>

      {/* Purchase History Drawer */}
      <DrawerShell
        open={Boolean(historyCustomer)}
        title={historyCustomer ? `${historyCustomer.name} — Purchase History` : 'Purchase History'}
        subtitle={historyCustomer ? historyCustomer.phone : undefined}
        onClose={() => setHistoryCustomer(null)}
        footer={
          <Button variant="secondary" size="sm" onClick={() => setHistoryCustomer(null)}>
            Close
          </Button>
        }
      >
        {historyLoading && (
          <p className="text-[13px] text-[#6E5C60]">Loading purchase history…</p>
        )}
        {!historyLoading && historyError && (
          <ErrorState title="Unable to load history" description={historyError} />
        )}
        {!historyLoading && !historyError && historyRows.length === 0 && (
          <EmptyState
            title="No orders recorded"
            description="Invoices linked to this customer will appear here once completed at POS Billing."
          />
        )}
        {!historyLoading && !historyError && historyRows.length > 0 && (
          <div className="divide-y divide-[#F0E7DB] border border-[#E8DDD0] rounded-[8px]">
            {historyRows.map((row) => (
              <div key={row.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="font-[var(--font-mono)] text-[12px] font-medium text-[#7D2435]">
                    {row.invoiceNumber}
                  </div>
                  <div className="text-[11px] text-[#6E5C60] mt-0.5">
                    {row.createdAt} &middot; {row.itemCount} item(s) &middot; {row.paymentMethod.toUpperCase()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-[var(--font-mono)] text-[13px] font-semibold text-[#7D2435] tabular-nums">
                    {formatINR(row.totalAmount)}
                  </div>
                  <StatusLabel
                    tone={row.status === 'completed' ? 'success' : row.status === 'partial_return' ? 'warning' : 'neutral'}
                    label={row.status === 'completed' ? 'Paid' : row.status === 'partial_return' ? 'Partial Return' : 'Returned'}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </DrawerShell>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove customer?"
        description={
          <>
            Remove <strong className="text-[#7D2435]">{deleteTarget?.name}</strong> from your customer directory? Historical invoices remain preserved.
            {deleteError && (
              <p className="mt-3 text-[12px] text-[#A62E37] bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3 py-2">
                {deleteError}
              </p>
            )}
          </>
        }
        confirmLabel="Delete Customer"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
