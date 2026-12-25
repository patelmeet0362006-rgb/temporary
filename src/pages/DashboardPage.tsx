import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AiSummaryPanel } from '../components/dashboard/AiSummaryPanel';
import { DashboardSkeleton } from '../components/dashboard/DashboardSkeleton';
import { InvoiceDrawer } from '../components/dashboard/InvoiceDrawer';
import { KpiGrid } from '../components/dashboard/KpiGrid';
import { LowStockPanel } from '../components/dashboard/LowStockPanel';
import { RecentSalesTable } from '../components/dashboard/RecentSalesTable';
import { RevenueChartCard } from '../components/dashboard/RevenueChartCard';
import { Reveal } from '../components/motion/Reveal';
import { Button } from '../components/ui/Button';
import { SegmentedControl, type SegmentedOption } from '../components/ui/SegmentedControl';
import { ErrorState } from '../components/ui/StateFeedback';
import { NAV_ITEMS } from '../config/navigation';
import { useAuth } from '../context/auth-context';
import { isBackendConfigured } from '../services/api';
import { fetchDashboardSummary } from '../services/dashboardService';
import type { DashboardPayload, DateRangeKey, RecentSale } from '../types/dashboard';

const RANGE_OPTIONS: ReadonlyArray<SegmentedOption<DateRangeKey>> = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { effectiveRole } = useAuth();
  const [range, setRange] = useState<DateRangeKey>('7d');
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [selectedSale, setSelectedSale] = useState<RecentSale | null>(null);

  const loadDashboard = useCallback(async (selectedRange: DateRangeKey) => {
    if (!isBackendConfigured) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const payload = await fetchDashboardSummary(selectedRange);
      setData(payload);
    } catch (err) {
      setData(null);
      setError(
        err instanceof Error ? err.message : 'Unable to reach the server. Please retry.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(range);
  }, [range, loadDashboard]);

  const openPageById = (id: string) => {
    const target = NAV_ITEMS.find((item) => item.id === id);
    if (target) {
      navigate(target.path);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-[24px] leading-[1.2] font-semibold text-ink tracking-[-0.025em]">
            Dashboard
          </h1>
          <p className="text-[13px] text-ink-muted mt-1">
            Sales performance, operating costs, stock alerts, and invoice activity in one view.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <SegmentedControl
            options={RANGE_OPTIONS}
            value={range}
            onChange={setRange}
            ariaLabel="Dashboard date range"
          />

          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadDashboard(range)}
            loading={loading}
            aria-label="Refresh dashboard data"
          >
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {loading && <DashboardSkeleton />}

      {!loading && error && (
        <ErrorState
          title="Unable to load dashboard data"
          description={error}
          onRetry={() => void loadDashboard(range)}
        />
      )}

      {!loading && !error && (
        <>
          <KpiGrid
            kpis={data?.kpis ?? null}
            periodLabel={data?.periodLabel}
            onViewInventory={() => openPageById('inventory')}
          />

          <Reveal delay={0.05}>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-8 flex flex-col [&>*]:flex-1">
                <RevenueChartCard chart={data?.chart ?? null} periodLabel={data?.periodLabel} />
              </div>
              <div className="xl:col-span-4 flex flex-col [&>*]:flex-1">
                <LowStockPanel
                  items={data?.lowStockItems ?? []}
                  onViewInventory={() => openPageById('inventory')}
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-8 flex flex-col [&>*]:flex-1">
                <RecentSalesTable
                  sales={data?.recentSales ?? []}
                  selectedSaleId={selectedSale?.id ?? null}
                  onSelectSale={(sale) => setSelectedSale(sale)}
                  onViewReports={() => openPageById('reports')}
                />
              </div>
              <div className="xl:col-span-4 flex flex-col [&>*]:flex-1">
                <AiSummaryPanel
                  connected={Boolean(data?.aiConnected)}
                  role={effectiveRole}
                  onOpenAiInsights={() => openPageById('ai-insights')}
                />
              </div>
            </div>
          </Reveal>
        </>
      )}

      <InvoiceDrawer sale={selectedSale} onClose={() => setSelectedSale(null)} />
    </div>
  );
}
