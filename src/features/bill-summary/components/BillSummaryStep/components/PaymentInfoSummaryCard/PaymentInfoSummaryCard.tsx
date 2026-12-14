"use client";

import React from "react";
import { Check, Copy, Wallet } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { BillEntry, PaymentDestination } from "@/shared/types/bill.types";
import { PaymentMethodSummaryRow } from "./components";

interface PaymentInfoSummaryCardProps {
  activePaymentMethods: PaymentDestination[];
  bills: BillEntry[];
  trimmedPaymentNote: string;
  paymentCopied: boolean;
  copiedMethodId: string | null;
  onCopyAll: () => void;
  onCopyMethod: (id: string, value: string) => void;
}

/**
 * Multi-recipient payment info card organism with one-tap copy controls.
 */
export const PaymentInfoSummaryCard: React.FC<PaymentInfoSummaryCardProps> =
  React.memo(
    ({
      activePaymentMethods,
      bills,
      trimmedPaymentNote,
      paymentCopied,
      copiedMethodId,
      onCopyAll,
      onCopyMethod,
    }) => {
      const { t } = useLanguage();

      return (
        <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="size-9 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Wallet className="size-4.5" strokeWidth={1.75} />
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                {t.summary.paymentInfoTitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onCopyAll}
              aria-label={t.summary.paymentCopyAll}
              className="min-h-[36px] px-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              {paymentCopied ? (
                <Check className="size-3.5 text-green-600" strokeWidth={2.25} />
              ) : (
                <Copy className="size-3.5" strokeWidth={1.75} />
              )}
              <span>
                {paymentCopied ? t.common.copied : t.summary.paymentCopyAll}
              </span>
            </button>
          </div>

          {activePaymentMethods.length > 0 && (
            <ul className="space-y-2">
              {activePaymentMethods.map((dest) => (
                <PaymentMethodSummaryRow
                  key={dest.id}
                  destination={dest}
                  bills={bills}
                  isCopied={copiedMethodId === dest.id}
                  onCopy={onCopyMethod}
                />
              ))}
            </ul>
          )}

          {trimmedPaymentNote && (
            <div
              className={
                activePaymentMethods.length > 0
                  ? "border-t border-zinc-100 pt-2.5"
                  : ""
              }
            >
              {activePaymentMethods.length > 0 && (
                <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400 mb-1">
                  {t.summary.paymentNotesSubtitle}
                </p>
              )}
              <p className="text-sm font-medium text-zinc-900 whitespace-pre-wrap break-words leading-relaxed">
                {trimmedPaymentNote}
              </p>
            </div>
          )}
        </section>
      );
    },
  );

PaymentInfoSummaryCard.displayName = "PaymentInfoSummaryCard";
