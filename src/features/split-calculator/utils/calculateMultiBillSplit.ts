import {
  AggregatedMemberSummary,
  BillEntry,
  Member,
  MemberMultiBillShare,
  MultiBillCalculationResult,
  SingleBillResult,
} from '../../../shared/types/bill.types';
import { getMemberInitials } from '../../../shared/utils/string';
import { MULTI_BILL_RECONCILE_EPSILON } from '../constants/splitConfig';
import { calculateSplit } from './calculateSplit';

/**
 * Computes exact unrounded splits for every bill in the session and aggregates
 * combined totals per member across all bills.
 */
export function calculateMultiBillSplit(
  members: Member[],
  bills: BillEntry[]
): MultiBillCalculationResult {
  const billResults: SingleBillResult[] = bills.map((bill) => ({
    bill,
    calculation: calculateSplit({
      mode: bill.splitMode,
      referenceTotal: bill.referenceTotal,
      members,
      assignedMemberIds: bill.assignedMemberIds,
      items: bill.items,
      components: bill.components,
    }),
  }));

  const referenceTotal = billResults.reduce(
    (sum, entry) => sum + entry.calculation.referenceTotal,
    0
  );
  const grandTotal = billResults.reduce(
    (sum, entry) => sum + entry.calculation.grandTotal,
    0
  );
  const reconciliationDiff = grandTotal - referenceTotal;
  const isReconciled = Math.abs(reconciliationDiff) < MULTI_BILL_RECONCILE_EPSILON;
  const isMultiBill = bills.length > 1;

  const memberSummaries: AggregatedMemberSummary[] = members.map((member) => {
    const billShares: MemberMultiBillShare[] = [];
    let totalAmount = 0;

    for (const { bill, calculation } of billResults) {
      const found = calculation.memberBreakdowns.find(
        (b) => b.memberId === member.id
      );
      if (found) {
        if (isMultiBill && bill.splitMode === 'equal' && found.weight === 0) {
          continue;
        }
        totalAmount += found.finalTotal;
        billShares.push({
          billId: bill.id,
          billName: bill.billName,
          mode: bill.splitMode,
          breakdown: found,
        });
      }
    }

    return {
      memberId: member.id,
      memberName: member.name,
      initials: getMemberInitials(member.name),
      totalAmount,
      billShares,
    };
  });

  return {
    billResults,
    memberSummaries,
    referenceTotal,
    grandTotal,
    reconciliationDiff,
    isReconciled,
  };
}
