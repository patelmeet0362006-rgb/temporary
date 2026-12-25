import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Plus,
  RefreshCw,
  Search,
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
import { createPurchaseReturn, fetchPurchaseReturns } from '../services/purchaseService';
import { fetchSuppliers } from '../services/supplierService';
import type { Product } from '../types/product';
import type { PurchaseReturnRecord, PurchaseReturnSummary } from '../types/purchase';
import type { Supplier } from '../types/supplier';
import { formatINR } from '../utils/formatters';

export function PurchaseReturnsPage() {
  const { effectiveRole } = useAuth();
  const canManage = effectiveRole === 'owner';

  const [returnsList, setReturnsList] = useState<PurchaseReturnRecord[]>([]);
  const [summary, setSummary] = useState<PurchaseReturnSummary | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [purchaseReference, setPurchaseReference] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitCost, setUnitCost] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!isBackendConfigured) {
      setReturnsList([]);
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
      const [retRes, supRes, prodRes] = await Promise.all([
        fetchPurchaseReturns(),
        fetchSuppliers(),
        fetchProducts(),
      ]);
      setReturnsList(retRes.items);
      setSummary(retRes.summary);
      setSuppliers(supRes.items);
      setProducts(prodRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load purchase returns.');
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
    if (!q) return returnsList;
    return returnsList.filter(
      (r) =>
        r.returnNumber.toLowerCase().includes(q) ||
        r.purchaseReference.toLowerCase().includes(q) ||
        r.supplierName.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q)
    );
  }, [returnsList, search]);

  const openDrawer = () => {
    setSupplierId('');
    setPurchaseReference('');
    setProductId('');
    setQuantity('1');
    setUnitCost('');
    setReason('');
    setFormError(null);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (!supplierId) return setFormError('Select a supplier.');
    if (!purchaseReference.trim()) return setFormError('Original purchase reference number is required.');
    if (!productId) return setFormError('Select the product being returned.');
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) return setFormError('Quantity must be a positive whole number.');
    const cost = Number(unitCost);
    if (Number.isNaN(cost) || cost < 0) return setFormError('Enter a valid unit cost.');
    if (!reason.trim()) return setFormError('Provide a reason for the supplier return.');

    setSubmitting(true);
    try {
      const created = await createPurchaseReturn({
        supplierId,
        purchaseReference: purchaseReference.trim(),
        productId,
        quantity: qty,
        unitCost: cost,
        reason: reason.trim(),
      });
      setReturnsList((prev) => [created, ...prev]);
      setNotice(`Purchase return "${created.returnNumber}" submitted.`);
      setDrawerOpen(false);
      void loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save purchase return.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            to="/purchases"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#7D2435] hover:underline mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Purchases
          </Link>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Purchase Returns
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Return defective or excess goods to suppliers and track credit value and outgoing stock movements.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="secondary" size="sm" onClick={() => void loadData()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="primary" size="sm" disabled={!canManage} onClick={openDrawer}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Record Return
          </Button>
        </div>
      </div>

      {!canManage && (
        <ReadOnlyRoleBanner message="You can view supplier return records. Creating a purchase return requires Shop Owner permission." />
      )}

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      <Card className="grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          { label: 'Total Returns', value: summary ? String(summary.totalReturns) : '—', sub: 'Logged entries' },
          { label: 'Pending Credit', value: summary ? String(summary.pendingReturns) : '—', sub: 'Awaiting supplier note' },
          { label: 'Units Returned', value: summary ? String(summary.unitsReturned) : '—', sub: 'Outgoing stock' },
          { label: 'Credit Value', value: summary ? formatINR(summary.totalCreditValue) : '—', sub: 'Total supplier credits' },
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

      {loading && !error && <ListSkeleton label="Loading purchase returns" rows={5} />}

      {error && (
        <ErrorState title="Unable to load purchase returns" description={error} onRetry={() => void loadData()} />
      )}

      {!error && !loading && returnsList.length === 0 && (
        <Card>
          <EmptyState
            title="No purchase returns recorded"
            description="Returns sent back to suppliers deduct stock through tracked outgoing movements."
            actionLabel={canManage ? 'Record Return' : undefined}
            onAction={canManage ? openDrawer : undefined}
          />
        </Card>
      )}

      {!error && !loading && returnsList.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search return #, purchase ref, supplier, or product"
                className="w-full h-9 pl-8 pr-8 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6E5C60] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Return / Purchase Ref</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Supplier</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Product</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Qty</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Credit</th>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FBF7F1]">
                    <td className="py-3 px-4 sm:px-5">
                      <div className="font-[var(--font-mono)] text-[12px] font-medium text-[#7D2435]">
                        {row.returnNumber}
                      </div>
                      <div className="font-[var(--font-mono)] text-[11px] text-[#6E5C60]">
                        {row.purchaseReference}
                      </div>
                    </td>
                    <td className="py-3 px-4">{row.supplierName}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#7D2435]">{row.productName}</div>
                      <div className="text-[11px] text-[#6E5C60]">{row.reason}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{row.quantity}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] font-medium tabular-nums">
                      {formatINR(row.totalCreditAmount, true)}
                    </td>
                    <td className="py-3 px-4 sm:px-5">
                      <StatusLabel
                        tone={row.status === 'completed' ? 'success' : 'warning'}
                        label={row.status === 'completed' ? 'Completed' : 'Pending'}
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
        title="Record Purchase Return"
        subtitle="Outgoing supplier returns deduct stock via /api/purchase-returns once connected."
        onClose={() => !submitting && setDrawerOpen(false)}
        footer={
          <>
            <Button variant="secondary" size="sm" disabled={submitting} onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="purchase-return-form" variant="primary" size="sm" loading={submitting}>
              Submit Return
            </Button>
          </>
        }
      >
        <form id="purchase-return-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#A62E37]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="pr-supplier" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Supplier <span className="text-[#A62E37]">*</span>
            </label>
            <select
              id="pr-supplier"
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
            <label htmlFor="pr-ref" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Purchase / Invoice reference <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="pr-ref"
              type="text"
              value={purchaseReference}
              onChange={(e) => setPurchaseReference(e.target.value)}
              placeholder="Original PO or supplier invoice #"
              className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>

          <div>
            <label htmlFor="pr-product" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Product <span className="text-[#A62E37]">*</span>
            </label>
            <select
              id="pr-product"
              value={productId}
              onChange={(e) => {
                const pid = e.target.value;
                setProductId(pid);
                const found = products.find((p) => p.id === pid);
                if (found) setUnitCost(String(found.costPrice));
              }}
              className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            >
              <option value="">Select product…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pr-qty" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Quantity <span className="text-[#A62E37]">*</span>
              </label>
              <input
                id="pr-qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="pr-cost" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Unit cost (₹)
              </label>
              <input
                id="pr-cost"
                type="number"
                min="0"
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-reason" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Return reason <span className="text-[#A62E37]">*</span>
            </label>
            <textarea
              id="pr-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Damaged on arrival, wrong SKU, or excess stock"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>
        </form>
      </DrawerShell>
    </div>
  );
}
