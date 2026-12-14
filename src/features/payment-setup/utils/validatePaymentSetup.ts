import { BillEntry, PaymentDestination } from "../../../shared/types/bill.types";
import {
  deduplicatePaymentMethods,
  isPaymentDestinationEmpty,
  isSinglePaymentDestinationValid,
} from "../../../shared/utils/paymentMethods";
import { getAssignedBillIdSet } from "./paymentBillAssignment";

export type PaymentValidationError =
  | "PRIMARY_REQUIRED"
  | "BILL_SELECTION_REQUIRED"
  | "INCOMPLETE_OPTIONAL"
  | "UNASSIGNED_BILLS"
  | null;

export function validateAndNormalizePaymentDestinations(
  destinations: PaymentDestination[],
  bills: BillEntry[],
  validBillIdSet: Set<string>,
):
  | { ok: true; destinations: PaymentDestination[] }
  | { ok: false; error: Exclude<PaymentValidationError, null> } {
  const primary = destinations[0];
  if (!isSinglePaymentDestinationValid(primary)) {
    return { ok: false, error: "PRIMARY_REQUIRED" };
  }

  const primaryBillIds = (primary.billIds ?? []).filter((id) =>
    validBillIdSet.has(id),
  );
  if (bills.length > 0 && primaryBillIds.length === 0) {
    return { ok: false, error: "BILL_SELECTION_REQUIRED" };
  }

  const optionals = destinations.slice(1);
  for (const opt of optionals) {
    if (!isPaymentDestinationEmpty(opt)) {
      if (!isSinglePaymentDestinationValid(opt)) {
        return { ok: false, error: "INCOMPLETE_OPTIONAL" };
      }
      const optBillIds = (opt.billIds ?? []).filter((id) =>
        validBillIdSet.has(id),
      );
      if (bills.length > 0 && optBillIds.length === 0) {
        return { ok: false, error: "BILL_SELECTION_REQUIRED" };
      }
    }
  }

  const nonEmpty = [
    primary,
    ...optionals.filter((opt) => !isPaymentDestinationEmpty(opt)),
  ];

  const assignedAcrossFinal = getAssignedBillIdSet(nonEmpty, validBillIdSet);
  if (bills.length > 0 && bills.some((b) => !assignedAcrossFinal.has(b.id))) {
    return { ok: false, error: "UNASSIGNED_BILLS" };
  }

  return {
    ok: true,
    destinations: deduplicatePaymentMethods(nonEmpty, validBillIdSet),
  };
}
