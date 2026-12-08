import React from 'react';
import { CreditCard, Landmark } from 'lucide-react';
import { BillEntry, PaymentDestination, PaymentProvider } from '../types/bill.types';

export interface PaymentProviderMeta {
  id: PaymentProvider;
  defaultLabel: string;
  badgeColor: string;
  tintColor: string;
}

export const PAYMENT_PROVIDERS: PaymentProviderMeta[] = [
  {
    id: 'bank_transfer',
    defaultLabel: 'Bank Transfer',
    badgeColor: '#1D4ED8',
    tintColor: '#EFF6FF',
  },
  {
    id: 'gopay',
    defaultLabel: 'GoPay',
    badgeColor: '#00AED6',
    tintColor: '#E6F7FB',
  },
  {
    id: 'ovo',
    defaultLabel: 'OVO',
    badgeColor: '#4C3494',
    tintColor: '#F3EFFA',
  },
  {
    id: 'dana',
    defaultLabel: 'DANA',
    badgeColor: '#118EEA',
    tintColor: '#EBF5FE',
  },
  {
    id: 'shopeepay',
    defaultLabel: 'ShopeePay',
    badgeColor: '#EE4D2D',
    tintColor: '#FEF0ED',
  },
  {
    id: 'linkaja',
    defaultLabel: 'LinkAja',
    badgeColor: '#E52521',
    tintColor: '#FDECEC',
  },
  {
    id: 'other',
    defaultLabel: 'Other',
    badgeColor: '#EA580C',
    tintColor: '#FFF3EB',
  },
];

export const POPULAR_BANKS = [
  'BCA',
  'Mandiri',
  'BRI',
  'BNI',
  'SeaBank',
  'Bank Jago',
  'BSI',
] as const;

const PROVIDER_COLOR_MAP: Record<PaymentProvider, string> = {
  bank_transfer: '#1D4ED8',
  gopay: '#00AED6',
  ovo: '#4C3494',
  dana: '#118EEA',
  shopeepay: '#EE4D2D',
  linkaja: '#E52521',
  other: '#EA580C',
};

interface PaymentMethodIconProps {
  provider: PaymentProvider;
  size?: 'sm' | 'md';
  active?: boolean;
}

/**
 * Clean, flat, export-safe inline SVG / lucide-react payment provider badges.
 * When `active` is true (selected or displayed on summary/receipt), renders vibrant
 * brand color background; when false, renders muted neutral badge until selected.
 */
export const PaymentMethodIcon: React.FC<PaymentMethodIconProps> = ({
  provider,
  size = 'md',
  active = true,
}) => {
  const isSmall = size === 'sm';
  const boxClass = isSmall ? 'size-6 rounded-lg' : 'size-9 rounded-xl';
  const iconClass = isSmall ? 'size-3.5' : 'size-4.5';

  const containerStyle: React.CSSProperties = active
    ? { backgroundColor: PROVIDER_COLOR_MAP[provider], color: '#FFFFFF' }
    : { backgroundColor: '#E4E4E7', color: '#71717A' };

  const renderGlyph = () => {
    switch (provider) {
      case 'bank_transfer':
        return <Landmark className={iconClass} strokeWidth={2} />;

      case 'gopay':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <rect
              x="3.5"
              y="5.5"
              width="17"
              height="13"
              rx="3.5"
              stroke="currentColor"
              strokeWidth="2.1"
            />
            <circle cx="15.5" cy="12" r="2" fill="currentColor" />
            <path d="M7.5 10.2h3.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
        );

      case 'ovo':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="3.2" />
          </svg>
        );

      case 'dana':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <path
              d="M5 9.2c2.2-1.2 4.6-1.2 7 0s4.8 1.2 7 0v5.6c-2.2 1.2-4.6 1.2-7 0s-4.8-1.2-7 0V9.2Z"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </svg>
        );

      case 'shopeepay':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <path
              d="M6.5 8.5h11l-1 10.5a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8l-1-10.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M9.5 8.5V7a2.5 2.5 0 0 1 5 0v1.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M13.5 12.2c-.5-.4-1.1-.6-1.8-.6-1 0-1.6.5-1.6 1.2 0 .8.7 1.1 1.7 1.3 1.1.2 1.8.6 1.8 1.4 0 .8-.7 1.3-1.8 1.3-.8 0-1.5-.2-2-.6"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        );

      case 'linkaja':
        return (
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <path
              d="M10 13.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L11 7.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M14 10.5a3.5 3.5 0 0 0-5 0L6.5 13a3.5 3.5 0 0 0 5 5l1.5-1.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        );

      case 'other':
      default:
        return <CreditCard className={iconClass} strokeWidth={2} />;
    }
  };

  return (
    <span
      style={containerStyle}
      className={`${boxClass} inline-flex items-center justify-center shrink-0 transition-colors duration-150`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </span>
  );
};

