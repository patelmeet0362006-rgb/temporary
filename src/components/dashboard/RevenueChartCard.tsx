import { useMemo, useState } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Activity, BarChart3, LineChart as LineChartIcon } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { Chart } from 'react-chartjs-2';
import type { ChartSeriesData } from '../../types/dashboard';
import { formatCompactINR, formatINR } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { SegmentedControl, type SegmentedOption } from '../ui/SegmentedControl';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  Legend
);

interface RevenueChartCardProps {
  chart: ChartSeriesData | null;
  periodLabel?: string;
}

type ChartMode = 'combo' | 'bar' | 'line';
type SeriesKey = 'revenue' | 'expenses' | 'profit';

const MODE_OPTIONS: ReadonlyArray<SegmentedOption<ChartMode>> = [
  { value: 'combo', icon: Activity, ariaLabel: 'Combo chart' },
  { value: 'bar', icon: BarChart3, ariaLabel: 'Bar chart' },
  { value: 'line', icon: LineChartIcon, ariaLabel: 'Line chart' },
];

const SERIES_OPTIONS: ReadonlyArray<{
  key: SeriesKey;
  label: string;
  swatch: string;
  lineSwatch: string;
  barSwatch: string;
}> = [
  { key: 'revenue', label: 'Revenue', swatch: 'bg-burgundy', lineSwatch: 'bg-burgundy', barSwatch: 'bg-burgundy' },
  { key: 'expenses', label: 'Expenses', swatch: 'bg-champagne-deep', lineSwatch: 'bg-champagne-deep', barSwatch: 'bg-champagne-deep' },
  { key: 'profit', label: 'Net Profit', swatch: 'bg-positive', lineSwatch: 'bg-positive', barSwatch: 'bg-positive' },
];

