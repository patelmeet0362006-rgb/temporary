import { MOVEMENT_TYPE_LABELS, type StockMovement } from '../../types/inventory';

interface MovementsTableProps {
  movements: StockMovement[];
  hasActiveFilters: boolean;
  onResetFilters?: () => void;
}

export function MovementsTable({
  movements,
  hasActiveFilters,
  onResetFilters,
}: MovementsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[840px]">
        <thead>
          <tr className="bg-[#F4F5F7] border-b border-[#E2E4E9] text-[12px] font-medium text-[#5C6470]">
            <th scope="col" className="py-2.5 px-5 whitespace-nowrap">Date</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">Product / SKU</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">Movement Type</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Change</th>
            <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Before &rarr; After</th>
            <th scope="col" className="py-2.5 px-3 whitespace-nowrap">Reason / Reference</th>
            <th scope="col" className="py-2.5 px-5 whitespace-nowrap">Recorded By</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E4E9] text-[13px]">
          {movements.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-12 px-5 text-center text-[#5C6470]">
                {hasActiveFilters ? (
                  <>
                    No stock movements match your current filters.{' '}
                    {onResetFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="text-[#254E8A] font-medium hover:underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    )}
                  </>
                ) : (
                  'No stock movements recorded yet.'
                )}
              </td>
            </tr>
          ) : (
            movements.map((mv) => {
              const isPositive = mv.quantityDelta >= 0;
              return (
                <tr key={mv.id} className="h-[52px] hover:bg-[#F8F9FB] transition-colors">
                  <td className="py-2.5 px-5 font-[var(--font-mono)] text-[12px] text-[#5C6470] tabular-nums whitespace-nowrap">
                    {mv.createdAt}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-[#161920] leading-tight">{mv.productName}</div>
                    <div className="font-[var(--font-mono)] text-[11px] text-[#5C6470] mt-0.5">
                      {mv.sku}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#343942] whitespace-nowrap">
                    {MOVEMENT_TYPE_LABELS[mv.type]}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-[var(--font-mono)] font-medium tabular-nums whitespace-nowrap ${
                      isPositive ? 'text-[#166534]' : 'text-[#B42318]'
                    }`}
                  >
                    {isPositive ? `+${mv.quantityDelta}` : mv.quantityDelta}
                  </td>
                  <td className="py-2.5 px-3 text-right font-[var(--font-mono)] text-[12px] text-[#5C6470] tabular-nums whitespace-nowrap">
                    {mv.stockBefore} &rarr;{' '}
                    <span className="font-medium text-[#161920]">{mv.stockAfter}</span>
                  </td>
                  <td className="py-2.5 px-3 text-[#343942] max-w-[260px]">
                    <div className="truncate">{mv.reason}</div>
                    {mv.referenceId && (
                      <div className="font-[var(--font-mono)] text-[11px] text-[#5C6470] mt-0.5">
                        Ref: {mv.referenceId}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-5 text-[#5C6470] whitespace-nowrap">
                    {mv.recordedBy}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
