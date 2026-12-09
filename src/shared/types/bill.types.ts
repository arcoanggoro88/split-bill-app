export type Language = 'id' | 'en';

export type WizardStep = 1 | 2 | 3 | 4;

export type AppScreen =
  | 'home'
  | 'members'
  | 'bills'
  | 'scan-receipt'
  | 'bill-editor'
  | 'payment'
  | 'summary';

export type SplitMode = 'equal' | 'itemized';

export type PaymentProvider =
  | 'bank_transfer'
  | 'gopay'
  | 'ovo'
  | 'dana'
  | 'shopeepay'
  | 'linkaja'
  | 'other';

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

export interface BillItem {
  id: string;
  name: string;
  price: number;
  discount: number;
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
  step: WizardStep;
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

export const DEFAULT_RECEIPT_COMPONENTS: ReceiptComponents = {
  extraComponentsEnabled: false,
  tax: { enabled: false, amount: 0 },
  serviceFee: { enabled: false, amount: 0 },
  globalDiscount: { enabled: false, amount: 0 },
  deliveryFee: { enabled: false, amount: 0 },
  customComponents: [],
};

export function createInitialBillState(): BillState {
  return {
    step: 1,
    billName: '',
    referenceTotal: 0,
    paymentInfo: '',
    paymentMethods: [],
    members: [],
    splitMode: 'equal',
    items: [],
    components: {
      extraComponentsEnabled: false,
      tax: { enabled: false, amount: 0 },
      serviceFee: { enabled: false, amount: 0 },
      globalDiscount: { enabled: false, amount: 0 },
      deliveryFee: { enabled: false, amount: 0 },
      customComponents: [],
    },
    confirmedAt: null,
  };
}

export function createEmptyBillEntry(
  idPrefix = 'bill',
  defaultMemberIds?: string[]
): BillEntry {
  return {
    id: `${idPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    billName: '',
    referenceTotal: 0,
    splitMode: 'equal',
    assignedMemberIds: defaultMemberIds ? [...defaultMemberIds] : undefined,
    items: [],
    components: {
      extraComponentsEnabled: false,
      tax: { enabled: false, amount: 0 },
      serviceFee: { enabled: false, amount: 0 },
      globalDiscount: { enabled: false, amount: 0 },
      deliveryFee: { enabled: false, amount: 0 },
      customComponents: [],
    },
    createdAt: Date.now(),
  };
}

export function createEmptyPaymentDestination(
  id?: string,
  defaultBillIds?: string[]
): PaymentDestination {
  return {
    id: id ?? `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    provider: 'bank_transfer',
    providerLabel: '',
    accountNumber: '',
    accountHolder: '',
    billIds: defaultBillIds ? [...defaultBillIds] : [],
    note: '',
  };
}

export function createInitialSessionState(): SplitSessionState {
  return {
    screen: 'home',
    members: [],
    bills: [],
    activeDraft: null,
    editingBillId: null,
    paymentMethods: [],
    paymentInfo: '',
    confirmedAt: null,
  };
}
