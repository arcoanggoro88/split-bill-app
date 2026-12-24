"use client";

import React from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberBreakdown } from "../types/bill.types";
import { formatRupiah, formatSignedRupiah } from "../utils/formatCurrency";

interface MemberBreakdownRowsProps {
  breakdown: MemberBreakdown;
  showEmptyItemsMessage?: boolean;
  compact?: boolean;
}

/**
 * Shared itemized breakdown rows molecule (items, discounts, fees, custom fees, clamped note)
 * reused across live itemized preview, bill summary cards, and export receipt cards.
 */
export const MemberBreakdownRows: React.FC<MemberBreakdownRowsProps> =
  React.memo(({ breakdown, showEmptyItemsMessage = true, compact = false }) => {
    const { t } = useLanguage();

    const hasAdjustments =
      breakdown.globalDiscountShare > 0 ||
      breakdown.taxShare > 0 ||
      breakdown.serviceFeeShare > 0 ||
      breakdown.additionalFeeShare > 0;

    return (
      <div
        className={`space-y-1 ${compact ? "text-[11px]" : "text-xs"}`}
      >
        {breakdown.itemShares.length === 0
          ? showEmptyItemsMessage && (
              <p className="text-zinc-400 italic">
                {t.summary.noAssignedItems}
              </p>
            )
          : breakdown.itemShares.map((item) => (
              <div
                key={item.itemId}
                className="flex items-start justify-between gap-2 text-zinc-700"
              >
                <div className="min-w-0">
                  <span className="font-medium text-zinc-800">
                    {item.itemName}
                  </span>
                  {item.sharedCount > 1 && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[10px] font-semibold">
                      {item.shareMode &&
                      item.shareMode !== "equal" &&
                      item.sharePercent !== undefined
                        ? t.summary.customShareTag(
                            String(
                              Math.round(item.sharePercent * 10) / 10,
                            ).replace(".", ","),
                          )
                        : t.summary.sharedTag(item.sharedCount)}
                    </span>
                  )}
                  {item.subItems && item.subItems.length > 0 && (
                    <ul className="mt-0.5 pl-2.5 space-y-0.5 text-[11px] text-zinc-600">
                      {item.subItems.map((sub) => (
                        <li key={sub.id} className="tabular-nums">
                          + {sub.name}
                          {sub.price > 0 ? ` (${formatRupiah(sub.price)})` : ""}
                        </li>
                      ))}
                    </ul>
                  )}
                  {item.itemDiscount > 0 && (
                    <span className="block text-[11px] text-green-600 tabular-nums">
                      {t.summary.itemDiscountNote(
                        formatRupiah(item.itemDiscount),
                      )}
                    </span>
                  )}
                </div>
                <span className="font-medium text-zinc-800 tabular-nums shrink-0">
                  {formatRupiah(item.shareAmount)}
                </span>
              </div>
            ))}

        {hasAdjustments && (
          <div className="pt-1.5 mt-1.5 border-t border-dashed border-zinc-100 space-y-1">
            {breakdown.globalDiscountShare > 0 && (
              <div className="flex items-center justify-between gap-2 text-green-600">
                <span>{t.summary.globalDiscountLine}</span>
                <span className="font-medium tabular-nums">
                  {formatSignedRupiah(-breakdown.globalDiscountShare)}
                </span>
              </div>
            )}
            {breakdown.taxShare > 0 && (
              <div className="flex items-center justify-between gap-2 text-zinc-600">
                <span>{t.summary.taxLine}</span>
                <span className="font-medium tabular-nums">
                  {formatSignedRupiah(breakdown.taxShare)}
                </span>
              </div>
            )}
            {breakdown.serviceFeeShare > 0 && (
              <div className="flex items-center justify-between gap-2 text-zinc-600">
                <span>{t.summary.serviceFeeLine}</span>
                <span className="font-medium tabular-nums">
                  {formatSignedRupiah(breakdown.serviceFeeShare)}
                </span>
              </div>
            )}
            {breakdown.deliveryFeeShare > 0 && (
              <div className="flex items-center justify-between gap-2 text-zinc-600">
                <span>{t.summary.deliveryFeeLine}</span>
                <span className="font-medium tabular-nums">
                  {formatSignedRupiah(breakdown.deliveryFeeShare)}
                </span>
              </div>
            )}
            {breakdown.customFeeShares.map(
              (custom) =>
                custom.amount > 0 && (
                  <div
                    key={custom.id}
                    className="flex items-center justify-between gap-2 text-zinc-600"
                  >
                    <span>
                      {custom.label.trim() || t.summary.customFeeFallback}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatSignedRupiah(custom.amount)}
                    </span>
                  </div>
                ),
            )}
          </div>
        )}

        {breakdown.isClampedToZero && (
          <p className="pt-1 text-[11px] font-medium text-amber-600">
            {t.summary.clampedZeroNote}
          </p>
        )}
      </div>
    );
  });

MemberBreakdownRows.displayName = "MemberBreakdownRows";
