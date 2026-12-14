export { formatBillDate } from "./date";
export { getMemberInitials, slugifyBillName } from "./string";

const idNumberFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const EPSILON = 1e-9;

function normalizeZero(value: number): number {
  if (!Number.isFinite(value) || Math.abs(value) < EPSILON) {
    return 0;
  }
  return value;
}

/**
 * Formats a numeric Rupiah value using Indonesian locale separators
 * (dots for thousands, comma for up to 2 decimal places only when fractional values exist).
 * Internal IEEE-754 floating-point values are never mutated or pre-rounded.
 */
export function formatNumberID(value: number): string {
  const clean = normalizeZero(value);
  return idNumberFormatter.format(clean);
}

/**
 * Formats a numeric value as Indonesian Rupiah (e.g., "Rp 198.000", "Rp 33.333,33", "-Rp 7.000").
 */
export function formatRupiah(value: number): string {
  const clean = normalizeZero(value);
  if (clean < 0) {
    return `-Rp ${idNumberFormatter.format(Math.abs(clean))}`;
  }
  return `Rp ${idNumberFormatter.format(clean)}`;
}

/**
 * Formats a numeric adjustment with explicit leading sign ("+Rp 7.000", "-Rp 7.000", "Rp 0").
 */
export function formatSignedRupiah(value: number): string {
  const clean = normalizeZero(value);
  if (clean > 0) {
    return `+Rp ${idNumberFormatter.format(clean)}`;
  }
  if (clean < 0) {
    return `-Rp ${idNumberFormatter.format(Math.abs(clean))}`;
  }
  return "Rp 0";
}

/**
 * Formats a numeric input value for text boxes without the "Rp " prefix.
 * Returns an empty string for 0 so placeholders remain visible.
 */
export function formatNominalInput(value: number): string {
  const clean = normalizeZero(value);
  if (clean <= 0) return "";
  return idNumberFormatter.format(clean);
}

/**
 * Parses a user-entered Rupiah string (e.g., "120.000", "Rp 35.000", "120000") into a number.
 */
export function parseNominalInput(raw: string): number {
  const digitsOnly = raw.replace(/[^0-9]/g, "");
  if (!digitsOnly) return 0;
  const parsed = Number.parseInt(digitsOnly, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
}

/**
 * Formats a share percentage for subtle secondary metadata (e.g., "38.9%").
 */
export function formatSharePercent(weight: number): string {
  const pct = normalizeZero(weight * 100);
  return `${Number(pct.toFixed(1))}%`;
}
