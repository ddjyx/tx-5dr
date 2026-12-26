/** Current bindings omit the 77-bit message type. Only trust explicit 3-bit fields. */
export function freeTextMarker(row: object): { isFreeText?: boolean } {
  if (!('i3' in row) || !isThreeBit(row.i3)) return {};
  if (row.i3 !== 0) return { isFreeText: false };
  if (!('n3' in row) || !isThreeBit(row.n3)) return {};
  return { isFreeText: row.n3 === 0 };
}

function isThreeBit(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 7;
}
