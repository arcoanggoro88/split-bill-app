"use client";

import React, { useMemo } from "react";
import { AlertCircle, ClipboardList } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { DashedAddButton } from "@/shared/components";
import { BillItem } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { getBillItemNetPrice } from "../../../utils/billItemFactory";
import { OrderedItemCard } from "./ItemizedForm/components/OrderedItemCard";

interface BillOrderListCardProps {
  items: BillItem[];
  validMemberIdSet: Set<string>;
  showValidation: boolean;
  exceedsTotalMessage?: string | null;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
}

/**
 * Inline order-list editor displayed under Detail Tagihan on Stage 1
 * before users choose between Quick Split and Custom Split.
 */
export const BillOrderListCard: React.FC<BillOrderListCardProps> = React.memo(
  ({
    items,
    validMemberIdSet,
    showValidation,
    exceedsTotalMessage = null,
    onAddItem,
    onUpdateItem,
    onRemoveItem,
  }) => {
    const { t } = useLanguage();

    const enteredItemsSubtotal = useMemo(
      () => items.reduce((sum, item) => sum + getBillItemNetPrice(item), 0),
      [items],
    );

    return (
      <section className="space-y-3">
        <div className="px-1 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <div className="size-8 rounded-full bg-[#FFF3EB] text-orange-700 flex items-center justify-center shrink-0 mt-0.5">
              <ClipboardList
                className="size-4"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <h2 className="text-base font-bold tracking-tight text-zinc-900">
                  {t.splitCalculator.menuBoardTitle}
                </h2>
                <span
                  aria-hidden="true"
                  className="text-red-600 font-bold text-base leading-none"
                >
                  *
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed mt-0.5">
                {t.splitCalculator.orderListStepHint}
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <div className="text-right shrink-0">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 block">
                {t.splitCalculator.menuBoardSubtotalLabel}
              </span>
              <span
                className={`text-sm font-bold tabular-nums ${
                  exceedsTotalMessage ? "text-red-700" : "text-orange-700"
                }`}
              >
                {formatRupiah(enteredItemsSubtotal)}
              </span>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div
            className={`bg-white rounded-2xl border divide-y divide-dashed divide-zinc-200/90 overflow-hidden ${
              exceedsTotalMessage ? "border-red-300" : "border-zinc-200/90"
            }`}
          >
            {items.map((item, idx) => (
              <OrderedItemCard
                key={item.id}
                index={idx}
                item={item}
                validMemberIdSet={validMemberIdSet}
                showValidation={showValidation}
                onUpdateItem={onUpdateItem}
                onRemoveItem={onRemoveItem}
              />
            ))}
          </div>
        )}

        {exceedsTotalMessage && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2 font-medium"
          >
            <AlertCircle
              className="size-4 shrink-0 mt-0.5 text-red-600"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{exceedsTotalMessage}</span>
          </p>
        )}

        <DashedAddButton
          label={t.splitCalculator.addItemButton}
          onClick={onAddItem}
        />
      </section>
    );
  },
);

BillOrderListCard.displayName = "BillOrderListCard";
