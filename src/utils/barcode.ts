/**
 * EAN-13 check digit for the first 12 digits.
 */
function ean13CheckDigit(firstTwelve: string): string {
  let sum = 0;
  for (let index = 0; index < 12; index += 1) {
    const digit = Number(firstTwelve[index]);
    sum += index % 2 === 0 ? digit : digit * 3;
  }
  return String((10 - (sum % 10)) % 10);
}

/**
 * Generates a unique in-store EAN-13 barcode. The GS1 prefix 200 is reserved
 * for internal / in-store numbering, so generated codes never collide with
 * retail manufacturer barcodes. Uniqueness is checked against the provided
 * codes; the database unique constraint remains the final authority.
 */
export function generateUniqueEan13(existingBarcodes: Iterable<string>): string {
  const taken = new Set(existingBarcodes);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    const randomDigits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
    const body = `200${randomDigits}`;
    const candidate = `${body}${ean13CheckDigit(body)}`;
    if (!taken.has(candidate)) return candidate;
  }

  const timeBody = `200${String(Date.now()).slice(-9).padStart(9, '0')}`;
  const timeCandidate = `${timeBody}${ean13CheckDigit(timeBody)}`;
  if (!taken.has(timeCandidate)) return timeCandidate;

  throw new Error('Unable to generate a unique barcode. Enter one manually.');
}
