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
import { BarChart3 } from 'lucide-react';
import { Chart } from 'react-chartjs-2';
import type { ChartSeriesData } from '../../types/dashboard';
import { formatCompactINR, formatINR } from '../../utils/formatters';
import { Card } from '../ui/Card';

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

export function RevenueChartCard({ chart, periodLabel }: RevenueChartCardProps) {
  const [mode, setMode] = useState<ChartMode>('combo');
  const hasData = Boolean(chart && chart.labels.length > 0);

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
          backgroundColor: '#254E8A',
          borderColor: '#254E8A',
          borderWidth: isAllLine ? 2 : 0,
          borderRadius: isAllLine ? 0 : 4,
          maxBarThickness: 28,
          tension: 0.25,
          pointRadius: isAllLine ? 3.5 : 0,
          pointHoverRadius: 5,
          pointBackgroundColor: '#254E8A',
          order: 2,
        },
        {
          type: isAllLine ? 'line' : 'bar',
          label: 'Expenses',
          data: safeChart.expenses,
          backgroundColor: '#94A3B8',
          borderColor: '#525B6B',
          borderWidth: isAllLine ? 2 : 0,
          borderRadius: isAllLine ? 0 : 4,
          maxBarThickness: 28,
          tension: 0.25,
          pointRadius: isAllLine ? 3.5 : 0,
          pointHoverRadius: 5,
          pointBackgroundColor: '#525B6B',
          order: 3,
        },
        {
          type: isAllBar ? 'bar' : 'line',
          label: 'Net Profit',
          data: safeChart.profit,
          backgroundColor: isAllBar ? '#166534' : '#FFFFFF',
          borderColor: '#166534',
          borderWidth: isAllBar ? 0 : 2.25,
          borderRadius: isAllBar ? 4 : 0,
          maxBarThickness: 28,
          tension: 0.28,
          pointRadius: isAllBar ? 0 : 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#166534',
          pointBorderWidth: 2,
          order: 1,
        },
      ],
    };
  }, [chart, mode]);

  const options = useMemo<ChartOptions<'bar' | 'line'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#161920',
          titleColor: '#FFFFFF',
          bodyColor: '#E2E4E9',
          borderColor: '#272C36',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 6,
          titleFont: { family: 'IBM Plex Sans, sans-serif', size: 12, weight: 600 },
          bodyFont: { family: 'IBM Plex Mono, monospace', size: 12 },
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
          border: { color: '#E2E4E9' },
          ticks: { color: '#5C6470', font: { family: 'IBM Plex Sans, sans-serif', size: 12 } },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: '#E2E4E9', tickLength: 0 },
          ticks: {
            color: '#5C6470',
            padding: 8,
            maxTicksLimit: 5,
            font: { family: 'IBM Plex Mono, monospace', size: 11 },
            callback: (val) => formatCompactINR(Number(val)),
          },
        },
      },
    }),
    []
  );

  return (
    <Card className="p-5 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-[#161920]">
            Revenue, Expense &amp; Profit
          </h2>
          <p className="text-[12px] text-[#5C6470] mt-0.5">
            {periodLabel || 'Comparison across sales, operating expenses, and net profit'}
          </p>
        </div>

        <div
          className="inline-flex items-center p-0.5 bg-[#ECEEF2] border border-[#E2E4E9] rounded-[6px] self-start sm:self-auto"
          role="group"
          aria-label="Chart display mode"
        >
          {(['combo', 'bar', 'line'] as ChartMode[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              disabled={!hasData}
              aria-pressed={mode === option}
              className={`px-3 py-1 text-[12px] font-medium rounded-[4px] transition-colors whitespace-nowrap capitalize disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                mode === option
                  ? 'bg-white text-[#161920] shadow-[0_1px_2px_rgba(22,25,32,0.06)]'
                  : 'text-[#5C6470] hover:text-[#161920]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-[12px] text-[#343942]">
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#254E8A]" aria-hidden="true" />
          Revenue
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#94A3B8]" aria-hidden="true" />
          Expenses
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className={
              mode === 'bar'
                ? 'w-2.5 h-2.5 rounded-[2px] bg-[#166534]'
                : 'w-3 h-[2px] bg-[#166534]'
            }
            aria-hidden="true"
          />
          Net Profit
        </span>
      </div>

      {hasData ? (
        <div className="relative h-[260px] sm:h-[280px] w-full">
          <Chart key={mode} type="bar" data={chartData} options={options} />
        </div>
      ) : (
        <div className="h-[260px] sm:h-[280px] w-full bg-[#F8F9FB] border border-dashed border-[#E2E4E9] rounded-[6px] flex flex-col items-center justify-center text-center px-6">
          <div className="w-10 h-10 rounded-[8px] bg-[#ECEEF2] text-[#5C6470] flex items-center justify-center mb-3">
            <BarChart3 className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-[14px] font-medium text-[#161920]">No sales records yet</p>
          <p className="text-[12px] text-[#5C6470] mt-1 max-w-sm leading-relaxed">
            Revenue, expense, and net profit trends will appear here as completed bills and expenses are recorded.
          </p>
        </div>
      )}
    </Card>
  );
}
