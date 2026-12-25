import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  Banknote,
  Camera,
  ChevronDown,
  ChevronUp,
  CreditCard,
  RotateCcw,
  ScanBarcode,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PosCartTable } from '../components/pos/PosCartTable';
import { PosCatalog } from '../components/pos/PosCatalog';
import { PosConfirmation } from '../components/pos/PosConfirmation';
import { AnimatedNumber } from '../components/motion/AnimatedNumber';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SegmentedControl, type SegmentedOption } from '../components/ui/SegmentedControl';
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
import { computePosTotals } from '../utils/posTotals';

// The barcode decoder is heavy and only needed once the camera scanner opens.
const BarcodeScannerModal = lazy(() =>
  import('../components/pos/BarcodeScannerModal').then((module) => ({
    default: module.BarcodeScannerModal,
  }))
);

const PAYMENT_OPTIONS: ReadonlyArray<SegmentedOption<PaymentMethod>> = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'upi', label: 'UPI', icon: Smartphone },
  { value: 'card', label: 'Card', icon: CreditCard },
];

type CustomerMode = 'guest' | 'saved';

const CUSTOMER_OPTIONS: ReadonlyArray<SegmentedOption<CustomerMode>> = [
  { value: 'guest', label: 'Guest', icon: UserCheck },
  { value: 'saved', label: 'Saved Profile', icon: Users },
];

