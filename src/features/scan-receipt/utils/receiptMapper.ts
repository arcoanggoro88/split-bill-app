import {
  BillEntry,
  createEmptyBillEntry,
} from "../../../shared/types/bill.types";

export interface ExtractedReceiptSubItem {
  name: string;
  price: number;
}

export interface ExtractedReceiptItem {
  name: string;
  price: number;
  discount: number;
  subItems: ExtractedReceiptSubItem[];
}

export interface ExtractedCustomFee {
  label: string;
  amount: number;
}

export interface ExtractedReceiptData {
  billName: string;
  referenceTotal: number;
  items: ExtractedReceiptItem[];
  tax: number;
  serviceFee: number;
  globalDiscount: number;
  deliveryFee: number;
  customComponents: ExtractedCustomFee[];
}

/**
 * Parses a base64 image Data URL (`data:<mimeType>;base64,<data>`) without running
 * regex across large base64 payloads.
 */
export function parseImageDataUrl(imageDataUrl: string): {
  mimeType: string;
  base64Data: string;
} {
  if (!imageDataUrl.startsWith("data:")) {
    throw new Error("Format gambar tidak valid.");
  }

  const commaIndex = imageDataUrl.indexOf(",");
  if (commaIndex === -1) {
    throw new Error("Data URL gambar tidak lengkap.");
  }

  const header = imageDataUrl.slice(5, commaIndex);
  const base64Data = imageDataUrl.slice(commaIndex + 1).trim();

  if (!header.includes(";base64") || !base64Data) {
    throw new Error("Gambar harus berformat base64.");
  }

  const mimeType = header.split(";")[0].toLowerCase();
  if (!mimeType.startsWith("image/")) {
    throw new Error("File bukan merupakan gambar.");
  }

  return { mimeType, base64Data };
}

function toSafeAmount(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num);
}

/**
 * Normalizes untrusted JSON output from AI into safe, integer IDR values.
 */
export function normalizeExtractedReceipt(
  raw: Partial<Omit<ExtractedReceiptData, "items">> & {
    items?: Array<Partial<ExtractedReceiptItem>>;
  },
): ExtractedReceiptData {
  return {
    billName: typeof raw.billName === "string" ? raw.billName.trim() : "",
    referenceTotal: toSafeAmount(raw.referenceTotal),
    items: Array.isArray(raw.items)
      ? raw.items.map((item) => ({
          name: typeof item?.name === "string" ? item.name.trim() : "",
          price: toSafeAmount(item?.price),
          discount: toSafeAmount(item?.discount),
          subItems: Array.isArray(item?.subItems)
            ? item.subItems
                .map((sub) => ({
                  name: typeof sub?.name === "string" ? sub.name.trim() : "",
                  price: toSafeAmount(sub?.price),
                }))
                .filter((sub) => sub.name.length > 0 || sub.price > 0)
            : [],
        }))
      : [],
    tax: toSafeAmount(raw.tax),
    serviceFee: toSafeAmount(raw.serviceFee),
    globalDiscount: toSafeAmount(raw.globalDiscount),
    deliveryFee: toSafeAmount(raw.deliveryFee),
    customComponents: Array.isArray(raw.customComponents)
      ? raw.customComponents
          .map((comp) => ({
            label: typeof comp?.label === "string" ? comp.label.trim() : "",
            amount: toSafeAmount(comp?.amount),
          }))
          .filter((comp) => comp.label.length > 0 || comp.amount > 0)
      : [],
  };
}

/**
 * Maps extracted receipt fields into an editable `BillEntry` draft ready for `bill-editor`.
 */
export function buildDraftFromExtractedReceipt(
  extracted: ExtractedReceiptData,
  defaultMemberIds: string[],
  receiptImage?: string | null,
): BillEntry {
  const baseDraft = createEmptyBillEntry("bill", defaultMemberIds);
  const hasExtraFees =
    extracted.tax > 0 ||
    extracted.serviceFee > 0 ||
    extracted.globalDiscount > 0 ||
    extracted.deliveryFee > 0 ||
    extracted.customComponents.length > 0;

  const timestamp = Date.now();

  return {
    ...baseDraft,
    billName: extracted.billName,
    referenceTotal: extracted.referenceTotal,
    receiptImage: receiptImage ?? null,
    splitMode: extracted.items.length > 0 ? "itemized" : "equal",
    items: extracted.items.map((item, idx) => ({
      id: `item-${timestamp}-${idx}`,
      name: item.name,
      price: item.price,
      discount: item.discount,
      subItems: (item.subItems ?? []).map((sub, subIdx) => ({
        id: `sub-${timestamp}-${idx}-${subIdx}`,
        name: sub.name,
        price: sub.price,
      })),
      assignedMemberIds: [],
    })),
    components: {
      extraComponentsEnabled: hasExtraFees,
      tax: { enabled: extracted.tax > 0, amount: extracted.tax },
      serviceFee: {
        enabled: extracted.serviceFee > 0,
        amount: extracted.serviceFee,
      },
      globalDiscount: {
        enabled: extracted.globalDiscount > 0,
        amount: extracted.globalDiscount,
      },
      deliveryFee: {
        enabled: extracted.deliveryFee > 0,
        amount: extracted.deliveryFee,
      },
      customComponents: extracted.customComponents.map((comp, idx) => ({
        id: `custom-${timestamp}-${idx}`,
        label: comp.label,
        enabled: true,
        amount: comp.amount,
      })),
    },
  };
}
