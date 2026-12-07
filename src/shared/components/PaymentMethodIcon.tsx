import React from 'react';
import { CreditCard, Landmark } from 'lucide-react';
import { PaymentDestination, PaymentProvider } from '../types/bill.types';

export interface PaymentProviderMeta {
  id: PaymentProvider;
  defaultLabel: string;
  badgeColor: string;
}

export const PAYMENT_PROVIDERS: PaymentProviderMeta[] = [
  { id: 'bank_transfer', defaultLabel: 'Bank Transfer', badgeColor: '#1D4ED8' },
  { id: 'gopay', defaultLabel: 'GoPay', badgeColor: '#00AED6' },
  { id: 'ovo', defaultLabel: 'OVO', badgeColor: '#4C3494' },
  { id: 'dana', defaultLabel: 'DANA', badgeColor: '#118EEA' },
  { id: 'shopeepay', defaultLabel: 'ShopeePay', badgeColor: '#EE4D2D' },
  { id: 'linkaja', defaultLabel: 'LinkAja', badgeColor: '#E52521' },
  { id: 'other', defaultLabel: 'Other', badgeColor: '#EA580C' },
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

interface PaymentMethodIconProps {
  provider: PaymentProvider;
  size?: 'sm' | 'md';
}

/**
 * Clean, flat, export-safe inline SVG / lucide-react payment provider badges.
 * Zero gradients, zero external URLs, zero emojis (safe for html-to-image PNG export).
 */
export const PaymentMethodIcon: React.FC<PaymentMethodIconProps> = ({
  provider,
  size = 'md',
}) => {
  const isSmall = size === 'sm';
  const boxClass = isSmall ? 'size-6 rounded-lg' : 'size-9 rounded-xl';
  const iconClass = isSmall ? 'size-3.5' : 'size-4.5';

  switch (provider) {
    case 'bank_transfer':
      return (
        <span
          className={`${boxClass} bg-[#1D4ED8] text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <Landmark className={iconClass} strokeWidth={2} />
        </span>
      );

    case 'gopay':
      return (
        <span
          className={`${boxClass} bg-[#00AED6] text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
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
        </span>
      );

    case 'ovo':
      return (
        <span
          className={`${boxClass} bg-[#4C3494] text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="3.2" />
          </svg>
        </span>
      );

    case 'dana':
      return (
        <span
          className={`${boxClass} bg-[#118EEA] text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={iconClass} fill="none">
            <path
              d="M5 9.2c2.2-1.2 4.6-1.2 7 0s4.8 1.2 7 0v5.6c-2.2 1.2-4.6 1.2-7 0s-4.8-1.2-7 0V9.2Z"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );

    case 'shopeepay':
      return (
        <span
          className={`${boxClass} bg-[#EE4D2D] text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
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
        </span>
      );

    case 'linkaja':
      return (
        <span
          className={`${boxClass} bg-[#E52521] text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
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
        </span>
      );

    case 'other':
    default:
      return (
        <span
          className={`${boxClass} bg-orange-600 text-white inline-flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <CreditCard className={iconClass} strokeWidth={2} />
        </span>
      );
  }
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
