import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ClipboardList,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import {
  DrawerShell,
  ReadOnlyRoleBanner,
  SuccessBanner,
} from '../components/ui/PageChrome';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { ListSkeleton } from '../components/ui/LoadingStates';
import { StatusLabel } from '../components/ui/StatusLabel';
import { useAuth } from '../context/auth-context';
import { isBackendConfigured } from '../services/api';
import {
  createSupplier,
  deleteSupplier,
  fetchSupplierPurchases,
  fetchSuppliers,
  updateSupplier,
} from '../services/supplierService';
import { isApiError } from '../types/api';
import type {
  Supplier,
  SupplierPayload,
  SupplierPurchaseRecord,
  SupplierSummary,
} from '../types/supplier';
import { formatINR } from '../utils/formatters';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SuppliersPage() {
  const { effectiveRole } = useAuth();
  const canManage = effectiveRole === 'owner';

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [summary, setSummary] = useState<SupplierSummary | null>(null);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState<SupplierPayload>({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    gstNumber: '',
    address: '',
    paymentTerms: '',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [ordersSupplier, setOrdersSupplier] = useState<Supplier | null>(null);
  const [orders, setOrders] = useState<SupplierPurchaseRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadSuppliers = useCallback(async () => {
    if (!isBackendConfigured) {
      setSuppliers([]);
      setSummary(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSuppliers();
      setSuppliers(res.items);
      setSummary(res.summary);
    } catch (err) {
      setSuppliers([]);
      setSummary(null);
      setError(err instanceof Error ? err.message : 'Unable to load suppliers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSuppliers();
  }, [loadSuppliers]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.contactPerson?.toLowerCase().includes(q) ?? false) ||
        s.phone.toLowerCase().includes(q) ||
        (s.gstNumber?.toLowerCase().includes(q) ?? false)
    );
  }, [suppliers, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      gstNumber: '',
      address: '',
      paymentTerms: '',
      notes: '',
    });
    setFieldErrors({});
    setFormError(null);
    setDrawerOpen(true);
  };

  const openEdit = (supplier: Supplier) => {
    setEditing(supplier);
    setForm({
      name: supplier.name,
      contactPerson: supplier.contactPerson ?? '',
      phone: supplier.phone,
      email: supplier.email ?? '',
      gstNumber: supplier.gstNumber ?? '',
      address: supplier.address ?? '',
      paymentTerms: supplier.paymentTerms ?? '',
      notes: supplier.notes ?? '',
    });
    setFieldErrors({});
    setFormError(null);
    setDrawerOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Supplier name is required.';
    if (!form.phone.trim()) errs.phone = 'Contact phone is required.';
    if (form.email?.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (!validate() || submitting) return;
    setSubmitting(true);
    const payload: SupplierPayload = {
      name: form.name.trim(),
      contactPerson: form.contactPerson?.trim() || undefined,
      phone: form.phone.trim(),
      email: form.email?.trim() || undefined,
      gstNumber: form.gstNumber?.trim() || undefined,
      address: form.address?.trim() || undefined,
      paymentTerms: form.paymentTerms?.trim() || undefined,
      notes: form.notes?.trim() || undefined,
    };
    try {
      if (editing) {
        const updated = await updateSupplier(editing.id, payload);
        setSuppliers((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        setNotice(`Supplier "${updated.name}" updated.`);
      } else {
        const created = await createSupplier(payload);
        setSuppliers((prev) => [created, ...prev]);
        setNotice(`Supplier "${created.name}" added.`);
      }
      setDrawerOpen(false);
      void loadSuppliers();
    } catch (err) {
      if (isApiError(err) && err.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setFormError(err instanceof Error ? err.message : 'Unable to save supplier.');
    } finally {
      setSubmitting(false);
    }
  };

  const openOrders = async (supplier: Supplier) => {
    setOrdersSupplier(supplier);
    setOrders([]);
    setOrdersError(null);
    if (!isBackendConfigured) return;
    setOrdersLoading(true);
    try {
      const list = await fetchSupplierPurchases(supplier.id);
      setOrders(list);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Unable to load purchase orders.');
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteSupplier(deleteTarget.id);
      setSuppliers((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setNotice(`Supplier "${deleteTarget.name}" removed.`);
      setDeleteTarget(null);
      void loadSuppliers();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete supplier.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Supplier Management
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Manage vendor contacts, payment terms, GST details, and linked purchase orders.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="secondary" size="sm" onClick={() => void loadSuppliers()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!canManage}
            onClick={openCreate}
            title={canManage ? 'Add a new supplier' : 'Shop Owner permission required'}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Supplier
          </Button>
        </div>
      </div>

      {!canManage && (
        <ReadOnlyRoleBanner message="You can view supplier contacts. Adding, editing, or deleting suppliers requires Shop Owner permission." />
      )}

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      <Card className="grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          { label: 'Total Suppliers', value: summary ? String(summary.totalSuppliers) : '—', sub: 'Registered vendors' },
          { label: 'Active Suppliers', value: summary ? String(summary.activeSuppliers) : '—', sub: 'With purchase orders' },
          { label: 'Purchase Orders', value: summary ? String(summary.totalPurchaseOrders) : '—', sub: 'Recorded entries' },
          { label: 'Total Spend', value: summary ? formatINR(summary.totalSpend) : '—', sub: 'All-time purchases' },
        ].map((m) => (
          <div key={m.label} className="p-4 sm:p-5">
            <div className="text-[12px] font-medium text-[#6E5C60]">{m.label}</div>
            <div className="text-[22px] font-semibold text-[#7D2435] tabular-nums mt-1.5 leading-none">
              {m.value}
            </div>
            <div className="text-[11px] text-[#9A888C] mt-1.5">{m.sub}</div>
          </div>
        ))}
      </Card>

      {loading && !error && <ListSkeleton label="Loading suppliers" rows={5} />}

      {error && (
        <ErrorState title="Unable to load suppliers" description={error} onRetry={() => void loadSuppliers()} />
      )}

      {!error && !loading && suppliers.length === 0 && (
        <Card>
          <EmptyState
            title="No suppliers registered"
            description="Add suppliers to link incoming stock purchases and purchase returns."
            actionLabel={canManage ? 'Add Supplier' : undefined}
            onAction={canManage ? openCreate : undefined}
          />
        </Card>
      )}

      {!error && !loading && suppliers.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search supplier, contact, phone, or GSTIN"
                aria-label="Search suppliers"
                className="w-full h-9 pl-8 pr-8 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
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
              {filtered.length} of {suppliers.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Supplier</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Phone</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">GSTIN</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Terms</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Orders</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Spend</th>
                  <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FBF7F1]">
                    <td className="py-3 px-4 sm:px-5">
                      <div className="font-medium text-[#7D2435]">{s.name}</div>
                      {s.contactPerson && (
                        <div className="text-[11px] text-[#6E5C60]">{s.contactPerson}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-[var(--font-mono)] text-[12px] text-[#4A3B3F] whitespace-nowrap">
                      {s.phone}
                    </td>
                    <td className="py-3 px-4 font-[var(--font-mono)] text-[12px] text-[#6E5C60]">
                      {s.gstNumber || '—'}
                    </td>
                    <td className="py-3 px-4 text-[#6E5C60]">{s.paymentTerms || '—'}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">
                      {s.totalPurchases}
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums font-medium text-[#7D2435]">
                      {formatINR(s.totalSpend)}
                    </td>
                    <td className="py-3 px-4 sm:px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => void openOrders(s)} title="Linked purchase orders">
                          <ClipboardList className="w-3.5 h-3.5" />
                        </Button>
                        {canManage && (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => openEdit(s)} title="Edit supplier">
                              <Edit3 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(s);
                              }}
                              title="Delete supplier"
                              className="text-[#A62E37] hover:bg-[#FCEEEF]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <DrawerShell
        open={drawerOpen}
        title={editing ? 'Edit Supplier' : 'Add Supplier'}
        subtitle="Maintain contact details, GSTIN, and payment terms for this supplier."
        onClose={() => !submitting && setDrawerOpen(false)}
        footer={
          <>
            <Button variant="secondary" size="sm" disabled={submitting} onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="supplier-form" variant="primary" size="sm" loading={submitting}>
              {editing ? 'Save Changes' : 'Create Supplier'}
            </Button>
          </>
        }
      >
        <form id="supplier-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#A62E37]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="sup-name" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Supplier name <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="sup-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                setFieldErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="Business or distributor name"
              className={`w-full h-10 px-3 text-[13px] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                fieldErrors.name ? 'border-[#A62E37] focus:ring-[#A62E37]/12' : 'border-[#E8DDD0] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            {fieldErrors.name && <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sup-contact" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Contact person
              </label>
              <input
                id="sup-contact"
                type="text"
                value={form.contactPerson ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))}
                placeholder="Primary contact"
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
              />
            </div>
            <div>
              <label htmlFor="sup-phone" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Phone <span className="text-[#A62E37]">*</span>
              </label>
              <input
                id="sup-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  setForm((p) => ({ ...p, phone: e.target.value }));
                  setFieldErrors((p) => ({ ...p, phone: '' }));
                }}
                placeholder="Contact number"
                className={`w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                  fieldErrors.phone ? 'border-[#A62E37] focus:ring-[#A62E37]/12' : 'border-[#E8DDD0] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
                }`}
              />
              {fieldErrors.phone && <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sup-email" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Email
              </label>
              <input
                id="sup-email"
                type="email"
                value={form.email ?? ''}
                onChange={(e) => {
                  setForm((p) => ({ ...p, email: e.target.value }));
                  setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="orders@supplier.com"
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
              />
              {fieldErrors.email && <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="sup-gst" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                GSTIN / Tax ID
              </label>
              <input
                id="sup-gst"
                type="text"
                value={form.gstNumber ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))}
                placeholder="Optional tax identifier"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sup-terms" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Payment terms
            </label>
            <input
              id="sup-terms"
              type="text"
              value={form.paymentTerms ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, paymentTerms: e.target.value }))}
              placeholder="e.g., Immediate, Net 15, Net 30"
              className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
            />
          </div>

          <div>
            <label htmlFor="sup-address" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Address
            </label>
            <textarea
              id="sup-address"
              rows={2}
              value={form.address ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Warehouse or office address"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
            />
          </div>
        </form>
      </DrawerShell>

      <DrawerShell
        open={Boolean(ordersSupplier)}
        title={ordersSupplier ? `${ordersSupplier.name} — Purchase Orders` : 'Purchase Orders'}
        subtitle={ordersSupplier?.phone}
        onClose={() => setOrdersSupplier(null)}
        footer={
          <Button variant="secondary" size="sm" onClick={() => setOrdersSupplier(null)}>
            Close
          </Button>
        }
      >
        {ordersLoading && <p className="text-[13px] text-[#6E5C60]">Loading purchase orders…</p>}
        {!ordersLoading && ordersError && <ErrorState title="Unable to load orders" description={ordersError} />}
        {!ordersLoading && !ordersError && orders.length === 0 && (
          <EmptyState
            title="No purchase orders yet"
            description="Orders recorded under this supplier will appear here."
          />
        )}
        {!ordersLoading && !ordersError && orders.length > 0 && (
          <div className="divide-y divide-[#F0E7DB] border border-[#E8DDD0] rounded-[8px]">
            {orders.map((o) => (
              <div key={o.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="font-[var(--font-mono)] text-[12px] font-medium text-[#7D2435]">
                    {o.referenceNumber}
                  </div>
                  <div className="text-[11px] text-[#6E5C60] mt-0.5">
                    {o.purchaseDate} &middot; {o.itemCount} item(s)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-[var(--font-mono)] text-[13px] font-semibold text-[#7D2435] tabular-nums">
                    {formatINR(o.totalAmount)}
                  </div>
                  <StatusLabel
                    tone={o.paymentStatus === 'paid' ? 'success' : o.paymentStatus === 'partial' ? 'warning' : 'danger'}
                    label={o.paymentStatus === 'paid' ? 'Paid' : o.paymentStatus === 'partial' ? 'Partial' : 'Pending'}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </DrawerShell>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove supplier?"
        description={
          <>
            Remove <strong className="text-[#7D2435]">{deleteTarget?.name}</strong> from your vendor directory?
            {deleteError && (
              <p className="mt-3 text-[12px] text-[#A62E37] bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3 py-2">
                {deleteError}
              </p>
            )}
          </>
        }
        confirmLabel="Delete Supplier"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