export function getActivePaymentMethods(
  methods?: PaymentDestination[]
): PaymentDestination[] {
  if (!Array.isArray(methods)) return [];
  return methods.filter(
    (m) =>
      m.accountNumber.trim().length > 0 ||
      m.providerLabel.trim().length > 0 ||
      m.accountHolder.trim().length > 0
  );
}

/**
 * Checks whether a single payment destination satisfies required fields:
 * - Account / phone number is non-empty
 * - Bank name (for bank_transfer) or custom method name (for other) is non-empty
 */
export function isSinglePaymentDestinationValid(
  dest?: PaymentDestination | null
): boolean {
  if (!dest) return false;
  if (dest.accountNumber.trim().length === 0) return false;
  if (
    (dest.provider === 'bank_transfer' || dest.provider === 'other') &&
    dest.providerLabel.trim().length === 0
  ) {
    return false;
  }
  return true;
}

/**
 * Checks whether an optional payment destination slot has zero user-entered text
 * and zero bill selections.
 */
export function isPaymentDestinationEmpty(dest: PaymentDestination): boolean {
  return (
    dest.accountNumber.trim().length === 0 &&
    dest.providerLabel.trim().length === 0 &&
    dest.accountHolder.trim().length === 0 &&
    (dest.billIds?.length ?? 0) === 0 &&
    (dest.note ?? '').trim().length === 0
  );
}

/**
 * Formats selected bills on a payment destination into readable badges
 * (e.g. "Tagihan 1: Makan Siang, Tagihan 2: Kopi"), preserving bill order.
 * Falls back to legacy `dest.note` when no structured `billIds` are present.
 */
export function formatAssignedBillsLabel(
  dest: PaymentDestination,
  bills: BillEntry[],
  formatBillBadge: (idx: number) => string
): string {
  const selectedIds = new Set(dest.billIds ?? []);
  if (selectedIds.size > 0 && bills.length > 0) {
    const labels: string[] = [];
    bills.forEach((bill, idx) => {
      if (selectedIds.has(bill.id)) {
        const name = bill.billName.trim();
        labels.push(
          name ? `${formatBillBadge(idx + 1)}: ${name}` : formatBillBadge(idx + 1)
        );
      }
    });
    if (labels.length > 0) {
      return labels.join(', ');
    }
  }
  return (dest.note ?? '').trim();
}

/**
 * Merges identical payment destinations (same provider, bank/custom label,
 * account number, and account holder) while unioning their `billIds` cleanly.
 */
export function deduplicatePaymentMethods(
  methods: PaymentDestination[],
  validBillIds?: Set<string>
): PaymentDestination[] {
  const mergedMap = new Map<string, PaymentDestination>();

  for (const dest of methods) {
    const key = [
      dest.provider,
      dest.providerLabel.trim().toLowerCase(),
      dest.accountNumber.trim().toLowerCase(),
      dest.accountHolder.trim().toLowerCase(),
    ].join('|');

    const filteredBillIds = (dest.billIds ?? []).filter((id) =>
      validBillIds ? validBillIds.has(id) : true
    );

    const existing = mergedMap.get(key);
    if (!existing) {
      mergedMap.set(key, {
        ...dest,
        billIds: Array.from(new Set(filteredBillIds)),
      });
    } else {
      const mergedBillIds = Array.from(
        new Set([...(existing.billIds ?? []), ...filteredBillIds])
      );
      const mergedNote =
        (existing.note ?? '').trim() || (dest.note ?? '').trim();
      mergedMap.set(key, {
        ...existing,
        billIds: mergedBillIds,
        note: mergedNote,
      });
    }
  }

  return Array.from(mergedMap.values());
}

export function getValidPaymentMethods(
  methods?: PaymentDestination[]
): PaymentDestination[] {
  if (!Array.isArray(methods)) return [];
  return methods.filter((m) => isSinglePaymentDestinationValid(m));
}

/**
 * Validates that at least 1 payment destination is properly configured.
 */
export function isPaymentDestinationValid(methods?: PaymentDestination[]): boolean {
  return getValidPaymentMethods(methods).length >= 1;
}

export function formatPaymentMethodTitle(
  dest: PaymentDestination,
  labels: { bankTransfer: string; other: string }
): string {
  const custom = dest.providerLabel.trim();
  switch (dest.provider) {
    case 'bank_transfer':
      return custom ? `${labels.bankTransfer} — ${custom}` : labels.bankTransfer;
    case 'gopay':
      return 'GoPay';
    case 'ovo':
      return 'OVO';
    case 'dana':
      return 'DANA';
    case 'shopeepay':
      return 'ShopeePay';
    case 'linkaja':
      return 'LinkAja';
    case 'other':
    default:
      return custom || labels.other;
  }
}
