import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { AlertCircle, Download, RefreshCw, X } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Chart } from 'react-chartjs-2';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { ListSkeleton, PanelSkeleton } from '../components/ui/LoadingStates';
import { StatusLabel } from '../components/ui/StatusLabel';
import { isBackendConfigured } from '../services/api';
import { downloadSalesReportCsv, fetchSalesReport } from '../services/reportService';
import type { ReportPreset, ReportSaleRow, ReportSeriesPoint, ReportSummary } from '../types/report';
import { formatCompactINR, formatINR } from '../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend);
ChartJS.defaults.font.family = "Inter, ui-sans-serif, system-ui, sans-serif";

function getPresetRange(preset: Exclude<ReportPreset, 'custom'>): { from: string; to: string } {
  const end = new Date();
  const start = new Date();
  if (preset === '7d') start.setDate(end.getDate() - 6);
  if (preset === '30d') start.setDate(end.getDate() - 29);
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export function SalesReportsPage() {
  const reduceMotion = useReducedMotion();

  const initial = useMemo(() => getPresetRange('30d'), []);
  const [preset, setPreset] = useState<ReportPreset>('30d');
  const [fromDate, setFromDate] = useState(initial.from);
  const [toDate, setToDate] = useState(initial.to);

  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [series, setSeries] = useState<ReportSeriesPoint[]>([]);
  const [sales, setSales] = useState<ReportSaleRow[]>([]);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const rangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const loadReport = useCallback(async () => {
    setExportError(null);
    if (rangeInvalid) {
      setSummary(null);
      setSeries([]);
      setSales([]);
      setError(null);
      setLoading(false);
      return;
    }
    if (!isBackendConfigured) {
      setSummary(null);
      setSeries([]);
      setSales([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSalesReport({ from: fromDate, to: toDate });
      setSummary(data.summary);
      setSeries(data.series);
      setSales(data.sales);
    } catch (err) {
      setSummary(null);
      setSeries([]);
      setSales([]);
      setError(err instanceof Error ? err.message : 'Unable to load sales report.');
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, rangeInvalid]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const handleSelectPreset = (next: Exclude<ReportPreset, 'custom'>) => {
    const range = getPresetRange(next);
    setPreset(next);
    setFromDate(range.from);
    setToDate(range.to);
  };

  const handleExportCsv = async () => {
    if (!isBackendConfigured || exporting) return;
    setExportError(null);
    if (rangeInvalid) {
      setExportError('The start date must be on or before the end date.');
      return;
    }
    setExporting(true);
    try {
      const blob = await downloadSalesReportCsv({ from: fromDate, to: toDate });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `retailiq-sales-report-${fromDate}-to-${toDate}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : "We couldn't export the CSV report. Please try again."
      );
    } finally {
      setExporting(false);
    }
  };

  const chartData = useMemo(
    () => ({
      labels: series.map((p) => p.dateLabel),
      datasets: [
        {
          type: 'bar' as const,
          label: 'Revenue',
          data: series.map((p) => p.revenue),
          backgroundColor: '#7D2435',
          borderRadius: 4,
          maxBarThickness: 28,
        },
        {
          type: 'bar' as const,
          label: 'Expenses',
          data: series.map((p) => p.expenses),
          backgroundColor: '#C7AC7A',
          borderRadius: 4,
          maxBarThickness: 28,
        },
        {
          type: 'line' as const,
          label: 'Net Profit',
          data: series.map((p) => p.profit),
          borderColor: '#1F6B4A',
          backgroundColor: '#1F6B4A',
          borderWidth: 2,
          tension: 0.25,
          pointRadius: 3,
        },
      ],
    }),
    [series]
  );

  const chartOptions: ChartOptions<'bar' | 'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      animation: reduceMotion ? false : { duration: 600, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { boxWidth: 10, boxHeight: 10, color: '#4A3B3F', font: { size: 12 } },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatINR(Number(ctx.raw ?? 0))}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#6E5C60', font: { size: 11 } },
        },
        y: {
          grid: { color: '#F0E7DB' },
          ticks: {
            color: '#6E5C60',
            font: { size: 11 },
            callback: (val) => formatCompactINR(Number(val)),
          },
        },
      },
    }),
    [reduceMotion]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Sales Reports
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Date-wise sales history, revenue vs expense vs profit charts, and CSV export.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="secondary" size="sm" onClick={() => void loadReport()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!isBackendConfigured || sales.length === 0}
            loading={exporting}
            onClick={() => void handleExportCsv()}
            title="Export filtered report to CSV"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Date range toolbar */}
      <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center p-0.5 bg-[#F0E7DB] border border-[#E8DDD0] rounded-[6px] self-start">
          {([
            { key: 'today', label: 'Today' },
            { key: '7d', label: '7 Days' },
            { key: '30d', label: '30 Days' },
          ] as const).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectPreset(item.key)}
              className={`px-3 py-1 text-[12px] font-medium rounded-[4px] cursor-pointer ${
                preset === item.key
                  ? 'bg-white text-[#7D2435] shadow-[0_1px_2px_rgba(86,22,34,0.06)]'
                  : 'text-[#6E5C60] hover:text-[#7D2435]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E5C60]">
          <label className="inline-flex items-center gap-1.5">
            From
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setPreset('custom');
                setFromDate(e.target.value);
              }}
              className="h-9 px-2.5 text-[12px] text-[#7D2435] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </label>
          <label className="inline-flex items-center gap-1.5">
            To
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setPreset('custom');
                setToDate(e.target.value);
              }}
              className="h-9 px-2.5 text-[12px] text-[#7D2435] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </label>
        </div>
      </Card>

      {/* Summary strip */}
      <Card className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          { label: 'Revenue', value: summary ? formatINR(summary.revenue) : '—' },
          { label: 'Expenses', value: summary ? formatINR(summary.expenses) : '—' },
          { label: 'Net Profit', value: summary ? formatINR(summary.estimatedNetProfit) : '—' },
          { label: 'Completed Bills', value: summary ? String(summary.completedBills) : '—' },
          { label: 'Returns', value: summary ? formatINR(summary.returnsTotal) : '—' },
        ].map((m) => (
          <div key={m.label} className="p-4 sm:p-5">
            <div className="text-[12px] font-medium text-[#6E5C60]">{m.label}</div>
            <div className="text-[20px] font-semibold text-[#7D2435] tabular-nums mt-1.5 leading-none">
              {m.value}
            </div>
          </div>
        ))}
      </Card>

      {rangeInvalid && (
        <div
          role="alert"
          className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[8px] px-4 py-3 flex items-start gap-2.5 text-[13px] text-[#A62E37]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            The start date must be on or before the end date. Choose a valid range to load the
            report.
          </span>
        </div>
      )}

      {exportError && (
        <div
          role="alert"
          className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[8px] px-4 py-3 flex items-start justify-between gap-3 text-[13px] text-[#A62E37]"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {exportError}
          </span>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="p-1 rounded-[4px] hover:bg-[#F3C6C9]/40 cursor-pointer"
            aria-label="Dismiss export error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {error && (
        <ErrorState title="Unable to load report" description={error} onRetry={() => void loadReport()} />
      )}

      {loading && !error && !rangeInvalid && (
        <div className="space-y-5">
          <PanelSkeleton label="Loading sales report chart" heightClass="h-[300px]" />
          <ListSkeleton label="Loading sales history" rows={5} toolbar={false} />
        </div>
      )}

      {!loading && !error && !rangeInvalid && (
        <>
      {/* Chart */}
      <Card className="p-5">
        <div className="mb-4">
          <h2 className="text-[15px] font-semibold text-[#7D2435]">Revenue vs Expenses vs Profit</h2>
          <p className="text-[12px] text-[#6E5C60] mt-0.5">
            Period breakdown of revenue, operating expenses, and net profit.
          </p>
        </div>
        {series.length === 0 ? (
          <div className="h-[260px] border border-dashed border-[#D8C7AE] rounded-[8px] flex items-center justify-center bg-[#FBF7F1]">
            <EmptyState
              title="No report series to plot yet"
              description="Revenue, expense, and net profit bars render here once completed sales and expenses are recorded."
            />
          </div>
        ) : (
          <div className="h-[300px]">
            <Chart type="bar" data={chartData} options={chartOptions} />
          </div>
        )}
      </Card>

      {/* Sales history */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E8DDD0]">
          <h2 className="text-[15px] font-semibold text-[#7D2435]">Sales History</h2>
        </div>
        {sales.length === 0 ? (
          <EmptyState
            title="No invoices in this date range"
            description="Completed POS bills for the selected date range will appear here with payment method and return status."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Invoice</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Customer</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Payment</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Items</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Revenue</th>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                {sales.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FBF7F1]">
                    <td className="py-3 px-4 sm:px-5 font-[var(--font-mono)] text-[12px] font-medium text-[#7D2435]">
                      {row.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-[#6E5C60] whitespace-nowrap">{row.dateLabel}</td>
                    <td className="py-3 px-4 text-[#7D2435]">{row.isGuest ? 'Guest' : row.customerName}</td>
                    <td className="py-3 px-4 text-[12px] uppercase text-[#6E5C60]">{row.paymentMethod}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] tabular-nums">{row.itemCount}</td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] font-medium tabular-nums text-[#7D2435]">
                      {formatINR(row.revenue, true)}
                    </td>
                    <td className="py-3 px-4 sm:px-5">
                      <StatusLabel
                        tone={row.status === 'completed' ? 'success' : row.status === 'partial_return' ? 'warning' : 'neutral'}
                        label={row.status === 'completed' ? 'Completed' : row.status === 'partial_return' ? 'Partial Return' : 'Returned'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
        </>
      )}
    </div>
  );
}
