import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileDown,
  Minus,
  Plus,
  RotateCcw,
  ScanBarcode,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarcodeScannerModal } from '../components/pos/BarcodeScannerModal';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/StateFeedback';
import { isBackendConfigured } from '../services/api';
import { fetchCustomers } from '../services/customerService';
import {
  fetchInvoicePdfBlob,
  fetchPosCatalog,
  lookupProductByBarcode,
  submitSale,
} from '../services/posService';
import { isApiError } from '../types/api';
import type { Customer } from '../types/customer';
import type {
  CartItem,
  PaymentMethod,
  PosCatalogProduct,
  SaleConfirmation,
} from '../types/pos';
import { formatINR } from '../utils/formatters';

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `bill-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function PosBillingPage() {

  const [barcodeInput, setBarcodeInput] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalog, setCatalog] = useState<PosCatalogProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isGuest, setIsGuest] = useState(true);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [billDiscount, setBillDiscount] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [billNotes, setBillNotes] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState<string>(createIdempotencyKey);

  const [lookupError, setLookupError] = useState<string | null>(null);
  const [billError, setBillError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<SaleConfirmation | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const loadPosDependencies = useCallback(async () => {
    if (!isBackendConfigured) {
      setCatalog([]);
      setCustomers([]);
      return;
    }
    setCatalogLoading(true);
    try {
      const [productsRes, customersRes] = await Promise.all([
        fetchPosCatalog(),
        fetchCustomers(),
      ]);
      setCatalog(productsRes);
      setCustomers(customersRes.items);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to load catalog or customers.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosDependencies();
  }, [loadPosDependencies]);

  const addProductToCart = useCallback((product: PosCatalogProduct) => {
    setLookupError(null);
    setBillError(null);
    setConfirmation(null);

    if (product.stockQty <= 0) {
      setLookupError(`Out of stock: "${product.name}" has 0 units available.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity + 1 > product.stockQty) {
          setLookupError(
            `Insufficient stock for "${product.name}". Only ${product.stockQty} unit(s) available.`
          );
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: 1,
          unitPrice: product.sellingPrice,
          discountAmount: 0,
        },
      ];
    });
  }, []);

  const handleBarcodeLookup = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      setLookupError(null);
      if (!code) {
        setLookupError('Enter or scan a barcode value first.');
        return;
      }

      if (!isBackendConfigured) {
        setLookupError(
          `Unable to look up barcode "${code}" right now. Please try again.`
        );
        return;
      }

      try {
        const product = await lookupProductByBarcode(code);
        addProductToCart(product);
        setBarcodeInput('');
      } catch (err) {
        if (isApiError(err) && err.status === 404) {
          setLookupError(`Invalid barcode: no product matched "${code}".`);
        } else {
          setLookupError(err instanceof Error ? err.message : 'Barcode lookup failed.');
        }
      }
    },
    [addProductToCart]
  );

  const handleBarcodeFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void handleBarcodeLookup(barcodeInput);
  };

  const updateCartQty = (productId: string, nextQty: number) => {
    setBillError(null);
    setCart((prev) =>
      prev.flatMap((item) => {
        if (item.product.id !== productId) return [item];
        if (nextQty <= 0) return [];
        if (nextQty > item.product.stockQty) {
          setLookupError(
            `Only ${item.product.stockQty} unit(s) of "${item.product.name}" available in stock.`
          );
          return [item];
        }
        return [{ ...item, quantity: nextQty }];
      })
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
    );
  }, [catalog, catalogSearch]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.unitPrice - item.discountAmount, 0),
    [cart]
  );
  const parsedDiscount = Math.max(0, Number(billDiscount) || 0);
  const parsedTaxRate = Math.max(0, Number(taxRate) || 0);
  const taxableBase = Math.max(0, subtotal - parsedDiscount);
  const taxTotal = (taxableBase * parsedTaxRate) / 100;
  const grandTotal = taxableBase + taxTotal;

  const handleConfirmBill = async () => {
    setBillError(null);
    if (cart.length === 0) {
      setBillError('Add at least one product to the cart before confirming payment.');
      return;
    }
    if (!isGuest && !selectedCustomerId) {
      setBillError('Select a customer profile or switch to Guest Billing.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitSale({
        idempotencyKey,
        customerId: isGuest ? null : selectedCustomerId,
        isGuest,
        paymentMethod,
        billDiscountAmount: parsedDiscount,
        taxRatePercent: parsedTaxRate,
        notes: billNotes.trim() || undefined,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountAmount: item.discountAmount,
        })),
      });
      setConfirmation(result);
      setCart([]);
      setBillDiscount('');
      setBillNotes('');
      setIdempotencyKey(createIdempotencyKey());
      void loadPosDependencies();
    } catch (err) {
      setBillError(
        err instanceof Error ? err.message : 'Unable to complete the bill. Retry safely using the same bill key.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!confirmation || downloadingPdf) return;
    setDownloadingPdf(true);
    setBillError(null);
    try {
      const blob = await fetchInvoicePdfBlob(confirmation.saleId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${confirmation.invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setBillError(err instanceof Error ? err.message : 'Unable to download PDF invoice.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const resetForNextBill = () => {
    setConfirmation(null);
    setCart([]);
    setBillError(null);
    setLookupError(null);
    setBillDiscount('');
    setBillNotes('');
    setIdempotencyKey(createIdempotencyKey());
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#161920] tracking-[-0.02em]">
            POS Billing
          </h1>
          <p className="text-[13px] text-[#5C6470] mt-1">
            Scan barcodes, build the cart, bill Guests or saved customers, and generate PDF invoices.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            to="/sales-returns"
            className="inline-flex items-center gap-1.5 h-9 sm:h-8 px-3 rounded-[6px] border border-[#CBCFD8] bg-white text-[13px] font-medium text-[#161920] hover:bg-[#F8F9FB] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#5C6470]" aria-hidden="true" />
            Sales Returns
          </Link>
        </div>
      </div>

      {/* Confirmation view after successful sale */}
      {confirmation && (
        <Card className="p-5 border-[#BBF7D0] bg-[#F0FDF4]/60">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-[15px] font-semibold text-[#166534]">
                  Bill confirmed — {confirmation.invoiceNumber}
                </h2>
                <p className="text-[13px] text-[#166534]/90 mt-0.5">
                  Customer: {confirmation.isGuest ? 'Guest' : confirmation.customerName} &middot; Payment:{' '}
                  {confirmation.paymentMethod.toUpperCase()} &middot; Total:{' '}
                  <strong className="font-[var(--font-mono)] tabular-nums">
                    {formatINR(confirmation.grandTotal, true)}
                  </strong>
                </p>
                {confirmation.duplicateProtected && (
                  <p className="text-[12px] text-[#166534] mt-1">
                    Duplicate submission detected — original invoice returned without deducting stock again.
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" loading={downloadingPdf} onClick={() => void handleDownloadPdf()}>
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                PDF Invoice
              </Button>
              <Button variant="primary" size="sm" onClick={resetForNextBill}>
                New Bill
              </Button>
            </div>
          </div>

          {confirmation.updatedStock.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#BBF7D0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {confirmation.updatedStock.map((row) => (
                <div
                  key={row.productId}
                  className="bg-white border border-[#BBF7D0] rounded-[6px] px-3 py-2 text-[12px] flex items-center justify-between gap-2"
                >
                  <span className="text-[#161920] font-medium truncate">{row.productName}</span>
                  <span className="font-[var(--font-mono)] text-[#166534] tabular-nums shrink-0">
                    {row.previousStock} → {row.remainingStock}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Split POS workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Scanner, Search & Cart */}
        <div className="xl:col-span-8 space-y-5">
          {/* Barcode Input & Camera Scanner */}
          <Card className="p-4 sm:p-5 space-y-3">
            <form onSubmit={handleBarcodeFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <ScanBarcode
                  className="w-4 h-4 text-[#5C6470] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => {
                    setBarcodeInput(e.target.value);
                    if (lookupError) setLookupError(null);
                  }}
                  placeholder="Scan or enter barcode, then press Enter"
                  aria-label="Product barcode"
                  className="w-full h-10 pl-9 pr-3 text-[13px] font-[var(--font-mono)] text-[#161920] placeholder:text-[#94A3B8] placeholder:font-[var(--font-sans)] bg-white border border-[#E2E4E9] rounded-[6px] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Add by Barcode
              </Button>
              <Button type="button" variant="secondary" size="md" onClick={() => setScannerOpen(true)}>
                <Camera className="w-4 h-4" aria-hidden="true" />
                Scan Camera
              </Button>
            </form>

            {lookupError && (
              <div
                role="alert"
                className="bg-[#FEF3F2] border border-[#FECACA] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#B42318]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{lookupError}</span>
              </div>
            )}
          </Card>

          {/* Active Cart */}
          <Card className="overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#E2E4E9] flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[#161920]">Current Cart</h2>
              <span className="font-[var(--font-mono)] text-[11px] text-[#5C6470] tabular-nums">
                {cart.reduce((sum, i) => sum + i.quantity, 0)} unit(s)
              </span>
            </div>

            {cart.length === 0 ? (
              <EmptyState
                title="Cart is empty"
                description="Scan a barcode, enter a code above, or add a product from the catalog lookup below."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={TABLE_HEAD_ROW_CLASS}>
                      <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Item</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Unit Price</th>
                      <th className="py-2.5 px-3 text-center whitespace-nowrap">Qty</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Line Total</th>
                      <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF2] text-[13px]">
                    {cart.map((item) => (
                      <tr key={item.product.id} className="hover:bg-[#F8F9FB] transition-colors">
                        <td className="py-3 px-4 sm:px-5">
                          <div className="font-medium text-[#161920]">{item.product.name}</div>
                          <div className="text-[11px] text-[#5C6470] font-[var(--font-mono)] mt-0.5">
                            {item.product.sku} &middot; Stock: {item.product.stockQty}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-[var(--font-mono)] tabular-nums whitespace-nowrap">
                          {formatINR(item.unitPrice, true)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex items-center border border-[#E2E4E9] rounded-[6px] bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                              className="w-8 h-8 flex items-center justify-center text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer transition-colors"
                              aria-label={`Decrease quantity for ${item.product.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-[30px] text-center font-[var(--font-mono)] text-[12px] font-medium tabular-nums text-[#161920]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                              className="w-8 h-8 flex items-center justify-center text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer transition-colors"
                              aria-label={`Increase quantity for ${item.product.name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-[var(--font-mono)] font-medium tabular-nums text-[#161920] whitespace-nowrap">
                          {formatINR(item.quantity * item.unitPrice - item.discountAmount, true)}
                        </td>
                        <td className="py-3 px-4 sm:px-5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.product.id)}
                            aria-label={`Remove ${item.product.name}`}
                            className="text-[#B42318] hover:bg-[#FEF3F2]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Product Search / Quick Add Catalog */}
          <Card className="overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E2E4E9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-[14px] font-semibold text-[#161920]">Product Lookup</h2>
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="w-3.5 h-3.5 text-[#5C6470] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search product name, SKU, or barcode"
                  aria-label="Search POS product catalog"
                  className="w-full h-9 pl-8 pr-3 text-[13px] bg-white border border-[#E2E4E9] rounded-[6px] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
                />
              </div>
            </div>

            {catalogLoading ? (
              <p className="p-5 text-[13px] text-[#5C6470]">Loading catalog…</p>
            ) : catalog.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#5C6470]">
                No active products found in the catalog yet.
              </div>
            ) : (
              <div className="divide-y divide-[#ECEEF2] max-h-[280px] overflow-y-auto">
                {filteredCatalog.map((product) => (
                  <div
                    key={product.id}
                    className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F8F9FB]"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#161920] truncate">
                        {product.name}
                      </div>
                      <div className="text-[11px] text-[#5C6470] font-[var(--font-mono)]">
                        {product.sku} &middot; {product.barcode} &middot;{' '}
                        <span className={product.stockQty <= 0 ? 'text-[#B42318]' : ''}>
                          Stock: {product.stockQty}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-[var(--font-mono)] text-[13px] font-medium text-[#161920] tabular-nums">
                        {formatINR(product.sellingPrice)}
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={product.stockQty <= 0}
                        onClick={() => addProductToCart(product)}
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Checkout Summary */}
        <Card className="xl:col-span-4 p-4 sm:p-5 space-y-5 xl:sticky xl:top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#161920]">Bill Summary</h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#166534]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Duplicate-safe
            </span>
          </div>

          {/* Guest vs Customer toggle */}
          <div className="space-y-2.5">
            <div className="text-[12px] font-medium text-[#5C6470]">Customer</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsGuest(true);
                  setSelectedCustomerId('');
                }}
                aria-pressed={isGuest}
                className={`h-9 rounded-[6px] border text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  isGuest
                    ? 'bg-[#161920] text-white border-[#161920]'
                    : 'bg-white text-[#343942] border-[#E2E4E9] hover:bg-[#F8F9FB]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Guest
              </button>
              <button
                type="button"
                onClick={() => setIsGuest(false)}
                aria-pressed={!isGuest}
                className={`h-9 rounded-[6px] border text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  !isGuest
                    ? 'bg-[#161920] text-white border-[#161920]'
                    : 'bg-white text-[#343942] border-[#E2E4E9] hover:bg-[#F8F9FB]'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                Saved Profile
              </button>
            </div>

            {!isGuest && (
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                aria-label="Select customer"
                className="w-full h-9 px-3 text-[13px] bg-white border border-[#E2E4E9] rounded-[6px] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Payment method */}
          <div className="space-y-2">
            <div className="text-[12px] font-medium text-[#5C6470]">Payment Method</div>
            <div className="grid grid-cols-3 gap-2">
              {(['cash', 'upi', 'card'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  aria-pressed={paymentMethod === method}
                  className={`h-10 rounded-[6px] border text-[12px] font-semibold uppercase cursor-pointer transition-colors ${
                    paymentMethod === method
                      ? 'bg-[#254E8A] text-white border-[#254E8A] shadow-[0_1px_2px_rgba(37,78,138,0.2)]'
                      : 'bg-white text-[#343942] border-[#E2E4E9] hover:bg-[#F8F9FB]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Discount & Tax */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bill-discount" className="block text-[12px] font-medium text-[#5C6470] mb-1">
                Discount (₹)
              </label>
              <input
                id="bill-discount"
                type="number"
                min="0"
                step="0.01"
                value={billDiscount}
                onChange={(e) => setBillDiscount(e.target.value)}
                placeholder="0"
                className="w-full h-9 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E2E4E9] rounded-[6px] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
              />
            </div>
            <div>
              <label htmlFor="bill-tax" className="block text-[12px] font-medium text-[#5C6470] mb-1">
                GST / Tax (%)
              </label>
              <input
                id="bill-tax"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                placeholder="0"
                className="w-full h-9 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E2E4E9] rounded-[6px] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bill-notes" className="block text-[12px] font-medium text-[#5C6470] mb-1">
              Bill Note <span className="text-[#7E8794] font-normal">(optional)</span>
            </label>
            <input
              id="bill-notes"
              type="text"
              value={billNotes}
              onChange={(e) => setBillNotes(e.target.value)}
              placeholder="Optional reference note"
              className="w-full h-9 px-3 text-[13px] bg-white border border-[#E2E4E9] rounded-[6px] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
            />
          </div>

          {/* Totals */}
          <div className="border-t border-[#E2E4E9] pt-4 space-y-2 text-[13px]">
            <div className="flex justify-between text-[#5C6470]">
              <span>Subtotal</span>
              <span className="font-[var(--font-mono)] tabular-nums text-[#161920]">
                {formatINR(subtotal, true)}
              </span>
            </div>
            <div className="flex justify-between text-[#5C6470]">
              <span>Discount</span>
              <span className="font-[var(--font-mono)] tabular-nums text-[#161920]">
                −{formatINR(parsedDiscount, true)}
              </span>
            </div>
            <div className="flex justify-between text-[#5C6470]">
              <span>Tax ({parsedTaxRate}%)</span>
              <span className="font-[var(--font-mono)] tabular-nums text-[#161920]">
                {formatINR(taxTotal, true)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#E2E4E9] bg-[#F8F9FB] -mx-4 sm:-mx-5 px-4 sm:px-5 py-3 text-[16px] font-semibold text-[#161920]">
              <span>Grand Total</span>
              <span className="font-[var(--font-mono)] text-[20px] tabular-nums">
                {formatINR(grandTotal, true)}
              </span>
            </div>
          </div>

          {billError && (
            <div
              role="alert"
              className="bg-[#FEF3F2] border border-[#FECACA] rounded-[6px] px-3 py-2.5 flex items-start gap-2 text-[12px] text-[#B42318]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{billError}</span>
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            loading={submitting}
            onClick={() => void handleConfirmBill()}
            className="w-full"
          >
            Confirm Payment &amp; Generate Bill
          </Button>

          <p className="text-[11px] text-[#7E8794] leading-relaxed">
            Duplicate bill protection is active for this invoice so retrying never deducts stock twice.
          </p>
        </Card>
      </div>

      <BarcodeScannerModal
        open={scannerOpen}
        onDetected={(code) => {
          setScannerOpen(false);
          setBarcodeInput(code);
          void handleBarcodeLookup(code);
        }}
        onClose={() => setScannerOpen(false)}
      />
    </div>
  );
}
