import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, AlertTriangle, Lock, X } from 'lucide-react';
import { isApiError } from '../../types/api';
import type {
  Category,
  CreateProductPayload,
  Product,
  UpdateProductPayload,
} from '../../types/product';
import { formatINR } from '../../utils/formatters';
import { Button } from '../ui/Button';

interface ProductFormDrawerProps {
  open: boolean;
  editingProduct: Product | null;
  existingProducts: Product[];
  categories: Category[];
  submitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateProductPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateProductPayload) => Promise<void>;
}

interface FormErrors {
  name?: string;
  sku?: string;
  barcode?: string;
  category?: string;
  costPrice?: string;
  sellingPrice?: string;
  openingStockQty?: string;
  minThreshold?: string;
}

export function ProductFormDrawer({
  open,
  editingProduct,
  existingProducts,
  categories,
  submitting,
  onClose,
  onCreate,
  onUpdate,
}: ProductFormDrawerProps) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [categorySelection, setCategorySelection] = useState('__new__');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [openingStockQty, setOpeningStockQty] = useState('');
  const [minThreshold, setMinThreshold] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setBarcode(editingProduct.barcode);
      const matched = categories.find((c) => c.id === editingProduct.categoryId);
      if (matched) {
        setCategorySelection(matched.id);
        setNewCategoryName('');
      } else {
        setCategorySelection('__new__');
        setNewCategoryName(editingProduct.category);
      }
      setCostPrice(String(editingProduct.costPrice));
      setSellingPrice(String(editingProduct.sellingPrice));
      setOpeningStockQty('');
      setMinThreshold(String(editingProduct.minThreshold));
      setDescription(editingProduct.description ?? '');
    } else {
      setName('');
      setSku('');
      setBarcode('');
      setCategorySelection(categories.length > 0 ? categories[0].id : '__new__');
      setNewCategoryName('');
      setCostPrice('');
      setSellingPrice('');
      setOpeningStockQty('');
      setMinThreshold('');
      setDescription('');
    }
    setErrors({});
    setSubmitError(null);
  }, [open, editingProduct, categories]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const parsedCost = Number(costPrice);
  const parsedSell = Number(sellingPrice);
  const hasValidPrices =
    costPrice !== '' && sellingPrice !== '' && Number.isFinite(parsedCost) && Number.isFinite(parsedSell);
  const unitProfit = hasValidPrices ? parsedSell - parsedCost : 0;
  const marginPct = hasValidPrices && parsedSell > 0 ? (unitProfit / parsedSell) * 100 : 0;
  const belowCost = hasValidPrices && parsedSell < parsedCost;

  const validateBase = () => {
    const next: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedSku = sku.trim().toUpperCase();
    const trimmedBarcode = barcode.trim();
    const isNewCategory = categorySelection === '__new__';
    const trimmedCatName = newCategoryName.trim();

    if (trimmedName.length < 2) next.name = 'Enter a product name (at least 2 characters).';

    if (!trimmedSku) {
      next.sku = 'Enter a unique SKU code.';
    } else if (
      existingProducts.some(
        (item) => item.sku.toUpperCase() === trimmedSku && item.id !== editingProduct?.id
      )
    ) {
      next.sku = 'This SKU already exists in the catalog.';
    }

    if (!trimmedBarcode) {
      next.barcode = 'Enter the product barcode.';
    } else if (!/^[A-Za-z0-9-]{4,24}$/.test(trimmedBarcode)) {
      next.barcode = 'Barcode should be 4–24 letters, digits, or hyphens.';
    } else if (
      existingProducts.some(
        (item) => item.barcode === trimmedBarcode && item.id !== editingProduct?.id
      )
    ) {
      next.barcode = 'This barcode is already assigned to another product.';
    }

    if (isNewCategory && !trimmedCatName) {
      next.category = 'Enter a category name.';
    }

    const costNum = Number(costPrice);
    if (costPrice === '' || !Number.isFinite(costNum) || costNum < 0) {
      next.costPrice = 'Enter a valid non-negative cost price.';
    }

    const sellNum = Number(sellingPrice);
    if (sellingPrice === '' || !Number.isFinite(sellNum) || sellNum <= 0) {
      next.sellingPrice = 'Enter a selling price greater than ₹0.';
    }

    const thresholdNum = Number(minThreshold);
    if (minThreshold === '' || !Number.isInteger(thresholdNum) || thresholdNum < 0) {
      next.minThreshold = 'Enter a whole number (0 or higher).';
    }

    if (!editingProduct) {
      const stockNum = Number(openingStockQty);
      if (openingStockQty === '' || !Number.isInteger(stockNum) || stockNum < 0) {
        next.openingStockQty = 'Enter a whole number (0 or higher).';
      }
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return null;

    return {
      name: trimmedName,
      sku: trimmedSku,
      barcode: trimmedBarcode,
      categoryId: isNewCategory ? undefined : categorySelection,
      categoryName: isNewCategory ? trimmedCatName : undefined,
      costPrice: Number(costNum.toFixed(2)),
      sellingPrice: Number(sellNum.toFixed(2)),
      minThreshold: thresholdNum,
      description: description.trim() || undefined,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const base = validateBase();
    if (!base) return;

    try {
      if (editingProduct) {
        await onUpdate(editingProduct.id, base);
      } else {
        await onCreate({
          ...base,
          openingStockQty: Number(openingStockQty),
        });
      }
    } catch (err) {
      if (isApiError(err) && err.fieldErrors) {
        setErrors((prev) => ({
          ...prev,
          name: err.fieldErrors?.name ?? prev.name,
          sku: err.fieldErrors?.sku ?? prev.sku,
          barcode: err.fieldErrors?.barcode ?? prev.barcode,
          costPrice: err.fieldErrors?.costPrice ?? prev.costPrice,
          sellingPrice: err.fieldErrors?.sellingPrice ?? prev.sellingPrice,
          openingStockQty: err.fieldErrors?.openingStockQty ?? prev.openingStockQty,
          minThreshold: err.fieldErrors?.minThreshold ?? prev.minThreshold,
        }));
      }
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save product. Please try again.'
      );
    }
  };

  const fieldBase = (hasError?: string) =>
    `w-full h-10 px-3 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] transition-colors ${
      hasError
        ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/12'
        : 'border-[#E2E4E9] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:ring-[#254E8A]/12'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#161920]/40"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[480px] h-full bg-white border-l border-[#E2E4E9] shadow-[0_12px_32px_rgba(22,25,32,0.14)] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E2E4E9] flex items-start justify-between gap-4">
          <div>
            <h2 id="product-drawer-title" className="text-[17px] font-semibold text-[#161920]">
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </h2>
            <p className="text-[12px] text-[#5C6470] mt-0.5">
              {editingProduct
                ? `Updating ${editingProduct.sku} · prices in ₹ (INR)`
                : 'Enter product details, barcode, pricing, and reorder threshold.'}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="p-1.5 rounded-[6px] text-[#5C6470] hover:bg-[#F4F5F7] hover:text-[#161920] cursor-pointer disabled:opacity-40"
            aria-label="Close form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="product-form" onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {submitError && (
            <div
              role="alert"
              className="bg-[#FEF3F2] border border-[#FECACA] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[#B42318]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{submitError}</span>
            </div>
          )}

          <div>
            <label htmlFor="prod-name" className="block text-[13px] font-medium text-[#161920] mb-1">
              Product Name <span className="text-[#B42318]">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Enter product name"
              className={fieldBase(errors.name)}
            />
            {errors.name && <p className="mt-1 text-[11px] text-[#B42318]">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="prod-sku" className="block text-[13px] font-medium text-[#161920] mb-1">
                SKU <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="prod-sku"
                type="text"
                value={sku}
                onChange={(e) => {
                  setSku(e.target.value);
                  if (errors.sku) setErrors((p) => ({ ...p, sku: undefined }));
                }}
                placeholder="SKU-001"
                className={`${fieldBase(errors.sku)} font-[var(--font-mono)] uppercase`}
              />
              {errors.sku && <p className="mt-1 text-[11px] text-[#B42318]">{errors.sku}</p>}
            </div>

            <div>
              <label htmlFor="prod-barcode" className="block text-[13px] font-medium text-[#161920] mb-1">
                Barcode <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="prod-barcode"
                type="text"
                value={barcode}
                onChange={(e) => {
                  setBarcode(e.target.value);
                  if (errors.barcode) setErrors((p) => ({ ...p, barcode: undefined }));
                }}
                placeholder="Numeric or alphanumeric"
                className={`${fieldBase(errors.barcode)} font-[var(--font-mono)]`}
              />
              {errors.barcode && <p className="mt-1 text-[11px] text-[#B42318]">{errors.barcode}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {categories.length > 0 && (
              <div>
                <label htmlFor="prod-category" className="block text-[13px] font-medium text-[#161920] mb-1">
                  Category <span className="text-[#B42318]">*</span>
                </label>
                <select
                  id="prod-category"
                  value={categorySelection}
                  onChange={(e) => {
                    setCategorySelection(e.target.value);
                    if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
                  }}
                  className={fieldBase(errors.category)}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                  <option value="__new__">+ New category...</option>
                </select>
              </div>
            )}

            {(categories.length === 0 || categorySelection === '__new__') && (
              <div className={categories.length === 0 ? 'sm:col-span-2' : ''}>
                <label htmlFor="prod-new-cat" className="block text-[13px] font-medium text-[#161920] mb-1">
                  {categories.length === 0 ? 'Category' : 'New Category'} <span className="text-[#B42318]">*</span>
                </label>
                <input
                  id="prod-new-cat"
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => {
                    setNewCategoryName(e.target.value);
                    if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
                  }}
                  placeholder="Enter category name"
                  className={fieldBase(errors.category)}
                />
                {errors.category && <p className="mt-1 text-[11px] text-[#B42318]">{errors.category}</p>}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#E2E4E9]">
            <div>
              <label htmlFor="prod-cost" className="block text-[13px] font-medium text-[#161920] mb-1">
                Cost Price (₹) <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="prod-cost"
                type="number"
                min="0"
                step="0.01"
                value={costPrice}
                onChange={(e) => {
                  setCostPrice(e.target.value);
                  if (errors.costPrice) setErrors((p) => ({ ...p, costPrice: undefined }));
                }}
                placeholder="0.00"
                className={`${fieldBase(errors.costPrice)} font-[var(--font-mono)] tabular-nums`}
              />
              {errors.costPrice && <p className="mt-1 text-[11px] text-[#B42318]">{errors.costPrice}</p>}
            </div>

            <div>
              <label htmlFor="prod-sell" className="block text-[13px] font-medium text-[#161920] mb-1">
                Selling Price (₹) <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="prod-sell"
                type="number"
                min="0.01"
                step="0.01"
                value={sellingPrice}
                onChange={(e) => {
                  setSellingPrice(e.target.value);
                  if (errors.sellingPrice) setErrors((p) => ({ ...p, sellingPrice: undefined }));
                }}
                placeholder="0.00"
                className={`${fieldBase(errors.sellingPrice)} font-[var(--font-mono)] tabular-nums`}
              />
              {errors.sellingPrice && (
                <p className="mt-1 text-[11px] text-[#B42318]">{errors.sellingPrice}</p>
              )}
            </div>
          </div>

          {hasValidPrices && (
            <div
              className={`rounded-[6px] border px-3.5 py-2.5 flex items-center justify-between text-[12px] ${
                belowCost
                  ? 'bg-[#FEF3F2] border-[#FECACA] text-[#B42318]'
                  : 'bg-[#F4F5F7] border-[#E2E4E9] text-[#343942]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 font-medium">
                {belowCost && <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                {belowCost ? 'Selling below cost price' : 'Unit gross margin'}
              </span>
              <span className="font-[var(--font-mono)] font-medium tabular-nums">
                {formatINR(unitProfit, true)} ({marginPct.toFixed(1)}%)
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#E2E4E9]">
            {editingProduct ? (
              <div>
                <span className="block text-[13px] font-medium text-[#161920] mb-1">
                  Current Stock
                </span>
                <div className="w-full h-10 px-3 flex items-center justify-between text-[13px] font-[var(--font-mono)] text-[#5C6470] bg-[#F4F5F7] border border-[#E2E4E9] rounded-[6px]">
                  <span className="tabular-nums">{editingProduct.stockQty} units</span>
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                <p className="mt-1 text-[11px] text-[#5C6470] leading-snug">
                  Adjusted via purchases, sales, returns, or logged inventory movements.
                </p>
              </div>
            ) : (
              <div>
                <label htmlFor="prod-stock" className="block text-[13px] font-medium text-[#161920] mb-1">
                  Opening Stock <span className="text-[#B42318]">*</span>
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={openingStockQty}
                  onChange={(e) => {
                    setOpeningStockQty(e.target.value);
                    if (errors.openingStockQty) setErrors((p) => ({ ...p, openingStockQty: undefined }));
                  }}
                  placeholder="0"
                  className={`${fieldBase(errors.openingStockQty)} font-[var(--font-mono)] tabular-nums`}
                />
                {errors.openingStockQty && (
                  <p className="mt-1 text-[11px] text-[#B42318]">{errors.openingStockQty}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="prod-threshold" className="block text-[13px] font-medium text-[#161920] mb-1">
                Reorder Threshold <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="prod-threshold"
                type="number"
                min="0"
                step="1"
                value={minThreshold}
                onChange={(e) => {
                  setMinThreshold(e.target.value);
                  if (errors.minThreshold) setErrors((p) => ({ ...p, minThreshold: undefined }));
                }}
                placeholder="0"
                className={`${fieldBase(errors.minThreshold)} font-[var(--font-mono)] tabular-nums`}
              />
              {errors.minThreshold && (
                <p className="mt-1 text-[11px] text-[#B42318]">{errors.minThreshold}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-[13px] font-medium text-[#161920] mb-1">
              Notes (optional)
            </label>
            <textarea
              id="prod-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description or shelf note"
              className="w-full px-3 py-2 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border border-[#E2E4E9] rounded-[6px] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12 resize-none"
            />
          </div>
        </form>

        <div className="px-6 py-4 border-t border-[#E2E4E9] flex items-center justify-end gap-2.5">
          <Button variant="secondary" size="md" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" variant="primary" size="md" loading={submitting}>
            {editingProduct ? 'Save Changes' : 'Add Product'}
          </Button>
        </div>
      </div>
    </div>
  );
}
