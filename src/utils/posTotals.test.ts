import { describe, expect, test } from 'bun:test';
import { computePosTotals } from './posTotals';

describe('computePosTotals', () => {
  test('returns zeros for an empty cart', () => {
    expect(computePosTotals([], '', '')).toEqual({
      subtotal: 0,
      discount: 0,
      taxRate: 0,
      taxableBase: 0,
      taxTotal: 0,
      grandTotal: 0,
    });
  });

  test('applies line totals, bill discount and tax in the documented order', () => {
    const totals = computePosTotals(
      [
        { quantity: 2, unitPrice: 250, discountAmount: 20 },
        { quantity: 1, unitPrice: 100, discountAmount: 0 },
      ],
      '50',
      '18'
    );
    expect(totals.subtotal).toBe(580);
    expect(totals.discount).toBe(50);
    expect(totals.taxableBase).toBe(530);
    expect(totals.taxTotal).toBe(95.4);
    expect(totals.grandTotal).toBe(625.4);
  });

  test('rounds tax and totals to paise', () => {
    const totals = computePosTotals([{ quantity: 3, unitPrice: 99.99, discountAmount: 0 }], '', '18');
    expect(totals.subtotal).toBe(299.97);
    expect(totals.taxTotal).toBe(53.99);
    expect(totals.grandTotal).toBe(353.96);
  });

  test('never lets a discount push the taxable base below zero', () => {
    const totals = computePosTotals([{ quantity: 1, unitPrice: 100, discountAmount: 0 }], '250', '18');
    expect(totals.taxableBase).toBe(0);
    expect(totals.taxTotal).toBe(0);
    expect(totals.grandTotal).toBe(0);
  });

  test('ignores non-numeric and negative discount or tax input', () => {
    const totals = computePosTotals([{ quantity: 1, unitPrice: 100, discountAmount: 0 }], 'abc', '-5');
    expect(totals.discount).toBe(0);
    expect(totals.taxRate).toBe(0);
    expect(totals.grandTotal).toBe(100);
  });
});
