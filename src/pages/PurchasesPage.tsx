import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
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
import { fetchProducts } from '../services/productService';
import { createPurchase, fetchPurchases } from '../services/purchaseService';
import { fetchSuppliers } from '../services/supplierService';
import type { Product } from '../types/product';
import type {
  PurchaseOrder,
  PurchasePaymentStatus,
  PurchaseSummary,
} from '../types/purchase';
import type { Supplier } from '../types/supplier';
import { formatINR } from '../utils/formatters';

interface DraftLine {
  productId: string;
  quantity: string;
  unitCost: string;
}

export function PurchasesPage() {
  const { effectiveRole } = useAuth();
  const canManage = effectiveRole === 'owner';

  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [summary, setSummary] = useState<PurchaseSummary | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PurchasePaymentStatus>('all');
  const [notice, setNotice] = useState<string | null>(null);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentStatus, setPaymentStatus] = useState<PurchasePaymentStatus>('paid');
  const [taxRatePercent, setTaxRatePercent] = useState('0');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<DraftLine[]>([{ productId: '', quantity: '1', unitCost: '' }]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!isBackendConfigured) {
      setPurchases([]);
      setSummary(null);
      setSuppliers([]);
      setProducts([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [purchaseRes, supplierRes, productRes] = await Promise.all([
        fetchPurchases(),
        fetchSuppliers(),
        fetchProducts(),
      ]);
      setPurchases(purchaseRes.items);
      setSummary(purchaseRes.summary);
      setSuppliers(supplierRes.items);
      setProducts(productRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load purchases.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((p) => {
      if (statusFilter !== 'all' && p.paymentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        p.referenceNumber.toLowerCase().includes(q) ||
        p.supplierName.toLowerCase().includes(q)
      );
    });
  }, [purchases, search, statusFilter]);

  const draftSubtotal = lines.reduce((sum, l) => {
    const q = Number(l.quantity) || 0;
    const c = Number(l.unitCost) || 0;
    return sum + q * c;
  }, 0);
  const draftTax = (draftSubtotal * Math.max(0, Number(taxRatePercent) || 0)) / 100;
  const draftTotal = draftSubtotal + draftTax;

  const openDrawer = () => {
    setSupplierId('');
    setReferenceNumber('');
    setPurchaseDate(new Date().toISOString().slice(0, 10));
    setPaymentStatus('paid');
    setTaxRatePercent('0');
    setNotes('');
    setLines([{ productId: '', quantity: '1', unitCost: '' }]);
    setFormError(null);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (!supplierId) {
      setFormError('Select a supplier before saving the purchase.');
      return;
    }
    if (!referenceNumber.trim()) {
      setFormError('Supplier invoice or purchase reference number is required.');
      return;
    }
    const validLines = lines.filter((l) => l.productId && Number(l.quantity) > 0 && Number(l.unitCost) >= 0);
    if (validLines.length === 0) {
      setFormError('Add at least one valid product line with quantity and unit cost.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPurchase({
        supplierId,
        referenceNumber: referenceNumber.trim(),
        purchaseDate,
        paymentStatus,
        taxRatePercent: Math.max(0, Number(taxRatePercent) || 0),
        notes: notes.trim() || undefined,
        items: validLines.map((l) => ({
          productId: l.productId,
          quantity: Number(l.quantity),
          unitCost: Number(l.unitCost),
        })),
      });
      setPurchases((prev) => [created, ...prev]);
      setNotice(`Purchase "${created.referenceNumber}" recorded. Stock-in movements logged.`);
      setDrawerOpen(false);
      void loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save purchase order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Purchase Management
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Record incoming stock purchases from suppliers and track payment status.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <Link
            to="/purchase-returns"
            className="inline-flex items-center gap-1.5 h-9 sm:h-8 px-3 rounded-[6px] border border-[#D8C7AE] bg-white text-[13px] font-medium text-[#7D2435] hover:bg-[#FBF7F1] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#6E5C60]" aria-hidden="true" />
            Purchase Returns
          </Link>
          <Button variant="secondary" size="sm" onClick={() => void loadData()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!canManage}
            onClick={openDrawer}
            title={canManage ? 'Record a supplier purchase' : 'Shop Owner permission required'}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Record Purchase
          </Button>
        </div>
      </div>

      {!canManage && (
        <ReadOnlyRoleBanner message="You can view purchase orders. Recording new stock purchases requires Shop Owner permission." />
      )}

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      <Card className="grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          { label: 'Total Orders', value: summary ? String(summary.totalOrders) : '—', sub: 'Recorded purchases' },
          { label: 'Total Spend', value: summary ? formatINR(summary.totalSpend) : '—', sub: 'Including tax' },
          { label: 'Pending Payments', value: summary ? String(summary.pendingOrders) : '—', sub: 'Awaiting settlement' },
          { label: 'Units Received', value: summary ? String(summary.unitsReceived) : '—', sub: 'Stock-in total' },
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

      {loading && !error && <ListSkeleton label="Loading purchases" rows={5} />}

      {error && (
        <ErrorState title="Unable to load purchases" description={error} onRetry={() => void loadData()} />
      )}

      {!error && !loading && purchases.length === 0 && (
        <Card>
          <EmptyState
            title="No purchases recorded"
            description="Supplier purchases recorded here automatically generate incoming inventory movements."
            actionLabel={canManage ? 'Record Purchase' : undefined}
            onAction={canManage ? openDrawer : undefined}
          />
        </Card>
      )}

      {!error && !loading && purchases.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference # or supplier"
                className="w-full h-9 pl-8 pr-8 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6E5C60] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | PurchasePaymentStatus)}
              className="h-9 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            >
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Reference</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Supplier</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Items</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Total</th>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                {filtered.map((po) => (
                  <tr key={po.id} className="hover:bg-[#FBF7F1]">
                    <td className="py-3 px-4 sm:px-5 font-[var(--font-mono)] text-[12px] font-medium text-[#7D2435]">
                      {po.referenceNumber}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#7D2435]">{po.supplierName}</td>
                    <td className="py-3 px-4 text-[#6E5C60]">{po.purchaseDate}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{po.items.length}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] font-medium tabular-nums text-[#7D2435]">
                      {formatINR(po.totalAmount, true)}
                    </td>
                    <td className="py-3 px-4 sm:px-5">
                      <StatusLabel
                        tone={po.paymentStatus === 'paid' ? 'success' : po.paymentStatus === 'partial' ? 'warning' : 'danger'}
                        label={po.paymentStatus === 'paid' ? 'Paid' : po.paymentStatus === 'partial' ? 'Partial' : 'Pending'}
                      />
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
        title="Record Supplier Purchase"
        subtitle="Confirming a purchase records incoming stock movements for each product line."
        widthClass="max-w-[580px]"
        onClose={() => !submitting && setDrawerOpen(false)}
        footer={
          <>
            <Button variant="secondary" size="sm" disabled={submitting} onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="purchase-form" variant="primary" size="sm" loading={submitting}>
              Save Purchase
            </Button>
          </>
        }
      >
        <form id="purchase-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#A62E37]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="po-supplier" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Supplier <span className="text-[#A62E37]">*</span>
              </label>
              <select
                id="po-supplier"
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              >
                <option value="">Select supplier…</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="po-ref" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Invoice / PO ref <span className="text-[#A62E37]">*</span>
              </label>
              <input
                id="po-ref"
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Supplier bill number"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="po-date" className="block text-[12px] font-medium text-[#6E5C60] mb-1">
                Purchase date
              </label>
              <input
                id="po-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full h-9 px-2.5 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="po-status" className="block text-[12px] font-medium text-[#6E5C60] mb-1">
                Payment status
              </label>
              <select
                id="po-status"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PurchasePaymentStatus)}
                className="w-full h-9 px-2.5 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              >
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div>
              <label htmlFor="po-tax" className="block text-[12px] font-medium text-[#6E5C60] mb-1">
                Tax / GST (%)
              </label>
              <input
                id="po-tax"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={taxRatePercent}
                onChange={(e) => setTaxRatePercent(e.target.value)}
                className="w-full h-9 px-2.5 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#7D2435]">Line Items</span>
              <button
                type="button"
                onClick={() => setLines((prev) => [...prev, { productId: '', quantity: '1', unitCost: '' }])}
                className="text-[12px] font-medium text-[#7D2435] hover:underline cursor-pointer"
              >
                + Add line
              </button>
            </div>
            {lines.map((line, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-center">
                <select
                  value={line.productId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    const prod = products.find((p) => p.id === pid);
                    setLines((prev) =>
                      prev.map((row, idx) =>
                        idx === index
                          ? { ...row, productId: pid, unitCost: prod ? String(prod.costPrice) : row.unitCost }
                          : row
                      )
                    );
                  }}
                  aria-label={`Line item ${index + 1} product`}
                  className="col-span-6 h-9 px-2.5 text-[12px] bg-white border border-[#E8DDD0] rounded-[6px]"
                >
                  <option value="">Select product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={line.quantity}
                  onChange={(e) =>
                    setLines((prev) => prev.map((row, idx) => (idx === index ? { ...row, quantity: e.target.value } : row)))
                  }
                  placeholder="Qty"
                  aria-label={`Line item ${index + 1} quantity`}
                  className="col-span-2 h-9 px-2 text-[12px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.unitCost}
                  onChange={(e) =>
                    setLines((prev) => prev.map((row, idx) => (idx === index ? { ...row, unitCost: e.target.value } : row)))
                  }
                  placeholder="Cost ₹"
                  aria-label={`Line item ${index + 1} unit cost`}
                  className="col-span-3 h-9 px-2 text-[12px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
                />
                <button
                  type="button"
                  disabled={lines.length === 1}
                  onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== index))}
                  className="col-span-1 flex justify-center text-[#A62E37] disabled:opacity-30 cursor-pointer"
                  aria-label="Remove line"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-[#FBF7F1] border border-[#E8DDD0] rounded-[6px] p-3.5 space-y-1.5 text-[12px]">
            <div className="flex justify-between text-[#6E5C60]">
              <span>Subtotal</span>
              <span className="font-[var(--font-mono)] tabular-nums">{formatINR(draftSubtotal, true)}</span>
            </div>
            <div className="flex justify-between text-[#6E5C60]">
              <span>Tax ({taxRatePercent || 0}%)</span>
              <span className="font-[var(--font-mono)] tabular-nums">{formatINR(draftTax, true)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#7D2435] pt-1 border-t border-[#E8DDD0]">
              <span>Total Purchase Value</span>
              <span className="font-[var(--font-mono)] tabular-nums">{formatINR(draftTotal, true)}</span>
            </div>
          </div>

          <div>
            <label htmlFor="po-notes" className="block text-[12px] font-medium text-[#6E5C60] mb-1">
              Notes (optional)
            </label>
            <textarea
              id="po-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery note or batch details"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>
        </form>
      </DrawerShell>
    </div>
  );
}
