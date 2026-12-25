import { describe, expect, test } from 'bun:test';
import { generateUniqueEan13 } from './barcode';

function isValidEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;
  let sum = 0;
  for (let index = 0; index < 12; index += 1) {
    const digit = Number(code[index]);
    sum += index % 2 === 0 ? digit : digit * 3;
  }
  const expected = (10 - (sum % 10)) % 10;
  return Number(code[12]) === expected;
}

describe('generateUniqueEan13', () => {
  test('creates a valid in-store EAN-13 code', () => {
    const code = generateUniqueEan13([]);
    expect(code).toHaveLength(13);
    expect(code.startsWith('200')).toBe(true);
    expect(isValidEan13(code)).toBe(true);
  });

  test('never repeats a code within one batch', () => {
    const codes = new Set<string>();
    for (let index = 0; index < 200; index += 1) {
      codes.add(generateUniqueEan13(codes));
    }
    expect(codes.size).toBe(200);
    expect([...codes].every(isValidEan13)).toBe(true);
  });

  test('skips codes that already exist in the catalog', () => {
    const taken = new Set<string>();
    const first = generateUniqueEan13(taken);
    taken.add(first);
    const second = generateUniqueEan13(taken);
    expect(second).not.toBe(first);
    expect(isValidEan13(second)).toBe(true);
  });
});
