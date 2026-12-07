const idNumberFormatter = new Intl.NumberFormat('id-ID', {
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
  return 'Rp 0';
}

/**
 * Formats a numeric input value for text boxes without the "Rp " prefix.
 * Returns an empty string for 0 so placeholders remain visible.
 */
export function formatNominalInput(value: number): string {
  const clean = normalizeZero(value);
  if (clean <= 0) return '';
  return idNumberFormatter.format(clean);
}

/**
 * Parses a user-entered Rupiah string (e.g., "120.000", "Rp 35.000", "120000") into a number.
 */
export function parseNominalInput(raw: string): number {
  const digitsOnly = raw.replace(/[^0-9]/g, '');
  if (!digitsOnly) return 0;
  const parsed = Number.parseInt(digitsOnly, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
}

/**
 * Derives clean 2-character typographic initials for a member avatar (no emojis).
 */
export function getMemberInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '??';
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

/**
 * Slugifies a bill name for clean PNG filenames (e.g., "splitz-friday-ramen-night.png").
 */
export function slugifyBillName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'bill-summary';
}

/**
 * Formats a share percentage for subtle secondary metadata (e.g., "38.9%").
 */
export function formatSharePercent(weight: number): string {
  const pct = normalizeZero(weight * 100);
  return `${Number(pct.toFixed(1))}%`;
}

/**
 * Formats a timestamp cleanly for display on summary screens and exports.
 */
export function formatBillDate(timestamp: number | null, lang: 'id' | 'en'): string {
  const date = new Date(timestamp ?? Date.now());
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
