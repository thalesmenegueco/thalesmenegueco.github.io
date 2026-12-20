/**
 * Angular's number input supplies numbers (or null when cleared), while
 * text-based callers may supply a decimal string using either separator.
 */
export function parseAppliedAnswer(value: number | string | null): number | null {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const parsed = Number(raw.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}
