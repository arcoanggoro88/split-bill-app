"use client";

import React from "react";
import { Receipt } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { SingleBillResult } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";

interface IncludedBillsCardProps {
  billResults: SingleBillResult[];
}

/**
 * Multi-bill summary list card organism shown when summarizing >= 2 bills.
 */
export const IncludedBillsCard: React.FC<IncludedBillsCardProps> = React.memo(
  ({ billResults }) => {
    const { t } = useLanguage();

    return (
      <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Receipt className="size-4" strokeWidth={1.75} />
          </div>
          <h2 className="text-[15px] font-semibold text-zinc-900">
            {t.summary.billsIncludedTitle}
          </h2>
        </div>

        <ul className="space-y-2 pt-1">
          {billResults.map(({ bill, calculation }, idx) => (
            <li
              key={bill.id}
              className="rounded-xl bg-[#FAF8F6] border border-zinc-200/70 px-3 py-2 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="font-bold text-orange-700 mr-1.5">
                  {t.billsList.billBadge(idx + 1)}
                </span>
                <span className="font-semibold text-zinc-900 truncate">
                  {bill.billName.trim()}
                </span>
                <span className="ml-1.5 text-zinc-500">
                  (
                  {bill.splitMode === "equal"
                    ? t.summary.modeEqualLabel
                    : t.summary.modeItemizedLabel}
                  )
                </span>
              </div>
              <span className="font-bold text-zinc-900 tabular-nums shrink-0">
                {formatRupiah(calculation.grandTotal)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    );
  },
);

IncludedBillsCard.displayName = "IncludedBillsCard";
