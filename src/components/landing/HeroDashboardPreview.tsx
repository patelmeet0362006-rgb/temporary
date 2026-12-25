import { RetailIQLogo } from '../ui/RetailIQLogo';

/**
 * Architectural workspace preview for the RetailIQ Hero section.
 * Shows layout hierarchy, module structure, and visual balance without fabricating business figures.
 */
export function HeroDashboardPreview() {
  const barPairs = [
    { label: 'Mon', rev: 58, exp: 26 },
    { label: 'Tue', rev: 70, exp: 30 },
    { label: 'Wed', rev: 50, exp: 24 },
    { label: 'Thu', rev: 82, exp: 34 },
    { label: 'Fri', rev: 92, exp: 32 },
    { label: 'Sat', rev: 76, exp: 28 },
  ];

  return (
    <div className="w-full">
      <div className="bg-white border border-[#E2E4E9] rounded-[10px] overflow-hidden shadow-[0_16px_44px_-18px_rgba(22,25,32,0.16)]">
        {/* Clean product header bar */}
        <div className="h-10 bg-[#F8F9FB] border-b border-[#E2E4E9] px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <RetailIQLogo iconOnly size="sm" />
            <span className="text-[11px] font-medium text-[#161920] whitespace-nowrap">
              RetailIQ Workspace
            </span>
            <span className="text-[#CBCFD8]" aria-hidden="true">/</span>
            <span className="text-[11px] text-[#5C6470] truncate">Overview</span>
          </div>
          <span className="font-[var(--font-mono)] text-[10px] font-medium text-[#5C6470] whitespace-nowrap">
            Layout preview
          </span>
        </div>

        {/* Workspace frame */}
        <div className="flex min-h-[320px] sm:min-h-[348px]">
          {/* Tonal sidebar rail */}
          <div className="hidden sm:flex flex-col w-[132px] bg-[#ECEEF2] border-r border-[#E2E4E9] p-3 gap-1 shrink-0">
            <div className="text-[10px] font-medium text-[#5C6470] px-2 pb-1">Navigation</div>
            <div className="px-2 py-1.5 rounded-[5px] bg-white border border-[#E2E4E9] text-[11px] font-medium text-[#161920] shadow-[0_1px_2px_rgba(22,25,32,0.04)] flex items-center gap-1.5">
              <span className="w-[2.5px] h-3 bg-[#254E8A] rounded-full shrink-0" aria-hidden="true" />
              Dashboard
            </div>
            {['POS Billing', 'Products', 'Inventory', 'Customers', 'Purchases', 'Reports'].map(
              (label) => (
                <div key={label} className="px-2 py-1.5 text-[11px] text-[#5C6470] truncate">
                  {label}
                </div>
              )
            )}
            <div className="mt-auto pt-2 border-t border-[#E2E4E9]">
              <div className="px-2 py-1.5 rounded-[5px] bg-[#F4F1FA] border border-[#DED6EE] text-[11px] text-[#5B4394] font-medium">
                AI Insights
              </div>
            </div>
          </div>

          {/* Main preview canvas */}
          <div className="flex-1 p-4 bg-[#F4F5F7] space-y-3 min-w-0">
            {/* Unified KPI strip schematic */}
            <div className="grid grid-cols-3 bg-white border border-[#E2E4E9] rounded-[7px] divide-x divide-[#E2E4E9]">
              <div className="p-3 space-y-1.5">
                <div className="text-[10px] font-medium text-[#5C6470]">Total Sales</div>
                <div className="h-3 w-16 bg-[#161920]/14 rounded-[3px]" aria-hidden="true" />
                <div className="text-[10px] text-[#7E8794]">Daily totals</div>
              </div>
              <div className="p-3 space-y-1.5">
                <div className="text-[10px] font-medium text-[#5C6470]">Net Profit</div>
                <div className="h-3 w-14 bg-[#166534]/22 rounded-[3px]" aria-hidden="true" />
                <div className="text-[10px] text-[#7E8794]">After expenses</div>
              </div>
              <div className="p-3 space-y-1.5">
                <div className="text-[10px] font-medium text-[#5C6470]">Low Stock</div>
                <div className="h-3 w-12 bg-[#A16207]/28 rounded-[3px]" aria-hidden="true" />
                <div className="text-[10px] text-[#7E8794]">Threshold alerts</div>
              </div>
            </div>

            {/* Chart + Stock & AI row */}
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-7 bg-white border border-[#E2E4E9] rounded-[7px] p-3.5 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-semibold text-[#161920]">
                    Revenue &amp; Expenses
                  </span>
                  <div className="flex items-center gap-2.5 text-[10px] text-[#5C6470]">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 bg-[#254E8A] rounded-[2px]" />
                      Rev
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 bg-[#94A3B8] rounded-[2px]" />
                      Exp
                    </span>
                  </div>
                </div>
                <div className="h-[118px] flex items-end justify-between gap-2 pt-3 border-b border-[#E2E4E9]">
                  {barPairs.map((item) => (
                    <div
                      key={item.label}
                      className="flex-1 flex items-end justify-center gap-[3px] h-full"
                    >
                      <div
                        className="w-[42%] max-w-[14px] bg-[#254E8A] rounded-t-[2px]"
                        style={{ height: `${item.rev}%` }}
                      />
                      <div
                        className="w-[42%] max-w-[14px] bg-[#94A3B8]/80 rounded-t-[2px]"
                        style={{ height: `${item.exp}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-1.5 text-[10px] font-[var(--font-mono)] text-[#5C6470]">
                  {barPairs.map((item) => (
                    <span key={item.label} className="flex-1 text-center">
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="col-span-5 flex flex-col gap-3">
                <div className="bg-white border border-[#E2E4E9] rounded-[7px] p-3 space-y-2.5 flex-1">
                  <div className="text-[11px] font-semibold text-[#161920]">Stock Monitor</div>
                  {[
                    { name: 'Low threshold', pct: 30, color: 'bg-[#A16207]' },
                    { name: 'Out of stock', pct: 10, color: 'bg-[#B42318]' },
                    { name: 'Healthy stock', pct: 74, color: 'bg-[#166534]' },
                  ].map((row) => (
                    <div key={row.name} className="space-y-1">
                      <div className="text-[10px] text-[#5C6470]">{row.name}</div>
                      <div className="h-1.5 w-full bg-[#ECEEF2] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${row.color}`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-[#F4F1FA] border border-[#DED6EE] rounded-[7px] p-3">
                  <div className="text-[10px] font-semibold text-[#5B4394]">AI Insights</div>
                  <div className="text-[10px] text-[#4A357A] mt-0.5 leading-snug">
                    Owner-approved demand estimates &amp; margin risk checks.
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Ledger schematic */}
            <div className="bg-white border border-[#E2E4E9] rounded-[7px] overflow-hidden">
              <div className="px-3.5 py-2 bg-[#F8F9FB] border-b border-[#E2E4E9] flex items-center justify-between text-[10px] font-medium text-[#5C6470]">
                <span>Recent Bills</span>
                <span>Status</span>
              </div>
              <div className="divide-y divide-[#ECEEF2] px-3.5">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between gap-3">
                    <span className="h-2 w-16 bg-[#161920]/14 rounded-full" aria-hidden="true" />
                    <span className="h-2 flex-1 max-w-[120px] bg-[#ECEEF2] rounded-full" aria-hidden="true" />
                    <span className="text-[10px] font-medium text-[#166534]">Paid</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[12px] text-[#5C6470] text-center lg:text-left">
        Interface layout preview &mdash; live figures populate automatically from your store activity.
      </p>
    </div>
  );
}
