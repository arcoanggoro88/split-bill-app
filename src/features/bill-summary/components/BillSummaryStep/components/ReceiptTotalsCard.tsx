"use client";

import React from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { SingleBillResult } from "@/shared/types/bill.types";
import {
  formatRupiah,
  formatSignedRupiah,
} from "@/shared/utils/formatCurrency";

interface ReceiptTotalsCardProps {
  singleResult: SingleBillResult;
}

/**
 * Single itemized receipt component totals card organism.
 */
export const ReceiptTotalsCard: React.FC<ReceiptTotalsCardProps> = React.memo(
  ({ singleResult }) => {
    const { t } = useLanguage();
    const { bill, calculation } = singleResult;

    return (
      <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2">
        <h2 className="text-[15px] font-semibold text-zinc-900">
          {t.summary.receiptTotalsTitle}
        </h2>
        <div className="space-y-1.5 text-xs pt-1">
          <div className="flex items-center justify-between text-zinc-600">
            <span>{t.splitCalculator.itemsSubtotalLabel}</span>
            <span className="font-medium text-zinc-800 tabular-nums">
              {formatRupiah(calculation.itemsSubtotal)}
            </span>
          </div>
          {calculation.globalDiscountTotal > 0 && (
            <div className="flex items-center justify-between text-green-600">
              <span>{t.summary.globalDiscountLine}</span>
              <span className="font-medium tabular-nums">
                {formatSignedRupiah(-calculation.globalDiscountTotal)}
              </span>
            </div>
          )}
          {calculation.taxTotal > 0 && (
            <div className="flex items-center justify-between text-zinc-600">
              <span>{t.summary.taxLine}</span>
              <span className="font-medium tabular-nums">
                {formatSignedRupiah(calculation.taxTotal)}
              </span>
            </div>
          )}
          {calculation.serviceFeeTotal > 0 && (
            <div className="flex items-center justify-between text-zinc-600">
              <span>{t.summary.serviceFeeLine}</span>
              <span className="font-medium tabular-nums">
                {formatSignedRupiah(calculation.serviceFeeTotal)}
              </span>
            </div>
          )}
          {calculation.deliveryFeeTotal > 0 && (
            <div className="flex items-center justify-between text-zinc-600">
              <span>{t.summary.deliveryFeeLine}</span>
              <span className="font-medium tabular-nums">
                {formatSignedRupiah(calculation.deliveryFeeTotal)}
              </span>
            </div>
          )}
          {bill.components.extraComponentsEnabled !== false &&
            bill.components.customComponents
              .filter((c) => c.enabled && c.amount > 0)
              .map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between text-zinc-600"
                >
                  <span>{c.label.trim() || t.summary.customFeeFallback}</span>
                  <span className="font-medium tabular-nums">
                    {formatSignedRupiah(c.amount)}
                  </span>
                </div>
              ))}
          <div className="pt-2.5 mt-2 border-t border-zinc-100 flex items-center justify-between text-sm font-bold text-zinc-900">
            <span>{t.summary.grandTotalLabel}</span>
            <span className="tabular-nums">
              {formatRupiah(calculation.grandTotal)}
            </span>
          </div>
        </div>
      </section>
    );
  },
);

ReceiptTotalsCard.displayName = "ReceiptTotalsCard";
