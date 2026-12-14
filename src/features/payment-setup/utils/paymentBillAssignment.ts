import { BillEntry, PaymentDestination } from "../../../shared/types/bill.types";

/**
 * Toggles a bill assignment on a specific payment destination while ensuring
 * activating a bill on one destination unassigns it from other destinations.
 */
export function toggleBillForDestination(
  destinations: PaymentDestination[],
  destIndex: number,
  billId: string,
  validBillIdSet: Set<string>,
): PaymentDestination[] {
  const target = destinations[destIndex];
  if (!target) return destinations;

  const currentIds = (target.billIds ?? []).filter((id) =>
    validBillIdSet.has(id),
  );
  const isCurrentlySelected = currentIds.includes(billId);

  return destinations.map((dest, idx) => {
    const cleanIds = (dest.billIds ?? []).filter((id) =>
      validBillIdSet.has(id),
    );
    if (idx === destIndex) {
      const updatedIds = isCurrentlySelected
        ? cleanIds.filter((id) => id !== billId)
        : [...cleanIds, billId];
      return { ...dest, billIds: updatedIds, note: "" };
    }
    if (!isCurrentlySelected && cleanIds.includes(billId)) {
      return {
        ...dest,
        billIds: cleanIds.filter((id) => id !== billId),
        note: "",
      };
    }
    return dest;
  });
}

/**
 * Toggles selecting/deselecting every bill for a specific destination.
 */
export function toggleAllBillsForDestination(
  destinations: PaymentDestination[],
  destIndex: number,
  bills: BillEntry[],
  validBillIdSet: Set<string>,
): PaymentDestination[] {
  const target = destinations[destIndex];
  if (!target) return destinations;

  const allIds = bills.map((b) => b.id);
  const currentIds = (target.billIds ?? []).filter((id) =>
    validBillIdSet.has(id),
  );
  const allSelected =
    allIds.length > 0 && allIds.every((id) => currentIds.includes(id));

  return destinations.map((dest, idx) => {
    if (idx === destIndex) {
      return { ...dest, billIds: allSelected ? [] : allIds, note: "" };
    }
    if (!allSelected) {
      return { ...dest, billIds: [], note: "" };
    }
    return dest;
  });
}

export function getAssignedBillIdSet(
  destinations: PaymentDestination[],
  validBillIdSet: Set<string>,
): Set<string> {
  return new Set(
    destinations.flatMap((d) =>
      (d.billIds ?? []).filter((id) => validBillIdSet.has(id)),
    ),
  );
}