const KBD_CLASS =
  'px-1.5 py-0.5 rounded-[4px] border border-line bg-surface-muted font-[var(--font-mono)] text-[10.5px] text-ink-soft';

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
  const [lookingUp, setLookingUp] = useState(false);
  const [billError, setBillError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<SaleConfirmation | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Mobile bill-summary dock disclosure state (always expanded on xl+ via CSS).
  const [summaryOpen, setSummaryOpen] = useState(false);
  const scanInputRef = useRef<HTMLInputElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const lookupInFlightRef = useRef(false);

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

  // Keyboard-first counter flow: focus the scan field on desktop, F9 jumps to payment.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(min-width: 1280px)').matches) {
      scanInputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (scannerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F9') {
        event.preventDefault();
        paymentRef.current?.focus({ preventScroll: true });
      } else if (event.key === 'Escape' && summaryOpen) {
        setSummaryOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scannerOpen, summaryOpen]);

  const addProductToCart = useCallback((product: PosCatalogProduct) => {
    setLookupError(null);
    setBillError(null);
    setConfirmation(null);

    if (product.stockQty <= 0) {
      setLookupError(
        `"${product.name}" is currently unavailable. Please check the available stock.`
      );
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity + 1 > product.stockQty) {
          setLookupError(
            `Only ${product.stockQty} unit(s) of "${product.name}" are available in stock.`
          );
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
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
      if (lookupInFlightRef.current) return;
      const code = rawCode.trim();
      setLookupError(null);
      if (!code) {
        setLookupError('Enter or scan a barcode first.');
        return;
      }

      if (!isBackendConfigured) {
        setLookupError('Barcode lookup is currently unavailable. Please try again later.');
        return;
      }

      lookupInFlightRef.current = true;
      setLookingUp(true);
      try {
        const product = await lookupProductByBarcode(code);
        addProductToCart(product);
        setBarcodeInput('');
      } catch (err) {
        if (isApiError(err) && err.status === 404) {
          setLookupError("We couldn't find this product. Please check the barcode and try again.");
        } else {
          setLookupError(
            err instanceof Error
              ? err.message
              : "We couldn't look up that barcode. Please try again."
          );
        }
      } finally {
        lookupInFlightRef.current = false;
        setLookingUp(false);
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

  const {
    subtotal,
    discount: parsedDiscount,
    taxRate: parsedTaxRate,
    taxTotal,
    grandTotal,
  } = useMemo(() => computePosTotals(cart, billDiscount, taxRate), [cart, billDiscount, taxRate]);

  const handleConfirmBill = async () => {
    if (submitting) return;
    setBillError(null);
    if (cart.length === 0) {
      setBillError('Add at least one product to the cart before confirming payment.');
      return;
    }
    if (!isGuest && !selectedCustomerId) {
      setBillError('Select a customer profile or switch to Guest Billing.');
      return;
    }
    if (billDiscount.trim() !== '' && (!Number.isFinite(Number(billDiscount)) || Number(billDiscount) < 0)) {
      setBillError('Enter a valid discount amount (0 or more).');
      return;
    }
    if (parsedDiscount > subtotal) {
      setBillError(`Discount cannot be more than the bill subtotal (${formatINR(subtotal, true)}).`);
      return;
    }
    if (taxRate.trim() !== '' && (!Number.isFinite(Number(taxRate)) || Number(taxRate) < 0 || Number(taxRate) > 100)) {
      setBillError('Tax rate must be a number between 0 and 100.');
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
      setSummaryOpen(false);
      window.scrollTo({ top: 0 });
      void loadPosDependencies();
    } catch (err) {
      setBillError(
        err instanceof Error
          ? err.message
          : 'Unable to complete the bill. Retry safely using the same bill key.'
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
    <div className="space-y-5 pb-24 xl:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-[24px] leading-[1.2] font-semibold text-ink tracking-[-0.025em]">
            POS Billing
          </h1>
          <p className="text-[13px] text-ink-muted mt-1">
            Scan barcodes, build the cart, bill Guests or saved customers, and generate PDF
            invoices.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            to="/sales-returns"
            className="inline-flex items-center gap-1.5 h-9 sm:h-8 px-3 rounded-control border border-line-strong bg-surface text-[13px] font-medium text-ink hover:bg-surface-muted whitespace-nowrap transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            Sales Returns
          </Link>
        </div>
      </div>

      {/* Confirmation view after successful sale */}
      {confirmation && (
        <PosConfirmation
          confirmation={confirmation}
          downloadingPdf={downloadingPdf}
          onDownloadPdf={() => void handleDownloadPdf()}
          onNewBill={resetForNextBill}
        />
      )}

      {/* Split POS workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Scanner, Cart & Catalog */}
        <div className="xl:col-span-8 space-y-4">
          {/* Barcode Input & Camera Scanner */}
          <Card className="p-4 sm:p-5 space-y-3">
            <form onSubmit={handleBarcodeFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <ScanBarcode
                  className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={scanInputRef}
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => {
                    setBarcodeInput(e.target.value);
                    if (lookupError) setLookupError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setBarcodeInput('');
                      setLookupError(null);
                    }
                  }}
                  placeholder="Scan or enter barcode, then press Enter"
                  aria-label="Product barcode"
                  className="w-full h-10 pl-9 pr-3 text-[13px] font-[var(--font-mono)] text-ink placeholder:text-ink-faint placeholder:font-[var(--font-sans)] bg-surface border border-line rounded-control hover:border-line-strong focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
                />
              </div>
              <Button type="submit" variant="primary" size="md" loading={lookingUp} disabled={lookingUp}>
                Add by Barcode
              </Button>
              <Button type="button" variant="secondary" size="md" onClick={() => setScannerOpen(true)}>
                <Camera className="w-4 h-4" aria-hidden="true" />
                Scan Camera
              </Button>
            </form>

            <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <kbd className={KBD_CLASS}>Enter</kbd>
                adds by barcode
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className={KBD_CLASS}>Esc</kbd>
                clears scan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className={KBD_CLASS}>F9</kbd>
                jumps to payment
              </span>
            </div>

            {lookupError && (
              <div
                role="alert"
                className="bg-danger-soft border border-danger-border rounded-[8px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-danger"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{lookupError}</span>
              </div>
            )}
          </Card>

          <PosCartTable cart={cart} onUpdateQty={updateCartQty} onRemove={removeFromCart} />

          <PosCatalog
            catalog={catalog}
            loading={catalogLoading}
            search={catalogSearch}
            onSearchChange={setCatalogSearch}
            onAdd={addProductToCart}
          />
        </div>

        {/* Right (desktop): sticky Bill Summary. Mobile: floating bottom dock that expands. */}
        {summaryOpen && (
          <div
            className="fixed inset-0 z-30 bg-ink/40 xl:hidden"
            onClick={() => setSummaryOpen(false)}
            aria-hidden="true"
          />
        )}
        <div className="fixed inset-x-3 bottom-3 z-40 xl:sticky xl:inset-x-auto xl:bottom-auto xl:top-20 xl:z-auto xl:col-span-4 xl:self-start">
          <Card className="max-h-[min(86vh,680px)] overflow-y-auto shadow-panel xl:max-h-none xl:overflow-visible xl:shadow-card">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-3.5 pb-3.5 xl:pt-5 xl:px-5">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-[15px] font-semibold text-ink">Bill Summary</h2>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-positive whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Duplicate-safe
                </span>
              </div>
              <div className="flex items-center gap-2.5 xl:hidden">
                <span className="font-[var(--font-mono)] text-[14px] font-semibold text-ink tabular-nums">
                  <AnimatedNumber value={grandTotal} format={(value) => formatINR(value, true)} />
                </span>
                <button
                  type="button"
                  onClick={() => setSummaryOpen((prev) => !prev)}
                  aria-expanded={summaryOpen}
                  aria-controls="pos-bill-summary-body"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-control border border-line bg-surface text-[12px] font-medium text-ink-soft hover:bg-surface-muted cursor-pointer transition-colors"
                >
                  {summaryOpen ? 'Close' : 'View bill'}
                  {summaryOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div
              id="pos-bill-summary-body"
              className={`${summaryOpen ? 'block' : 'hidden'} xl:block px-4 sm:px-5 pb-5 space-y-5`}
            >
              <div className="sm:hidden">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-positive">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Duplicate-safe billing
                </span>
              </div>

              {/* Guest vs Customer toggle */}
              <div className="space-y-2.5">
                <div className="text-[12px] font-medium text-ink-muted">Customer</div>
                <SegmentedControl
                  options={CUSTOMER_OPTIONS}
                  value={isGuest ? 'guest' : 'saved'}
                  onChange={(mode) => {
                    if (mode === 'guest') {
                      setIsGuest(true);
                      setSelectedCustomerId('');
                    } else {
                      setIsGuest(false);
                    }
                  }}
                  ariaLabel="Customer type"
                  size="md"
                  className="w-full"
                />

                {!isGuest && (
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    aria-label="Select customer"
                    className="w-full h-9 px-3 text-[13px] bg-surface border border-line rounded-control focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
                  >
                    <option value="">Select customer&hellip;</option>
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
                <div className="text-[12px] font-medium text-ink-muted">Payment Method</div>
                <div
                  ref={paymentRef}
                  tabIndex={-1}
                  aria-label="Payment method"
                  className="rounded-control outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2"
                >
                  <SegmentedControl
                    options={PAYMENT_OPTIONS}
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    ariaLabel="Choose payment method"
                    size="md"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Discount & Tax */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="bill-discount"
                    className="block text-[12px] font-medium text-ink-muted mb-1"
                  >
                    Discount (&#8377;)
                  </label>
                  <input
                    id="bill-discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={billDiscount}
                    onChange={(e) => setBillDiscount(e.target.value)}
                    placeholder="0"
                    className="w-full h-9 px-3 text-[13px] font-[var(--font-mono)] bg-surface border border-line rounded-control focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bill-tax"
                    className="block text-[12px] font-medium text-ink-muted mb-1"
                  >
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
                    className="w-full h-9 px-3 text-[13px] font-[var(--font-mono)] bg-surface border border-line rounded-control focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="bill-notes"
                  className="block text-[12px] font-medium text-ink-muted mb-1"
                >
                  Bill Note <span className="text-ink-faint font-normal">(optional)</span>
                </label>
                <input
                  id="bill-notes"
                  type="text"
                  value={billNotes}
                  onChange={(e) => setBillNotes(e.target.value)}
                  placeholder="Optional reference note"
                  className="w-full h-9 px-3 text-[13px] bg-surface border border-line rounded-control focus:border-burgundy focus:outline-none focus:ring-[3px] focus:ring-burgundy/15 transition-colors"
                />
              </div>

              {/* Totals */}
              <div className="border-t border-line pt-4 space-y-2 text-[13px]">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span className="font-[var(--font-mono)] tabular-nums text-ink">
                    {formatINR(subtotal, true)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Discount</span>
                  <span className="font-[var(--font-mono)] tabular-nums text-ink">
                    &minus;{formatINR(parsedDiscount, true)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Tax ({parsedTaxRate}%)</span>
                  <span className="font-[var(--font-mono)] tabular-nums text-ink">
                    {formatINR(taxTotal, true)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-line bg-surface-muted -mx-4 sm:-mx-5 px-4 sm:px-5 py-3 text-[16px] font-semibold text-ink">
                  <span>Grand Total</span>
                  <span className="font-[var(--font-mono)] text-[20px] tabular-nums">
                    <AnimatedNumber
                      value={grandTotal}
                      format={(value) => formatINR(value, true)}
                    />
                  </span>
                </div>
              </div>

              {billError && (
                <div
                  role="alert"
                  className="bg-danger-soft border border-danger-border rounded-[8px] px-3 py-2.5 flex items-start gap-2 text-[12px] text-danger"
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

              <p className="text-[11px] text-ink-muted leading-relaxed">
                Duplicate bill protection is active for this invoice so retrying never deducts
                stock twice.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {scannerOpen && (
        <Suspense fallback={null}>
          <BarcodeScannerModal
            open={scannerOpen}
            onDetected={(code) => {
              setScannerOpen(false);
              setBarcodeInput(code);
              void handleBarcodeLookup(code);
            }}
            onClose={() => setScannerOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
