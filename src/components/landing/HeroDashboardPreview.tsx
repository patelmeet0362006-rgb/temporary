import { useState, type ReactNode } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Boxes, LayoutDashboard, LineChart, ScanBarcode, ShieldCheck } from 'lucide-react';
import { RetailIQLogo } from '../ui/RetailIQLogo';
import { SegmentedControl, type SegmentedOption } from '../ui/SegmentedControl';

type TourKey = 'dashboard' | 'pos' | 'inventory' | 'ai';

const MOBILE_LABEL = 'sr-only sm:not-sr-only';

const TOUR_TABS: ReadonlyArray<SegmentedOption<TourKey>> = [
  {
    value: 'dashboard',
    icon: LayoutDashboard,
    ariaLabel: 'Dashboard preview',
    label: <span className={MOBILE_LABEL}>Dashboard</span>,
  },
  {
    value: 'pos',
    icon: ScanBarcode,
    ariaLabel: 'POS Billing preview',
    label: <span className={MOBILE_LABEL}>POS Billing</span>,
  },
  {
    value: 'inventory',
    icon: Boxes,
    ariaLabel: 'Inventory preview',
    label: <span className={MOBILE_LABEL}>Inventory</span>,
  },
  {
    value: 'ai',
    icon: LineChart,
    ariaLabel: 'AI Insights preview',
    label: <span className={MOBILE_LABEL}>AI Insights</span>,
  },
];

const TOUR_LABELS: Record<TourKey, string> = {
  dashboard: 'Workspace',
  pos: 'POS Billing',
  inventory: 'Inventory',
  ai: 'AI Insights',
};

const TOUR_DESCRIPTIONS: Record<TourKey, string> = {
  dashboard:
    'Schematic workspace preview: key metrics strip, a revenue and expenses chart, stock monitor, and recent bills.',
  pos: 'Schematic POS preview: barcode field, keyboard shortcut hints, current cart, and bill summary.',
  inventory: 'Schematic inventory preview: stock monitor rows with reorder thresholds and movement history.',
  ai: 'Schematic AI layer preview: demand estimates, an owner approval gate, and an estimates-only notice.',
};

const ENTER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function Bar({ className }: { className: string }) {
  return <span className={`block rounded-[3px] ${className}`} />;
}

function PanelCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-surface border border-line rounded-[8px] ${className}`}>{children}</div>
  );
}

function DashboardPanel() {
  const barPairs = [
    { label: 'Mon', rev: 58, exp: 26 },
    { label: 'Tue', rev: 70, exp: 30 },
    { label: 'Wed', rev: 50, exp: 24 },
    { label: 'Thu', rev: 82, exp: 34 },
    { label: 'Fri', rev: 92, exp: 32 },
    { label: 'Sat', rev: 76, exp: 28 },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 bg-surface border border-line rounded-[8px] divide-x divide-line">
        {[
          { label: 'Total Sales', foot: 'Daily totals', bar: 'w-16 bg-ink/75' },
          { label: 'Net Profit', foot: 'After expenses', bar: 'w-14 bg-positive/70' },
          { label: 'Low Stock', foot: 'Threshold alerts', bar: 'w-12 bg-warning/70' },
        ].map((tile) => (
          <div key={tile.label} className="p-3 space-y-1.5">
            <div className="text-[10px] font-medium text-ink-muted">{tile.label}</div>
            <Bar className={`h-3 ${tile.bar}`} />
            <div className="text-[10px] text-ink-faint">{tile.foot}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <PanelCard className="sm:col-span-7 p-3.5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-semibold text-ink">Revenue &amp; Expenses</span>
            <div className="flex items-center gap-2.5 text-[10px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 bg-sapphire rounded-[2px]" />
                Rev
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 bg-line-strong rounded-[2px]" />
                Exp
              </span>
            </div>
          </div>
          <div className="h-[118px] flex items-end justify-between gap-2 pt-3 border-b border-line">
            {barPairs.map((item, index) => (
              <div key={item.label} className="flex-1 flex items-end justify-center gap-[3px] h-full">
                <m.div
                  className="w-[42%] max-w-[14px] bg-sapphire rounded-t-[2px]"
                  style={{ height: `${item.rev}%`, transformOrigin: 'bottom' }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, delay: index * 0.04, ease: ENTER_EASE }}
                />
                <m.div
                  className="w-[42%] max-w-[14px] bg-line-strong rounded-t-[2px]"
                  style={{ height: `${item.exp}%`, transformOrigin: 'bottom' }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, delay: 0.05 + index * 0.04, ease: ENTER_EASE }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between pt-1.5 text-[10px] font-[var(--font-mono)] text-ink-muted">
            {barPairs.map((item) => (
              <span key={item.label} className="flex-1 text-center">
                {item.label}
              </span>
            ))}
          </div>
        </PanelCard>

        <div className="sm:col-span-5 flex flex-col gap-3">
          <PanelCard className="p-3 space-y-2.5 flex-1">
            <div className="text-[11px] font-semibold text-ink">Stock Monitor</div>
            {[
              { name: 'Low threshold', pct: 30, color: 'bg-warning' },
              { name: 'Out of stock', pct: 10, color: 'bg-danger' },
              { name: 'Healthy stock', pct: 74, color: 'bg-positive' },
            ].map((row, index) => (
              <div key={row.name} className="space-y-1">
                <div className="text-[10px] text-ink-muted">{row.name}</div>
                <div className="h-1.5 w-full bg-rail rounded-full overflow-hidden">
                  <m.div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${row.pct}%`, transformOrigin: 'left' }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.1 + index * 0.06, ease: ENTER_EASE }}
                  />
                </div>
              </div>
            ))}
          </PanelCard>

          <div className="bg-iris-soft border border-iris-border rounded-[8px] p-3">
            <div className="text-[10px] font-semibold text-iris-ink">AI Insights</div>
            <div className="text-[10px] text-ink-soft mt-0.5 leading-snug">
              Owner-approved demand estimates &amp; margin risk checks.
            </div>
          </div>
        </div>
      </div>

      <PanelCard className="overflow-hidden">
        <div className="px-3.5 py-2 bg-surface-muted border-b border-line flex items-center justify-between text-[10px] font-medium text-ink-muted">
          <span>Recent Bills</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-line px-3.5">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="py-2 flex items-center justify-between gap-3">
              <Bar className="h-2 w-16 bg-ink/15" />
              <Bar className="h-2 flex-1 max-w-[120px] bg-rail" />
              <span className="text-[10px] font-medium text-positive">Paid</span>
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

