import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lock, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import { InventorySummaryStrip } from '../components/inventory/InventorySummaryStrip';
import { InventoryTable } from '../components/inventory/InventoryTable';
import { MovementsTable } from '../components/inventory/MovementsTable';
import { StockAdjustmentDrawer } from '../components/inventory/StockAdjustmentDrawer';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { useAuth } from '../context/AuthContext';
import { isBackendConfigured } from '../services/api';
import {
  createStockAdjustment,
  fetchInventory,
  fetchStockMovements,
} from '../services/inventoryService';
import {
  getInventoryHealth,
  MOVEMENT_TYPE_LABELS,
  type CreateStockAdjustmentPayload,
  type InventoryItem,
  type InventoryStatusFilter,
  type InventorySummary,
  type InventoryTab,
  type StockMovement,
  type StockMovementType,
} from '../types/inventory';

const STATUS_FILTER_OPTIONS: Array<{ key: InventoryStatusFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'in_stock', label: 'In Stock' },
  { key: 'low_stock', label: 'Low Stock' },
  { key: 'out_of_stock', label: 'Out of Stock' },
];

export function InventoryPage() {
  const { effectiveRole } = useAuth();
  const canAdjust = effectiveRole === 'owner';

  const [activeTab, setActiveTab] = useState<InventoryTab>('stock');
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);

  const [stockSearch, setStockSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>('all');

  const [movementSearch, setMovementSearch] = useState('');
  const [movementTypeFilter, setMovementTypeFilter] = useState<'all' | StockMovementType>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preselectedItem, setPreselectedItem] = useState<InventoryItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isBackendConfigured) {
      setItems([]);
      setSummary(null);
      setMovements([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [inventoryRes, movementsRes] = await Promise.all([
        fetchInventory(),
        fetchStockMovements(),
      ]);
      setItems(inventoryRes.items);
      setSummary(inventoryRes.summary);
      setMovements(movementsRes.items);
    } catch (err) {
      setItems([]);
      setSummary(null);
      setMovements([]);
      setError(err instanceof Error ? err.message : 'Unable to load inventory data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!noticeMessage) return;
    const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [noticeMessage]);

  const filteredItems = useMemo(() => {
    const normalized = stockSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && getInventoryHealth(item) !== statusFilter) return false;
      if (!normalized) return true;
      return (
        item.productName.toLowerCase().includes(normalized) ||
        item.sku.toLowerCase().includes(normalized) ||
        item.barcode.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
      );
    });
  }, [items, stockSearch, statusFilter]);

  const filteredMovements = useMemo(() => {
    const normalized = movementSearch.trim().toLowerCase();
    return movements.filter((mv) => {
      if (movementTypeFilter !== 'all' && mv.type !== movementTypeFilter) return false;
      if (!normalized) return true;
      return (
        mv.productName.toLowerCase().includes(normalized) ||
        mv.sku.toLowerCase().includes(normalized) ||
        mv.reason.toLowerCase().includes(normalized) ||
        (mv.referenceId?.toLowerCase().includes(normalized) ?? false)
      );
    });
  }, [movements, movementSearch, movementTypeFilter]);

  const handleOpenAdjust = (item: InventoryItem | null) => {
    setPreselectedItem(item);
    setDrawerOpen(true);
  };

  const handleSubmitAdjustment = async (payload: CreateStockAdjustmentPayload) => {
    setSubmitting(true);
    try {
      const result = await createStockAdjustment(payload);
      setItems((prev) =>
        prev.map((item) => (item.productId === result.item.productId ? result.item : item))
      );
      setMovements((prev) => [result.movement, ...prev]);
      setDrawerOpen(false);
      setPreselectedItem(null);
      setNoticeMessage(
        `Stock updated for "${result.item.productName}" (${result.movement.stockBefore} → ${result.movement.stockAfter}).`
      );
      void loadData();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#161920] tracking-[-0.02em]">
            Inventory Management
          </h1>
          <p className="text-[13px] text-[#5C6470] mt-1">
            Monitor stock levels, low-stock thresholds, and tracked movement history.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadData()}
            loading={loading}
            aria-label="Refresh inventory"
          >
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!canAdjust}
            onClick={() => handleOpenAdjust(null)}
            title={
              canAdjust
                ? 'Record a tracked stock adjustment'
                : 'Shop Owner permission required to adjust stock'
            }
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Record Adjustment
          </Button>
        </div>
      </div>

      {/* Cashier permission notice */}
      {!canAdjust && (
        <div className="bg-[#F4F5F7] border border-[#E2E4E9] rounded-[8px] px-4 py-2.5 flex items-center gap-2.5 text-[12px] text-[#343942]">
          <Lock className="w-4 h-4 text-[#5C6470] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-medium text-[#161920]">Read-only Cashier view</strong>
            <span className="mx-1.5 text-[#CBCFD8]">&middot;</span>
            You can check current stock levels and movement history. Recording manual adjustments requires Shop Owner permission.
          </span>
        </div>
      )}

      {noticeMessage && (
        <div
          role="status"
          className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-[8px] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] text-[#166534]"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {noticeMessage}
          </span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="p-1 rounded-[4px] hover:bg-[#DCFCE7] cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-5" aria-busy="true" aria-label="Loading inventory">
          <div className="bg-white border border-[#E2E4E9] rounded-[8px] grid grid-cols-2 xl:grid-cols-4 divide-x divide-[#E2E4E9]">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="p-5 space-y-2.5">
                <div className="h-3 w-20 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
                <div className="h-6 w-12 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
                <div className="h-3 w-24 bg-[#ECEEF2] rounded-[4px] animate-pulse" />
              </div>
            ))}
          </div>
          <Card className="p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-10 bg-[#F8F9FB] rounded-[4px] animate-pulse" />
            ))}
          </Card>
        </div>
      )}

      {!loading && error && (
        <ErrorState
          title="Unable to load inventory"
          description={error}
          onRetry={() => void loadData()}
        />
      )}

      {!loading && !error && (
        <>
          <InventorySummaryStrip summary={summary} />

          {/* Section tabs */}
          <div className="border-b border-[#E2E4E9] flex items-center gap-6">
            {([
              { key: 'stock', label: 'Current Stock', count: items.length },
              { key: 'movements', label: 'Stock Movements', count: movements.length },
            ] as const).map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`pb-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'border-[#254E8A] text-[#161920]'
                      : 'border-transparent text-[#5C6470] hover:text-[#161920]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isBackendConfigured && (
                    <span className="font-[var(--font-mono)] text-[11px] text-[#5C6470] tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === 'stock' ? (
            items.length === 0 ? (
              <Card>
                <EmptyState
                  title="No inventory data available"
                  description="Products added with opening stock or supplier purchases will appear here automatically."
                  actionLabel={canAdjust ? 'Record Adjustment' : undefined}
                  onAction={canAdjust ? () => handleOpenAdjust(null) : undefined}
                />
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-[#E2E4E9] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="w-3.5 h-3.5 text-[#5C6470] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={stockSearch}
                      onChange={(e) => setStockSearch(e.target.value)}
                      placeholder="Search product, SKU, or barcode"
                      aria-label="Search inventory"
                      className="w-full h-9 pl-8 pr-8 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border border-[#E2E4E9] rounded-[6px] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
                    />
                    {stockSearch && (
                      <button
                        type="button"
                        onClick={() => setStockSearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5C6470] hover:text-[#161920] cursor-pointer"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-3 flex-wrap">
                    <div
                      className="inline-flex items-center p-0.5 bg-[#ECEEF2] border border-[#E2E4E9] rounded-[6px]"
                      role="group"
                      aria-label="Filter by stock status"
                    >
                      {STATUS_FILTER_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setStatusFilter(opt.key)}
                          aria-pressed={statusFilter === opt.key}
                          className={`px-2.5 py-1 text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                            statusFilter === opt.key
                              ? 'bg-white text-[#161920] shadow-[0_1px_2px_rgba(22,25,32,0.06)]'
                              : 'text-[#5C6470] hover:text-[#161920]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <span className="font-[var(--font-mono)] text-[11px] text-[#5C6470] tabular-nums whitespace-nowrap">
                      {filteredItems.length} of {items.length}
                    </span>
                  </div>
                </div>

                <InventoryTable
                  items={filteredItems}
                  canAdjust={canAdjust}
                  onAdjust={handleOpenAdjust}
                  hasActiveFilters={stockSearch.trim() !== '' || statusFilter !== 'all'}
                  onResetFilters={() => {
                    setStockSearch('');
                    setStatusFilter('all');
                  }}
                />
              </Card>
            )
          ) : movements.length === 0 ? (
            <Card>
              <EmptyState
                title="No stock movements recorded yet"
                description="Opening stock, completed sales, supplier purchases, returns, and manual adjustments will be logged here automatically."
              />
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E2E4E9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-3.5 h-3.5 text-[#5C6470] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={movementSearch}
                    onChange={(e) => setMovementSearch(e.target.value)}
                    placeholder="Search SKU, reason, or reference"
                    aria-label="Search stock movements"
                    className="w-full h-9 pl-8 pr-8 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border border-[#E2E4E9] rounded-[6px] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12"
                  />
                  {movementSearch && (
                    <button
                      type="button"
                      onClick={() => setMovementSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5C6470] hover:text-[#161920] cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={movementTypeFilter}
                  onChange={(e) =>
                    setMovementTypeFilter(e.target.value as 'all' | StockMovementType)
                  }
                  aria-label="Filter by movement type"
                  className="h-9 px-3 text-[13px] text-[#343942] bg-white border border-[#E2E4E9] rounded-[6px] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:outline-none focus:ring-[3px] focus:ring-[#254E8A]/12 sm:w-[190px]"
                >
                  <option value="all">All Movement Types</option>
                  {(Object.keys(MOVEMENT_TYPE_LABELS) as StockMovementType[]).map((key) => (
                    <option key={key} value={key}>
                      {MOVEMENT_TYPE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <MovementsTable
                movements={filteredMovements}
                hasActiveFilters={
                  movementSearch.trim() !== '' || movementTypeFilter !== 'all'
                }
                onResetFilters={() => {
                  setMovementSearch('');
                  setMovementTypeFilter('all');
                }}
              />
            </Card>
          )}
        </>
      )}

      <StockAdjustmentDrawer
        open={drawerOpen}
        items={items}
        preselectedItem={preselectedItem}
        submitting={submitting}
        onClose={() => {
          if (!submitting) {
            setDrawerOpen(false);
            setPreselectedItem(null);
          }
        }}
        onSubmit={handleSubmitAdjustment}
      />
    </div>
  );
}
