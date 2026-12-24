import { DEFAULT_RECEIPT_COMPONENTS } from "../constants/defaults";
import { SCREEN_ORDER } from "../constants/storage";
import {
  BillEntry,
  PaymentDestination,
  ReceiptComponents,
  SplitSessionState,
} from "../types/bill.types";
import { generateId } from "./id";

export function createReceiptComponents(): ReceiptComponents {
  return {
    ...DEFAULT_RECEIPT_COMPONENTS,
    tax: { ...DEFAULT_RECEIPT_COMPONENTS.tax },
    serviceFee: { ...DEFAULT_RECEIPT_COMPONENTS.serviceFee },
    globalDiscount: { ...DEFAULT_RECEIPT_COMPONENTS.globalDiscount },
    deliveryFee: { ...DEFAULT_RECEIPT_COMPONENTS.deliveryFee },
    customComponents: [],
  };
}

/**
 * Static deterministic fallback draft used when `session.activeDraft` is null.
 * Avoids impure `Date.now()` / `Math.random()` allocations during render or SSR.
 */
export const EMPTY_DRAFT_FALLBACK: BillEntry = {
  id: "draft-empty",
  billName: "",
  referenceTotal: 0,
  splitMode: "equal",
  assignedMemberIds: undefined,
  items: [],
  components: DEFAULT_RECEIPT_COMPONENTS,
  receiptImage: null,
  createdAt: 0,
};

export function createEmptyBillEntry(
  idPrefix = "bill",
  defaultMemberIds?: string[],
): BillEntry {
  return {
    id: generateId(idPrefix),
    billName: "",
    referenceTotal: 0,
    splitMode: "equal",
    assignedMemberIds: defaultMemberIds ? [...defaultMemberIds] : undefined,
    items: [],
    components: createReceiptComponents(),
    receiptImage: null,
    createdAt: Date.now(),
  };
}

export function createEmptyPaymentDestination(
  id?: string,
  defaultBillIds?: string[],
): PaymentDestination {
  return {
    id: id ?? generateId("pay"),
    provider: "bank_transfer",
    providerLabel: "",
    accountNumber: "",
    accountHolder: "",
    billIds: defaultBillIds ? [...defaultBillIds] : [],
    note: "",
  };
}

export function createInitialSessionState(): SplitSessionState {
  return {
    screen: "home",
    members: [],
    bills: [],
    activeDraft: null,
    editingBillId: null,
    paymentMethods: [],
    paymentInfo: "",
    confirmedAt: null,
  };
}

export function isValidSessionShape(raw: unknown): raw is SplitSessionState {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Partial<SplitSessionState>;
  return (
    typeof candidate.screen === "string" &&
    candidate.screen in SCREEN_ORDER &&
    Array.isArray(candidate.members) &&
    Array.isArray(candidate.bills) &&
    Array.isArray(candidate.paymentMethods)
  );
}

export function cloneBillEntry(bill: BillEntry): BillEntry {
  if (typeof structuredClone === "function") {
    return structuredClone(bill);
  }
  return JSON.parse(JSON.stringify(bill)) as BillEntry;
}

export function hasBillDraftContent(draft: BillEntry | null): boolean {
  if (!draft) return false;
  return (
    draft.billName.trim().length > 0 ||
    draft.referenceTotal > 0 ||
    draft.items.length > 0 ||
    Boolean(draft.receiptImage)
  );
}

/**
 * Strips base64 receipt images from session state purely as a storage-quota fallback
 * so members, bills, and items still persist when localStorage is full.
 */
export function stripSessionReceiptImages(
  session: SplitSessionState,
): SplitSessionState {
  return {
    ...session,
    bills: session.bills.map((bill) =>
      bill.receiptImage ? { ...bill, receiptImage: null } : bill,
    ),
    activeDraft: session.activeDraft?.receiptImage
      ? { ...session.activeDraft, receiptImage: null }
      : session.activeDraft,
  };
}
