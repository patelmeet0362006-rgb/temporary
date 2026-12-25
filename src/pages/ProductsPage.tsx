import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Plus, RefreshCw, Search, X } from 'lucide-react';
import { BarcodeLabelModal } from '../components/products/BarcodeLabelModal';
import { DeleteProductModal } from '../components/products/DeleteProductModal';
import { ProductFormDrawer } from '../components/products/ProductFormDrawer';
import { ProductSummaryStrip } from '../components/products/ProductSummaryStrip';
import { ProductTable } from '../components/products/ProductTable';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { useAuth } from '../context/auth-context';
import { isBackendConfigured } from '../services/api';
import {
  createProduct,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  updateProduct,
} from '../services/productService';
import {
  getProductStockHealth,
  type Category,
  type CreateProductPayload,
  type Product,
  type StockFilter,
  type UpdateProductPayload,
} from '../types/product';

const STOCK_FILTER_OPTIONS: Array<{ key: StockFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'in_stock', label: 'In Stock' },
  { key: 'low_stock', label: 'Low Stock' },
  { key: 'out_of_stock', label: 'Out of Stock' },
];

export function ProductsPage() {
  const { effectiveRole } = useAuth();
  const canManage = effectiveRole === 'owner';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [labelProduct, setLabelProduct] = useState<Product | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    if (!isBackendConfigured) {
      setProducts([]);
      setCategories([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [productsResult, categoriesResult] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
      setProducts(productsResult.items);
      setCategories(categoriesResult);
    } catch (err) {
      setProducts([]);
      setError(
        err instanceof Error ? err.message : 'Unable to load products from the server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    if (!noticeMessage) return;
    const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [noticeMessage]);

  const filteredProducts = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (categoryFilter !== 'all' && product.categoryId !== categoryFilter) return false;
      if (stockFilter !== 'all' && getProductStockHealth(product) !== stockFilter) return false;
      if (!normalized) return true;
      return (
        product.name.toLowerCase().includes(normalized) ||
        product.sku.toLowerCase().includes(normalized) ||
        product.barcode.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized)
      );
    });
  }, [products, searchQuery, categoryFilter, stockFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || categoryFilter !== 'all' || stockFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStockFilter('all');
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setDrawerOpen(true);
  };

  const handleCreateProduct = async (payload: CreateProductPayload) => {
    setSubmitting(true);
    try {
      const created = await createProduct(payload);
      setProducts((prev) => [created, ...prev]);
      setDrawerOpen(false);
      setNoticeMessage(`Added "${created.name}" to catalog.`);
      if (isBackendConfigured) {
        const latestCategories = await fetchCategories().catch(() => categories);
        setCategories(latestCategories);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProduct = async (id: string, payload: UpdateProductPayload) => {
    setSubmitting(true);
    try {
      const updated = await updateProduct(id, payload);
      setProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setDrawerOpen(false);
      setEditingProduct(null);
      setNoticeMessage(`Updated "${updated.name}".`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct || deleting) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteProduct(deletingProduct.id);
      setProducts((prev) => prev.filter((item) => item.id !== deletingProduct.id));
      setNoticeMessage(`Deleted "${deletingProduct.name}".`);
      setDeletingProduct(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "We couldn't delete that product. Please try again."
      );
      setDeletingProduct(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Product Management
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Manage SKUs, barcodes, purchase costs, selling prices, and reorder thresholds.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadCatalog()}
            loading={loading}
            aria-label="Refresh product catalog"
          >
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            disabled={!canManage}
            title={canManage ? 'Add a new product' : 'Shop Owner permission required to add products'}
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Role restriction notice for Cashier view */}
      {!canManage && (
        <div className="bg-[#F4EEE4] border border-[#E8DDD0] rounded-[8px] px-4 py-2.5 flex items-center gap-2.5 text-[12px] text-[#4A3B3F]">
          <Lock className="w-4 h-4 text-[#6E5C60] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-medium text-[#7D2435]">Read-only Cashier view</strong>
            <span className="mx-1.5 text-[#D8C7AE]">&middot;</span>
            You can search products and check barcodes. Adding, editing, or deleting items requires Shop Owner permission.
          </span>
        </div>
      )}

      {noticeMessage && (
        <div
          role="status"
          className="bg-[#F0F7F2] border border-[#C4E3D0] rounded-[8px] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] text-[#1F6B4A]"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {noticeMessage}
          </span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="p-1 rounded-[4px] hover:bg-[#DDF0E4] cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[8px] px-4 py-3 flex items-start justify-between gap-3 text-[13px] text-[#A62E37]"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {actionError}
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="p-1 rounded-[4px] hover:bg-[#F3C6C9]/40 cursor-pointer"
            aria-label="Dismiss error message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-5" aria-busy="true" aria-label="Loading products">
          <div className="bg-white border border-[#E8DDD0] rounded-[8px] grid grid-cols-2 xl:grid-cols-4 divide-x divide-[#E8DDD0]">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="p-5 space-y-2.5">
                <div className="h-3 w-20 bg-[#E8DDD0] rounded-[4px] animate-pulse" />
                <div className="h-6 w-12 bg-[#E8DDD0] rounded-[4px] animate-pulse" />
                <div className="h-3 w-24 bg-[#F0E7DB] rounded-[4px] animate-pulse" />
              </div>
            ))}
          </div>
          <Card className="p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-10 bg-[#FBF7F1] rounded-[4px] animate-pulse" />
            ))}
          </Card>
        </div>
      )}

      {!loading && error && (
        <ErrorState
          title="Unable to load product catalog"
          description={error}
          onRetry={() => void loadCatalog()}
        />
      )}

      {!loading && !error && (
        <>
          <ProductSummaryStrip products={products} hasDataSource={isBackendConfigured} />

          {products.length === 0 ? (
            <Card>
              <EmptyState
                title="No products added yet"
                description="Add your first product with SKU, barcode, cost price, and selling price to enable inventory tracking and POS billing."
                actionLabel={canManage ? 'Add Product' : undefined}
                onAction={canManage ? handleOpenAdd : undefined}
              />
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search name, SKU, or barcode"
                      aria-label="Search products"
                      className="w-full h-9 pl-8 pr-8 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border border-[#E8DDD0] rounded-[6px] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6E5C60] hover:text-[#7D2435] cursor-pointer"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    aria-label="Filter by category"
                    className="h-9 px-3 text-[13px] text-[#4A3B3F] bg-white border border-[#E8DDD0] rounded-[6px] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:outline-none focus:ring-[3px] focus:ring-[#7D2435]/12 sm:w-[170px]"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-3 flex-wrap">
                  <div
                    className="inline-flex items-center p-0.5 bg-[#F0E7DB] border border-[#E8DDD0] rounded-[6px]"
                    role="group"
                    aria-label="Filter by stock status"
                  >
                    {STOCK_FILTER_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setStockFilter(opt.key)}
                        aria-pressed={stockFilter === opt.key}
                        className={`px-2.5 py-1 text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                          stockFilter === opt.key
                            ? 'bg-white text-[#7D2435] shadow-[0_1px_2px_rgba(86,22,34,0.06)]'
                            : 'text-[#6E5C60] hover:text-[#7D2435]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <span className="font-[var(--font-mono)] text-[11px] text-[#6E5C60] tabular-nums whitespace-nowrap">
                    {filteredProducts.length} of {products.length}
                  </span>
                </div>
              </div>

              <ProductTable
                products={filteredProducts}
                canManage={canManage}
                onEdit={handleOpenEdit}
                onDelete={(product) => setDeletingProduct(product)}
                onShowBarcode={setLabelProduct}
                onResetFilters={resetFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </Card>
          )}
        </>
      )}

      <ProductFormDrawer
        open={drawerOpen}
        editingProduct={editingProduct}
        existingProducts={products}
        categories={categories}
        submitting={submitting}
        onClose={() => {
          if (!submitting) {
            setDrawerOpen(false);
            setEditingProduct(null);
          }
        }}
        onCreate={handleCreateProduct}
        onUpdate={handleUpdateProduct}
      />

      <DeleteProductModal
        product={deletingProduct}
        deleting={deleting}
        onCancel={() => !deleting && setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />

      <BarcodeLabelModal product={labelProduct} onClose={() => setLabelProduct(null)} />
    </div>
  );
}
