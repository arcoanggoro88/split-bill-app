import { BillItem } from "../../../shared/types/bill.types";

export type BillDetailsError = "NAME_REQUIRED" | "TOTAL_REQUIRED" | null;

export type BillItemsValidationError =
  | { code: "NO_ITEMS" }
  | { code: "MISSING_NAME"; index: number }
  | { code: "MISSING_PRICE"; name: string }
  | { code: "MISSING_MEMBERS"; name: string }
  | null;

export function validateBillDetails(
  billName: string,
  referenceTotal: number,
): BillDetailsError {
  if (billName.trim().length === 0) return "NAME_REQUIRED";
  if (referenceTotal <= 0) return "TOTAL_REQUIRED";
  return null;
}

export function validateBillItems(
  items: BillItem[],
  validMemberIdSet: Set<string>,
): BillItemsValidationError {
  if (items.length === 0) {
    return { code: "NO_ITEMS" };
  }

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const trimmedName = item.name.trim();
    if (!trimmedName) {
      return { code: "MISSING_NAME", index: i + 1 };
    }
    if (item.price <= 0) {
      return { code: "MISSING_PRICE", name: trimmedName };
    }
    const hasAssignedMember = item.assignedMemberIds.some((id) =>
      validMemberIdSet.has(id),
    );
    if (!hasAssignedMember) {
      return { code: "MISSING_MEMBERS", name: trimmedName };
    }
  }

  return null;
}
