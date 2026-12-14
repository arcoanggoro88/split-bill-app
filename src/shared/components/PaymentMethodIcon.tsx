import React from "react";
import { CreditCard, Landmark } from "lucide-react";
import { PROVIDER_COLOR_MAP } from "../constants/paymentProviders";
import { PaymentProvider } from "../types/bill.types";

interface PaymentMethodIconProps {
  provider: PaymentProvider;
  size?: "sm" | "md";
  active?: boolean;
}

/**
 * Clean, flat, export-safe inline SVG / lucide-react payment provider badge atom.
 */
export const PaymentMethodIcon: React.FC<PaymentMethodIconProps> = React.memo(
  ({ provider, size = "md", active = true }) => {
    const isSmall = size === "sm";
    const boxClass = isSmall ? "size-6 rounded-lg" : "size-9 rounded-xl";
    const iconClass = isSmall ? "size-3.5" : "size-4.5";

    const containerStyle: React.CSSProperties = active
      ? { backgroundColor: PROVIDER_COLOR_MAP[provider], color: "#FFFFFF" }
      : { backgroundColor: "#E4E4E7", color: "#71717A" };

    const renderGlyph = () => {
      switch (provider) {
        case "bank_transfer":
          return <Landmark className={iconClass} strokeWidth={2} />;
        case "gopay":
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
              <path
                d="M7.5 10.2h3.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
          );
        case "ovo":
          return (
            <svg viewBox="0 0 24 24" className={iconClass} fill="none">
              <circle
                cx="12"
                cy="12"
                r="6.5"
                stroke="currentColor"
                strokeWidth="3.2"
              />
            </svg>
          );
        case "dana":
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
        case "shopeepay":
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
        case "linkaja":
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
        case "other":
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
  },
);

PaymentMethodIcon.displayName = "PaymentMethodIcon";