function PosPanel() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
      <div className="sm:col-span-7 space-y-3">
        <PanelCard className="p-3.5 space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-9 rounded-[7px] border border-line bg-surface-muted flex items-center gap-2 px-3">
              <ScanBarcode className="w-3.5 h-3.5 text-ink-muted" />
              <span className="h-2 w-28 bg-line-strong/60 rounded-full" />
            </div>
            <div className="h-9 px-3.5 rounded-[7px] bg-sapphire flex items-center">
              <span className="h-2 w-8 rounded-full bg-surface/80" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-line bg-surface font-[var(--font-mono)] text-[10px] text-ink-soft">
                Enter
              </kbd>
              adds by barcode
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-line bg-surface font-[var(--font-mono)] text-[10px] text-ink-soft">
                Esc
              </kbd>
              clears scan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-line bg-surface font-[var(--font-mono)] text-[10px] text-ink-soft">
                F9
              </kbd>
              jumps to payment
            </span>
          </div>
        </PanelCard>

        <PanelCard className="overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-line flex items-center justify-between">
            <span className="text-[11px] font-semibold text-ink">Current Cart</span>
            <span className="text-[10px] font-[var(--font-mono)] text-ink-muted">units</span>
          </div>
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="px-3.5 py-3 flex items-center justify-between gap-3 border-b border-line last:border-b-0"
            >
              <div className="min-w-0 space-y-1.5">
                <Bar className={`h-2.5 ${idx === 0 ? 'w-32 bg-ink/20' : 'w-24 bg-ink/20'}`} />
                <Bar className="h-2 w-16 bg-rail" />
              </div>
              <div className="inline-flex items-center border border-line rounded-[6px] overflow-hidden shrink-0">
                <span className="w-7 h-7 flex items-center justify-center">
                  <Bar className="h-[2px] w-2.5 bg-ink-muted" />
                </span>
                <Bar className="h-2 w-3 bg-ink/30 mx-1" />
                <span className="w-7 h-7 flex items-center justify-center">
                  <Bar className="h-[2px] w-2.5 bg-ink-muted" />
                </span>
              </div>
              <Bar className="h-2.5 w-14 bg-ink/25 shrink-0" />
            </div>
          ))}
          <div className="px-3.5 py-2.5 bg-surface-muted border-t border-line flex items-center justify-between">
            <Bar className="h-2 w-16 bg-line-strong/70" />
            <Bar className="h-2.5 w-20 bg-ink/30" />
          </div>
        </PanelCard>
      </div>

      <PanelCard className="sm:col-span-5 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-ink">Bill Summary</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-positive">
            <ShieldCheck className="w-3.5 h-3.5" />
            Duplicate-safe
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="h-8 rounded-[6px] bg-ink" />
          <div className="h-8 rounded-[6px] border border-line bg-surface" />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <div className="h-8 rounded-[6px] bg-sapphire" />
          <div className="h-8 rounded-[6px] border border-line bg-surface" />
          <div className="h-8 rounded-[6px] border border-line bg-surface" />
        </div>
        <div className="border-t border-line pt-3 space-y-2">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center justify-between">
              <Bar className="h-2 w-16 bg-line-strong/70" />
              <Bar className="h-2 w-12 bg-ink/20" />
            </div>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-line">
            <span className="text-[11px] font-semibold text-ink">Grand Total</span>
            <Bar className="h-3 w-16 bg-ink/50" />
          </div>
        </div>
        <div className="h-9 rounded-[7px] bg-sapphire flex items-center justify-center">
          <Bar className="h-2 w-32 bg-surface/85" />
        </div>
        <p className="text-[10px] text-ink-muted leading-snug">
          Duplicate bill protection is active for every invoice.
        </p>
      </PanelCard>
    </div>
  );
}

function InventoryPanel() {
  const rows = [
    { pct: 24, tone: 'bg-warning', label: 'Low stock', text: 'text-warning', width: 'w-36' },
    { pct: 6, tone: 'bg-danger', label: 'Out of stock', text: 'text-danger', width: 'w-28' },
    { pct: 82, tone: 'bg-positive', label: 'Healthy', text: 'text-positive', width: 'w-40' },
  ];

  return (
    <div className="space-y-3">
      <PanelCard className="overflow-hidden">
        <div className="px-3.5 py-2.5 bg-surface-muted border-b border-line flex items-center justify-between">
          <span className="text-[11px] font-semibold text-ink">Stock Monitor</span>
          <span className="text-[10px] text-ink-muted">Reorder thresholds</span>
        </div>
        <div className="divide-y divide-line">
          {rows.map((row, index) => (
            <div key={row.label} className="px-3.5 py-3 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <Bar className={`h-2.5 ${row.width} bg-ink/20`} />
                  <Bar className="h-2 w-20 bg-rail" />
                </div>
                <span className={`text-[10px] font-medium ${row.text}`}>{row.label}</span>
              </div>
              <div className="h-1.5 w-full bg-rail rounded-full overflow-hidden">
                <m.div
                  className={`h-full rounded-full ${row.tone}`}
                  style={{ width: `${row.pct}%`, transformOrigin: 'left' }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.5, delay: 0.08 + index * 0.06, ease: ENTER_EASE }}
                />
              </div>
            </div>
          ))}
        </div>
      </PanelCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {['Movement log', 'Manual adjustments'].map((title) => (
          <PanelCard key={title} className="p-3.5 space-y-2.5">
            <div className="text-[11px] font-semibold text-ink">{title}</div>
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="flex items-center justify-between gap-3">
                <Bar className={`h-2 ${idx === 1 ? 'w-24' : 'w-32'} bg-rail`} />
                <Bar className="h-2 w-10 bg-line-strong/60" />
              </div>
            ))}
          </PanelCard>
        ))}
      </div>
    </div>
  );
}

