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
  SuccessBanner,
} from '../components/ui/PageChrome';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { ListSkeleton } from '../components/ui/LoadingStates';
import { StatusLabel } from '../components/ui/StatusLabel';
import { isBackendConfigured } from '../services/api';
import {
  createSalesReturn,
  fetchSalesReturns,
  lookupSaleByInvoiceNumber,
} from '../services/posService';
import type {
  RefundMethod,
  ReturnCondition,
  SaleRecord,
  SalesReturnRecord,
  SalesReturnSummary,
} from '../types/pos';
import { isApiError } from '../types/api';
import { formatINR } from '../utils/formatters';

export function SalesReturnsPage() {

  const [returnsList, setReturnsList] = useState<SalesReturnRecord[]>([]);
  const [summary, setSummary] = useState<SalesReturnSummary | null>(null);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'all' | ReturnCondition>('all');
  const [notice, setNotice] = useState<string | null>(null);

  // Return drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [matchedSale, setMatchedSale] = useState<SaleRecord | null>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [condition, setCondition] = useState<ReturnCondition>('sellable');
  const [refundMethod, setRefundMethod] = useState<RefundMethod>('cash');
  const [refundAmount, setRefundAmount] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadReturns = useCallback(async () => {
    if (!isBackendConfigured) {
      setReturnsList([]);
      setSummary(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSalesReturns();
      setReturnsList(res.items);
      setSummary(res.summary);
    } catch (err) {
      setReturnsList([]);
      setSummary(null);
      setError(err instanceof Error ? err.message : 'Unable to load sales returns.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReturns();
  }, [loadReturns]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return returnsList.filter((r) => {
      if (conditionFilter !== 'all' && r.condition !== conditionFilter) return false;
      if (!q) return true;
      return (
        r.returnNumber.toLowerCase().includes(q) ||
        r.invoiceNumber.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q)
      );
    });
  }, [returnsList, search, conditionFilter]);

  const selectedLineItem = matchedSale?.items.find((i) => i.productId === selectedProductId) ?? null;

  const openDrawer = () => {
    setInvoiceQuery('');
    setMatchedSale(null);
    setLookupError(null);
    setSelectedProductId('');
    setQuantity('1');
    setCondition('sellable');
    setRefundMethod('cash');
    setRefundAmount('');
    setReason('');
    setFormError(null);
    setDrawerOpen(true);
  };

  const handleInvoiceLookup = async () => {
    if (lookupLoading) return;
    setLookupError(null);
    setMatchedSale(null);
    if (!invoiceQuery.trim()) {
      setLookupError('Enter an invoice number to look up.');
      return;
    }
    if (!isBackendConfigured) {
      setLookupError('Invoice lookup is currently unavailable. Please try again later.');
      return;
    }
    setLookupLoading(true);
    try {
      const sale = await lookupSaleByInvoiceNumber(invoiceQuery);
      setMatchedSale(sale);
      if (sale.items.length > 0) {
        setSelectedProductId(sale.items[0].productId);
        setRefundAmount(String(sale.items[0].unitPrice));
      }
    } catch (err) {
      if (isApiError(err) && err.status === 404) {
        setLookupError(
          "We couldn't find an invoice with that number. Please check the number and try again."
        );
      } else {
        setLookupError(
          err instanceof Error ? err.message : "We couldn't look up that invoice. Please try again."
        );
      }
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    if (!invoiceQuery.trim()) {
      setFormError('Original invoice number is required.');
      return;
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setFormError('Return quantity must be a whole number greater than 0.');
      return;
    }
    if (selectedLineItem) {
      const returnable = selectedLineItem.soldQty - selectedLineItem.returnedQty;
      if (qty > returnable) {
        setFormError(`Only ${returnable} unit(s) remain eligible for return on this invoice.`);
        return;
      }
    }
    const refundVal = Number(refundAmount);
    if (Number.isNaN(refundVal) || refundVal < 0) {
      setFormError('Enter a valid refund amount.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Provide a reason for the return audit log.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createSalesReturn({
        saleId: matchedSale?.id,
        invoiceNumber: invoiceQuery.trim(),
        productId: selectedProductId || undefined,
        productName: selectedLineItem?.productName,
        sku: selectedLineItem?.sku,
        quantity: qty,
        condition,
        refundMethod,
        refundAmount: refundVal,
        reason: reason.trim(),
      });
      setReturnsList((prev) => [created, ...prev]);
      setNotice(
        created.restocked
          ? `Return ${created.returnNumber} recorded. ${qty} sellable unit(s) added back to stock.`
          : `Return ${created.returnNumber} logged without restoring stock.`
      );
      setDrawerOpen(false);
      void loadReturns();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to record sales return.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            to="/pos"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#7D2435] hover:underline mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to POS Billing
          </Link>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Sales Returns
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Process customer returns against invoices. Sellable returns restore inventory; damaged items are logged separately.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="secondary" size="sm" onClick={() => void loadReturns()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openDrawer}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Record Return
          </Button>
        </div>
      </div>

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      <Card className="grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          { label: 'Total Returns', value: summary ? String(summary.totalReturns) : '—', sub: 'Logged entries' },
          { label: 'Sellable Restocked', value: summary ? String(summary.sellableRestockedUnits) : '—', sub: 'Units added back to stock' },
          { label: 'Damaged Units', value: summary ? String(summary.damagedUnits) : '—', sub: 'Excluded from sellable stock' },
          { label: 'Refund Value', value: summary ? formatINR(summary.totalRefundValue) : '—', sub: 'All return methods' },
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

      {loading && !error && <ListSkeleton label="Loading sales returns" rows={5} />}

      {error && (
        <ErrorState title="Unable to load sales returns" description={error} onRetry={() => void loadReturns()} />
      )}

      {!error && !loading && returnsList.length === 0 && (
        <Card>
          <EmptyState
            title="No sales returns recorded"
            description="Returning a sellable item automatically restores inventory via a tracked stock movement."
            actionLabel="Record Return"
            onAction={openDrawer}
          />
        </Card>
      )}

      {!error && !loading && returnsList.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search return #, invoice #, product, or reason"
                aria-label="Search sales returns"
                className="w-full h-9 pl-8 pr-8 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6E5C60] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value as 'all' | ReturnCondition)}
              aria-label="Filter returns by item condition"
              className="h-9 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            >
              <option value="all">All Conditions</option>
              <option value="sellable">Sellable (Restocked)</option>
              <option value="damaged">Damaged (Not Restocked)</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Return / Invoice</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Product</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Qty</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Condition</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Refund</th>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Reason</th>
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
                        {row.invoiceNumber}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#7D2435]">{row.productName}</div>
                      <div className="font-[var(--font-mono)] text-[11px] text-[#6E5C60]">{row.sku}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{row.quantity}</td>
                    <td className="py-3 px-4">
                      <StatusLabel
                        tone={row.condition === 'sellable' ? 'success' : 'warning'}
                        label={row.condition === 'sellable' ? 'Sellable · Restocked' : 'Damaged · Held'}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-[var(--font-mono)] font-medium tabular-nums text-[#7D2435]">
                        {formatINR(row.refundAmount, true)}
                      </div>
                      <div className="text-[11px] text-[#6E5C60] uppercase">{row.refundMethod.replace('_', ' ')}</div>
                    </td>
                    <td className="py-3 px-4 sm:px-5 text-[#6E5C60]">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <DrawerShell
        open={drawerOpen}
        title="Record Sales Return"
        subtitle="Only sellable items restore available inventory. Damaged returns are logged without raising stock."
        onClose={() => !submitting && setDrawerOpen(false)}
        footer={
          <>
            <Button variant="secondary" size="sm" disabled={submitting} onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="sales-return-form" variant="primary" size="sm" loading={submitting}>
              Submit Return
            </Button>
          </>
        }
      >
        <form id="sales-return-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#A62E37]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="ret-invoice" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Original invoice number <span className="text-[#A62E37]">*</span>
            </label>
            <div className="flex gap-2">
              <input
                id="ret-invoice"
                type="text"
                value={invoiceQuery}
                onChange={(e) => {
                  setInvoiceQuery(e.target.value);
                  if (lookupError) setLookupError(null);
                }}
                placeholder="Enter invoice number"
                aria-invalid={Boolean(lookupError)}
                aria-describedby={lookupError ? 'ret-invoice-error' : undefined}
                className="flex-1 h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
              />
              <Button
                type="button"
                variant="secondary"
                size="md"
                loading={lookupLoading}
                disabled={lookupLoading}
                onClick={() => void handleInvoiceLookup()}
              >
                Find
              </Button>
            </div>
            {lookupError && (
              <p id="ret-invoice-error" role="alert" className="mt-1 text-[12px] text-[#A62E37]">
                {lookupError}
              </p>
            )}
          </div>

          {matchedSale && (
            <div>
              <label htmlFor="ret-item" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Returned item
              </label>
              <select
                id="ret-item"
                value={selectedProductId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedProductId(id);
                  const found = matchedSale.items.find((i) => i.productId === id);
                  if (found) setRefundAmount(String(found.unitPrice * Math.max(1, Number(quantity) || 1)));
                }}
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              >
                {matchedSale.items.map((item) => (
                  <option key={item.productId} value={item.productId}>
                    {item.productName} (Sold: {item.soldQty}, Returned: {item.returnedQty})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ret-qty" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Quantity <span className="text-[#A62E37]">*</span>
              </label>
              <input
                id="ret-qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="ret-amount" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Refund amount (₹)
              </label>
              <input
                id="ret-amount"
                type="number"
                min="0"
                step="0.01"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
          </div>

          <div>
            <div className="text-[13px] font-medium text-[#7D2435] mb-1.5">Item condition</div>
            <div className="grid grid-cols-2 gap-2.5">
              {([
                { value: 'sellable', label: 'Sellable', hint: 'Restores stock (+qty)' },
                { value: 'damaged', label: 'Damaged / Defective', hint: 'Does not restore stock' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCondition(opt.value)}
                  aria-pressed={condition === opt.value}
                  className={`p-3 rounded-[6px] border text-left cursor-pointer transition-colors ${
                    condition === opt.value
                      ? 'border-[#7D2435] bg-[#F7EFE1]/70'
                      : 'border-[#E8DDD0] bg-white hover:bg-[#FBF7F1]'
                  }`}
                >
                  <div className="text-[13px] font-medium text-[#7D2435]">{opt.label}</div>
                  <div className="text-[11px] text-[#6E5C60] mt-0.5">{opt.hint}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="ret-method" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Refund method
            </label>
            <select
              id="ret-method"
              value={refundMethod}
              onChange={(e) => setRefundMethod(e.target.value as RefundMethod)}
              className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            >
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="store_credit">Store Credit</option>
            </select>
          </div>

          <div>
            <label htmlFor="ret-reason" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Audit reason <span className="text-[#A62E37]">*</span>
            </label>
            <textarea
              id="ret-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why the item was returned"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>
        </form>
      </DrawerShell>
    </div>
  );
}
