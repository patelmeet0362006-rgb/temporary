export interface PosTotalsInputLine {
  quantity: number;
  unitPrice: number;
  discountAmount: number;
}

export interface PosBillTotals {
  subtotal: number;
  discount: number;
  taxRate: number;
  taxableBase: number;
  taxTotal: number;
  grandTotal: number;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Computes the on-screen POS bill preview. The FastAPI backend recomputes
 * every total from stored prices before persisting a sale — this keeps the
 * cashier's live summary consistent with that server-side calculation.
 */
export function computePosTotals(
  lines: readonly PosTotalsInputLine[],
  billDiscountInput: string,
  taxRateInput: string
): PosBillTotals {
  const rawSubtotal = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice - line.discountAmount,
    0
  );
  const subtotal = roundCurrency(Math.max(0, rawSubtotal));
  const discount = Math.max(0, Number(billDiscountInput) || 0);
  const taxRate = Math.max(0, Number(taxRateInput) || 0);
  const taxableBase = roundCurrency(Math.max(0, subtotal - discount));
  const taxTotal = roundCurrency((taxableBase * taxRate) / 100);
  const grandTotal = roundCurrency(taxableBase + taxTotal);

  return { subtotal, discount, taxRate, taxableBase, taxTotal, grandTotal };
}
