import { BillEntry, PaymentDestination } from "../types/bill.types";

export function getActivePaymentMethods(
  methods?: PaymentDestination[],
): PaymentDestination[] {
  if (!Array.isArray(methods)) return [];
  return methods.filter(
    (m) =>
      m.accountNumber.trim().length > 0 ||
      m.providerLabel.trim().length > 0 ||
      m.accountHolder.trim().length > 0,
  );
}

/**
 * Checks whether a single payment destination satisfies required fields:
 * - Account / phone number is non-empty
 * - Bank name (for bank_transfer) or custom method name (for other) is non-empty
 */
export function isSinglePaymentDestinationValid(
  dest?: PaymentDestination | null,
): boolean {
  if (!dest) return false;
  if (dest.accountNumber.trim().length === 0) return false;
  if (
    (dest.provider === "bank_transfer" || dest.provider === "other") &&
    dest.providerLabel.trim().length === 0
  ) {
    return false;
  }
  return true;
}

/**
 * Checks whether an optional payment destination slot has zero user-entered text
 * and zero bill selections.
 */
export function isPaymentDestinationEmpty(dest: PaymentDestination): boolean {
  return (
    dest.accountNumber.trim().length === 0 &&
    dest.providerLabel.trim().length === 0 &&
    dest.accountHolder.trim().length === 0 &&
    (dest.billIds?.length ?? 0) === 0 &&
    (dest.note ?? "").trim().length === 0
  );
}

/**
 * Formats selected bills on a payment destination into readable badges
 * (e.g. "Tagihan 1: Makan Siang, Tagihan 2: Kopi"), preserving bill order.
 * Falls back to legacy `dest.note` when no structured `billIds` are present.
 */
export function formatAssignedBillsLabel(
  dest: PaymentDestination,
  bills: BillEntry[],
  formatBillBadge: (idx: number) => string,
): string {
  const selectedIds = new Set(dest.billIds ?? []);
  if (selectedIds.size > 0 && bills.length > 0) {
    const labels: string[] = [];
    bills.forEach((bill, idx) => {
      if (selectedIds.has(bill.id)) {
        const name = bill.billName.trim();
        labels.push(
          name ? `${formatBillBadge(idx + 1)}: ${name}` : formatBillBadge(idx + 1),
        );
      }
    });
    if (labels.length > 0) {
      return labels.join(", ");
    }
  }
  return (dest.note ?? "").trim();
}

/**
 * Merges identical payment destinations (same provider, bank/custom label,
 * account number, and account holder) while unioning their `billIds` cleanly.
 */
export function deduplicatePaymentMethods(
  methods: PaymentDestination[],
  validBillIds?: Set<string>,
): PaymentDestination[] {
  const mergedMap = new Map<string, PaymentDestination>();

  for (const dest of methods) {
    const key = [
      dest.provider,
      dest.providerLabel.trim().toLowerCase(),
      dest.accountNumber.trim().toLowerCase(),
      dest.accountHolder.trim().toLowerCase(),
    ].join("|");

    const filteredBillIds = (dest.billIds ?? []).filter((id) =>
      validBillIds ? validBillIds.has(id) : true,
    );

    const existing = mergedMap.get(key);
    if (!existing) {
      mergedMap.set(key, {
        ...dest,
        billIds: Array.from(new Set(filteredBillIds)),
      });
    } else {
      const mergedBillIds = Array.from(
        new Set([...(existing.billIds ?? []), ...filteredBillIds]),
      );
      const mergedNote =
        (existing.note ?? "").trim() || (dest.note ?? "").trim();
      mergedMap.set(key, {
        ...existing,
        billIds: mergedBillIds,
        note: mergedNote,
      });
    }
  }

  return Array.from(mergedMap.values());
}

export function getValidPaymentMethods(
  methods?: PaymentDestination[],
): PaymentDestination[] {
  if (!Array.isArray(methods)) return [];
  return methods.filter((m) => isSinglePaymentDestinationValid(m));
}

/**
 * Validates that at least 1 payment destination is properly configured.
 */
export function isPaymentDestinationValid(
  methods?: PaymentDestination[],
): boolean {
  return getValidPaymentMethods(methods).length >= 1;
}

export function formatPaymentMethodTitle(
  dest: PaymentDestination,
  labels: { bankTransfer: string; other: string },
): string {
  const custom = dest.providerLabel.trim();
  switch (dest.provider) {
    case "bank_transfer":
      return custom ? `${labels.bankTransfer} — ${custom}` : labels.bankTransfer;
    case "gopay":
      return "GoPay";
    case "ovo":
      return "OVO";
    case "dana":
      return "DANA";
    case "shopeepay":
      return "ShopeePay";
    case "linkaja":
      return "LinkAja";
    case "other":
    default:
      return custom || labels.other;
  }
}
