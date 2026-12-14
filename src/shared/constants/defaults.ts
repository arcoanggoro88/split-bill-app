import { ReceiptComponents } from "../types/bill.types";

export const MIN_MEMBERS = 2;
export const MIN_BILLS_COUNT = 1;

export const DEFAULT_RECEIPT_COMPONENTS: ReceiptComponents = {
  extraComponentsEnabled: false,
  tax: { enabled: false, amount: 0 },
  serviceFee: { enabled: false, amount: 0 },
  globalDiscount: { enabled: false, amount: 0 },
  deliveryFee: { enabled: false, amount: 0 },
  customComponents: [],
};