export function RevenueChartCard({ chart, periodLabel }: RevenueChartCardProps) {
  const [mode, setMode] = useState<ChartMode>('combo');
  const [hiddenSeries, setHiddenSeries] = useState<Record<SeriesKey, boolean>>({
    revenue: false,
    expenses: false,
    profit: false,
  });
  const reduceMotion = useReducedMotion();
  const hasData = Boolean(chart && chart.labels.length > 0);

  const toggleSeries = (key: SeriesKey) => {
    setHiddenSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const chartData = useMemo<ChartData<'bar' | 'line'>>(() => {
    const safeChart: ChartSeriesData = chart ?? { labels: [], revenue: [], expenses: [], profit: [] };
    const isAllLine = mode === 'line';
    const isAllBar = mode === 'bar';

    return {
      labels: safeChart.labels,
      datasets: [
        {
          type: isAllLine ? 'line' : 'bar',
          label: 'Revenue',
          data: safeChart.revenue,
          hidden: hiddenSeries.revenue,
          backgroundColor: '#7D2435',
          borderColor: '#7D2435',
          borderWidth: isAllLine ? 2 : 0,
          borderRadius: isAllLine ? 0 : 4,
          maxBarThickness: 28,
          tension: 0.25,
          pointRadius: isAllLine ? 3.5 : 0,
          pointHoverRadius: 5,
          pointBackgroundColor: '#7D2435',
          order: 2,
        },
        {
          type: isAllLine ? 'line' : 'bar',
          label: 'Expenses',
          data: safeChart.expenses,
          hidden: hiddenSeries.expenses,
          backgroundColor: '#C7AC7A',
          borderColor: '#8F7239',
          borderWidth: isAllLine ? 2 : 0,
          borderRadius: isAllLine ? 0 : 4,
          maxBarThickness: 28,
          tension: 0.25,
          pointRadius: isAllLine ? 3.5 : 0,
          pointHoverRadius: 5,
          pointBackgroundColor: '#8F7239',
          order: 3,
        },
        {
          type: isAllBar ? 'bar' : 'line',
          label: 'Net Profit',
          data: safeChart.profit,
          hidden: hiddenSeries.profit,
          backgroundColor: isAllBar ? '#1F6B4A' : '#FFFFFF',
          borderColor: '#1F6B4A',
          borderWidth: isAllBar ? 0 : 2.25,
          borderRadius: isAllBar ? 4 : 0,
          maxBarThickness: 28,
          tension: 0.28,
          pointRadius: isAllBar ? 0 : 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#1F6B4A',
          pointBorderWidth: 2,
          order: 1,
        },
      ],
    };
  }, [chart, mode, hiddenSeries]);

  const options = useMemo<ChartOptions<'bar' | 'line'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      animation: reduceMotion ? false : { duration: 550, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#5B1826',
          titleColor: '#FFFFFF',
          bodyColor: '#E8DDD0',
          borderColor: '#9C4353',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 6,
          titleFont: { family: 'Inter, sans-serif', size: 12, weight: 600 },
          bodyFont: { family: 'Inter, sans-serif', size: 12 },
          displayColors: true,
          boxWidth: 8,
          boxHeight: 8,
          boxPadding: 4,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatINR(Number(ctx.parsed.y ?? 0))}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: '#E8DDD0' },
          ticks: { color: '#6E5C60', font: { family: 'Inter, sans-serif', size: 12 } },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: '#E8DDD0', tickLength: 0 },
          ticks: {
            color: '#6E5C60',
            padding: 8,
            maxTicksLimit: 5,
            font: { family: 'Inter, sans-serif', size: 11 },
            callback: (val) => formatCompactINR(Number(val)),
          },
        },
      },
    }),
    [reduceMotion]
  );

  return (
    <Card className="p-5 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">Revenue, Expense &amp; Profit</h2>
          <p className="text-[12px] text-ink-muted mt-0.5">
            {periodLabel || 'Comparison across sales, operating expenses, and net profit'}
          </p>
        </div>

        <SegmentedControl
          options={MODE_OPTIONS.map((option) => ({ ...option, disabled: !hasData }))}
          value={mode}
          onChange={setMode}
          ariaLabel="Chart display mode"
          iconOnly
          className="self-start sm:self-auto"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 mb-4" role="group" aria-label="Chart series">
        {SERIES_OPTIONS.map((series) => {
          const isHidden = hasData && hiddenSeries[series.key];
          return (
            <button
              key={series.key}
              type="button"
              onClick={() => toggleSeries(series.key)}
              disabled={!hasData}
              aria-pressed={!isHidden}
              className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[12px] transition-colors duration-150 cursor-pointer disabled:cursor-default disabled:opacity-60 ${
                isHidden
                  ? 'border-line bg-transparent text-ink-faint line-through'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong'
              }`}
            >
              <span
                className={`shrink-0 ${mode === 'bar' ? series.barSwatch : series.lineSwatch} ${
                  mode === 'bar'
                    ? 'w-2.5 h-2.5 rounded-[2px]'
                    : series.key === 'profit'
                      ? 'w-3 h-[2px]'
                      : 'w-2.5 h-2.5 rounded-[2px]'
                }`}
                aria-hidden="true"
              />
              {series.label}
            </button>
          );
        })}
      </div>

      {hasData ? (
        <m.div
          key={mode}
          className="relative h-[260px] sm:h-[280px] w-full"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Chart key={mode} type="bar" data={chartData} options={options} />
        </m.div>
      ) : (
        <div className="h-[260px] sm:h-[280px] w-full bg-surface-muted border border-dashed border-line rounded-[8px] flex flex-col items-center justify-center text-center px-6">
          <div className="w-11 h-11 rounded-[11px] bg-champagne-soft border border-champagne-border text-champagne-ink flex items-center justify-center mb-3">
            <BarChart3 className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-[14px] font-medium text-ink">No sales records yet</p>
          <p className="text-[12px] text-ink-muted mt-1 max-w-sm leading-relaxed">
            Revenue, expense, and net profit trends will appear here as completed bills and expenses
            are recorded.
          </p>
        </div>
      )}
    </Card>
  );
}
