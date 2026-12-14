"use client";

import React from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { PaymentMethodIcon } from "@/shared/components";
import { PAYMENT_PROVIDERS } from "@/shared/constants/paymentProviders";
import { PaymentProvider } from "@/shared/types/bill.types";

interface PaymentProviderPickerProps {
  selectedProvider: PaymentProvider;
  onSelect: (provider: PaymentProvider) => void;
}

/**
 * Payment provider selector chips molecule.
 */
export const PaymentProviderPicker: React.FC<PaymentProviderPickerProps> =
  React.memo(({ selectedProvider, onSelect }) => {
    const { t } = useLanguage();

    const getProviderLabel = (provider: PaymentProvider, fallback: string) => {
      if (provider === "bank_transfer") {
        return t.billSetup.paymentProviderBankTransfer;
      }
      if (provider === "other") {
        return t.billSetup.paymentProviderOther;
      }
      return fallback;
    };

    return (
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-zinc-700">
          {t.billSetup.paymentPickerLabel}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {PAYMENT_PROVIDERS.map((meta) => {
            const chipLabel = getProviderLabel(meta.id, meta.defaultLabel);
            const isSelected = selectedProvider === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => onSelect(meta.id)}
                aria-pressed={isSelected}
                style={
                  isSelected
                    ? {
                        backgroundColor: meta.tintColor,
                        borderColor: meta.badgeColor,
                      }
                    : undefined
                }
                className={`min-h-[38px] pl-2 pr-3 rounded-xl border text-xs inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? "font-bold text-zinc-900"
                    : "font-semibold text-zinc-600 border-zinc-200/80 bg-[#FAF8F6] hover:bg-zinc-100"
                }`}
              >
                <PaymentMethodIcon
                  provider={meta.id}
                  size="sm"
                  active={isSelected}
                />
                <span>{chipLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  });

PaymentProviderPicker.displayName = "PaymentProviderPicker";
