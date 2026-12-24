export type Language = "id" | "en";

export type WizardStep = 1 | 2 | 3;

export type AppScreen =
  | "home"
  | "members"
  | "bills"
  | "scan-receipt"
  | "bill-editor"
  | "payment"
  | "summary";

export type SplitMode = "equal" | "itemized";

export type PaymentProvider =
  | "bank_transfer"
  | "gopay"
  | "ovo"
  | "dana"
  | "shopeepay"
  | "linkaja"
  | "other";

export interface PaymentDestination {
  id: string;
  provider: PaymentProvider;
  providerLabel: string;
  accountNumber: string;
  accountHolder: string;
  billIds?: string[];
  note?: string;
}

export interface Member {
  id: string;
  name: string;
}

export interface BillSubItem {
  id: string;
  name: string;
  price: number;
}

export type ItemShareMode = "equal" | "percent" | "amount";

export interface BillItem {
  id: string;
  name: string;
  price: number;
  discount: number;
  subItems?: BillSubItem[];
  /** How the net price is split among assigned members (default: equal). */
  shareMode?: ItemShareMode;
  /** Per-member percent (0-100) or Rp amount, depending on `shareMode`. */
  shares?: Record<string, number>;
  assignedMemberIds: string[];
}

export interface ToggleableFee {
  enabled: boolean;
  amount: number;
}

export interface CustomComponent {
  id: string;
  label: string;
  enabled: boolean;
  amount: number;
}

export interface ReceiptComponents {
  extraComponentsEnabled?: boolean;
  tax: ToggleableFee;
  serviceFee: ToggleableFee;
  globalDiscount: ToggleableFee;
  deliveryFee: ToggleableFee;
  customComponents: CustomComponent[];
}

export interface BillState {
  step: 1 | 2 | 3 | 4;
  billName: string;
  referenceTotal: number;
  paymentInfo: string;
  paymentMethods?: PaymentDestination[];
  members: Member[];
  splitMode: SplitMode;
  items: BillItem[];
  components: ReceiptComponents;
  confirmedAt: number | null;
}

export interface MemberItemShare {
  itemId: string;
  itemName: string;
  originalPrice: number;
  itemDiscount: number;
  netPrice: number;
  subItems?: BillSubItem[];
  shareMode?: ItemShareMode;
  sharePercent?: number;
  sharedCount: number;
  shareAmount: number;
}

export interface MemberCustomFeeShare {
  id: string;
  label: string;
  amount: number;
}

export interface MemberBreakdown {
  memberId: string;
  memberName: string;
  initials: string;
  itemShares: MemberItemShare[];
  itemSubtotal: number;
  weight: number;
  globalDiscountShare: number;
  taxShare: number;
  serviceFeeShare: number;
  deliveryFeeShare: number;
  customFeeShares: MemberCustomFeeShare[];
  additionalFeeShare: number;
  finalTotal: number;
  isClampedToZero: boolean;
}

export interface SplitCalculationResult {
  mode: SplitMode;
  itemsSubtotal: number;
  globalDiscountTotal: number;
  taxTotal: number;
  serviceFeeTotal: number;
  deliveryFeeTotal: number;
  customFeesTotal: number;
  additionalTotal: number;
  netAdjustment: number;
  grandTotal: number;
  referenceTotal: number;
  reconciliationDiff: number;
  isReconciled: boolean;
  memberBreakdowns: MemberBreakdown[];
}

export interface BillEntry {
  id: string;
  billName: string;
  referenceTotal: number;
  splitMode: SplitMode;
  assignedMemberIds?: string[];
  items: BillItem[];
  components: ReceiptComponents;
  receiptImage?: string | null;
  createdAt: number;
}

export interface SplitSessionState {
  screen: AppScreen;
  members: Member[];
  bills: BillEntry[];
  activeDraft: BillEntry | null;
  editingBillId: string | null;
  paymentMethods: PaymentDestination[];
  paymentInfo: string;
  confirmedAt: number | null;
}

export interface SingleBillResult {
  bill: BillEntry;
  calculation: SplitCalculationResult;
}

export interface MemberMultiBillShare {
  billId: string;
  billName: string;
  mode: SplitMode;
  breakdown: MemberBreakdown;
}

export interface AggregatedMemberSummary {
  memberId: string;
  memberName: string;
  initials: string;
  totalAmount: number;
  billShares: MemberMultiBillShare[];
}

export interface MultiBillCalculationResult {
  billResults: SingleBillResult[];
  memberSummaries: AggregatedMemberSummary[];
  referenceTotal: number;
  grandTotal: number;
  reconciliationDiff: number;
  isReconciled: boolean;
}

export { DEFAULT_RECEIPT_COMPONENTS } from "../constants/defaults";
export {
  createEmptyBillEntry,
  createEmptyPaymentDestination,
  createInitialSessionState,
} from "../utils/sessionFactories";
