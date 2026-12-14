import { BillEntry, PaymentDestination } from "../../../shared/types/bill.types";

/**
 * Removes a bill and scrubs its ID from any payment destination assignments.
 */
export function removeBillFromSession(
  bills: BillEntry[],
  paymentMethods: PaymentDestination[],
  billId: string,
): { bills: BillEntry[]; paymentMethods: PaymentDestination[] } {
  const nextBills = bills.filter((b) => b.id !== billId);
  const nextPayments = paymentMethods.map((pm) => ({
    ...pm,
    billIds: (pm.billIds ?? []).filter((id) => id !== billId),
  }));
  return { bills: nextBills, paymentMethods: nextPayments };
}
