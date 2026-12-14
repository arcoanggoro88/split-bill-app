import { Translations } from "../../../app/i18n/types";
import {
  MultiBillCalculationResult,
  PaymentDestination,
  SingleBillResult,
  SplitSessionState,
} from "../../../shared/types/bill.types";
import {
  deduplicatePaymentMethods,
  getActivePaymentMethods,
} from "../../../shared/utils/paymentMethods";

export interface SummaryViewModel {
  validBillIdSet: Set<string>;
  activePaymentMethods: PaymentDestination[];
  trimmedPaymentNote: string;
  hasPaymentSection: boolean;
  isSingleBill: boolean;
  singleResult: SingleBillResult | null;
  singleEqualActiveCount: number;
  exportFileTitle: string;
  heroTitle: string;
}

/**
 * Shared view-model derivation for both Summary screen cards and export receipt card.
 */
export function deriveSummaryViewModel(
  session: SplitSessionState,
  summary: MultiBillCalculationResult,
  t: Translations,
): SummaryViewModel {
  const validBillIdSet = new Set(session.bills.map((b) => b.id));
  const activePaymentMethods = deduplicatePaymentMethods(
    getActivePaymentMethods(session.paymentMethods),
    validBillIdSet,
  );
  const trimmedPaymentNote = session.paymentInfo.trim();
  const hasPaymentSection =
    activePaymentMethods.length > 0 || trimmedPaymentNote.length > 0;

  const isSingleBill = summary.billResults.length === 1;
  const singleResult = isSingleBill ? summary.billResults[0] : null;
  const singleEqualActiveCount =
    singleResult && singleResult.calculation.mode === "equal"
      ? singleResult.calculation.memberBreakdowns.filter((m) => m.weight > 0)
          .length
      : 0;
  const exportFileTitle = singleResult
    ? singleResult.bill.billName.trim()
    : `splitz-${summary.billResults.length}-bills`;
  const heroTitle = singleResult
    ? singleResult.bill.billName.trim()
    : t.summary.multiBillTitle(summary.billResults.length);

  return {
    validBillIdSet,
    activePaymentMethods,
    trimmedPaymentNote,
    hasPaymentSection,
    isSingleBill,
    singleResult,
    singleEqualActiveCount,
    exportFileTitle,
    heroTitle,
  };
}
