import { PaymentProvider } from "../types/bill.types";

export interface PaymentProviderMeta {
  id: PaymentProvider;
  defaultLabel: string;
  badgeColor: string;
  tintColor: string;
}

export const PAYMENT_PROVIDERS: PaymentProviderMeta[] = [
  {
    id: "bank_transfer",
    defaultLabel: "Bank Transfer",
    badgeColor: "#1D4ED8",
    tintColor: "#EFF6FF",
  },
  {
    id: "gopay",
    defaultLabel: "GoPay",
    badgeColor: "#00AED6",
    tintColor: "#E6F7FB",
  },
  {
    id: "ovo",
    defaultLabel: "OVO",
    badgeColor: "#4C3494",
    tintColor: "#F3EFFA",
  },
  {
    id: "dana",
    defaultLabel: "DANA",
    badgeColor: "#118EEA",
    tintColor: "#EBF5FE",
  },
  {
    id: "shopeepay",
    defaultLabel: "ShopeePay",
    badgeColor: "#EE4D2D",
    tintColor: "#FEF0ED",
  },
  {
    id: "linkaja",
    defaultLabel: "LinkAja",
    badgeColor: "#E52521",
    tintColor: "#FDECEC",
  },
  {
    id: "other",
    defaultLabel: "Other",
    badgeColor: "#EA580C",
    tintColor: "#FFF3EB",
  },
];

export const POPULAR_BANKS = [
  "BCA",
  "Mandiri",
  "BRI",
  "BNI",
  "SeaBank",
  "Bank Jago",
  "BSI",
] as const;

export const PROVIDER_COLOR_MAP: Record<PaymentProvider, string> =
  Object.fromEntries(
    PAYMENT_PROVIDERS.map((p) => [p.id, p.badgeColor]),
  ) as Record<PaymentProvider, string>;
