export type Language = 'id' | 'en';

export type WizardStep = 1 | 2 | 3 | 4;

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