function AiPanel() {
  const forecastBars = [38, 52, 46, 64, 58, 72, 66];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
      <PanelCard className="sm:col-span-7 p-4 space-y-3 border-iris-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[7px] bg-iris-soft border border-iris-border text-iris flex items-center justify-center shrink-0">
            <LineChart className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-[12px] font-semibold text-ink">Demand forecast</div>
            <div className="text-[10px] text-ink-muted">
              Statistical estimate &middot; 7-day and 30-day units
            </div>
          </div>
        </div>
        <div className="flex items-end gap-2 h-24 pt-2">
          {forecastBars.map((height, index) => (
            <m.div
              key={index}
              className="flex-1 rounded-t-[3px] border border-dashed border-iris/45 bg-iris-soft"
              style={{ height: `${height}%`, transformOrigin: 'bottom' }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.45, delay: index * 0.04, ease: ENTER_EASE }}
            />
          ))}
        </div>
        <p className="text-[11px] text-ink-muted leading-relaxed">
          Forecasts appear once sufficient sales history has been recorded.
        </p>
      </PanelCard>

      <div className="sm:col-span-5 space-y-3">
        <div className="bg-iris-soft border border-iris-border rounded-[8px] p-3.5">
          <div className="text-[11px] font-semibold text-iris-ink">Owner approval gate</div>
          <p className="text-[11px] text-ink-soft mt-1 leading-relaxed">
            Recommendations never change prices or stock automatically.
          </p>
          <div className="mt-3 flex items-center gap-1.5">
            <div className="h-7 px-3 rounded-[6px] bg-iris flex items-center">
              <Bar className="h-1.5 w-10 bg-on-ink-muted" />
            </div>
            <div className="h-7 px-3 rounded-[6px] bg-surface border border-iris-border flex items-center">
              <Bar className="h-1.5 w-10 bg-iris-border" />
            </div>
          </div>
        </div>
        <PanelCard className="p-3.5 text-[11px] text-ink-muted leading-relaxed">
          Estimates only — projections never guarantee profit or change prices on their own.
        </PanelCard>
      </div>
    </div>
  );
}

const PANELS: Record<TourKey, ReactNode> = {
  dashboard: <DashboardPanel />,
  pos: <PosPanel />,
  inventory: <InventoryPanel />,
  ai: <AiPanel />,
};

/**
 * Interactive schematic product tour for the RetailIQ hero.
 * Every panel is a non-interactive layout preview so no business figures are
 * invented; live numbers populate inside the authenticated workspace.
 */
export function HeroDashboardPreview() {
  const [tab, setTab] = useState<TourKey>('dashboard');

  return (
    <m.div
      className="w-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3, ease: ENTER_EASE }}
    >
      <div className="bg-surface border border-line rounded-panel overflow-hidden shadow-lift">
        <div className="h-10 bg-surface-muted border-b border-line px-3 sm:px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <RetailIQLogo iconOnly size="sm" />
            <span className="text-[11px] font-medium text-ink whitespace-nowrap">
              RetailIQ Workspace
            </span>
            <span className="text-line-strong" aria-hidden="true">
              /
            </span>
            <span className="text-[11px] text-ink-muted truncate">{TOUR_LABELS[tab]}</span>
          </div>
          <span className="hidden sm:inline font-[var(--font-mono)] text-[10px] font-medium text-ink-muted whitespace-nowrap">
            Layout preview
          </span>
        </div>

        <div className="px-3 py-2.5 bg-surface border-b border-line">
          <SegmentedControl
            options={TOUR_TABS}
            value={tab}
            onChange={setTab}
            ariaLabel="Preview workspace modules"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="bg-canvas p-3 sm:p-4 min-h-[400px]">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              <p className="sr-only">{TOUR_DESCRIPTIONS[tab]}</p>
              <div aria-hidden="true">{PANELS[tab]}</div>
            </m.div>
          </AnimatePresence>
        </div>
      </div>

      <p className="mt-3 text-[12px] text-ink-muted text-center lg:text-left">
        Interface layout preview &mdash; live figures populate automatically from your store
        activity.
      </p>
    </m.div>
  );
}
