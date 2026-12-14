"use client";

import React from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberAvatar, MemberBreakdownRows } from "@/shared/components";
import {
  AggregatedMemberSummary,
  SingleBillResult,
} from "@/shared/types/bill.types";
import {
  formatRupiah,
  formatSharePercent,
  formatSignedRupiah,
} from "@/shared/utils/formatCurrency";

interface MemberBreakdownCardProps {
  member: AggregatedMemberSummary;
  isSingleBill: boolean;
  singleResult: SingleBillResult | null;
  singleEqualActiveCount: number;
}

/**
 * Per-member payable breakdown card organism using shared MemberBreakdownRows molecule.
 */
export const MemberBreakdownCard: React.FC<MemberBreakdownCardProps> =
  React.memo(
    ({ member, isSingleBill, singleResult, singleEqualActiveCount }) => {
      const { t } = useLanguage();
      const firstBreakdown = member.billShares[0]?.breakdown;

      return (
        <article className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
          <div className="flex items-center gap-3">
            <MemberAvatar name={member.memberName} size="md" tone="orange" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold text-zinc-900 truncate">
                {member.memberName}
              </h3>
              <p className="text-xs text-zinc-500">
                {singleResult
                  ? singleResult.calculation.mode === "equal"
                    ? (firstBreakdown?.weight ?? 0) > 0
                      ? t.summary.equalShareMeta(singleEqualActiveCount)
                      : t.splitCalculator.notParticipatingLabel
                    : t.summary.itemizedMeta(
                        firstBreakdown?.itemShares.length ?? 0,
                        formatSharePercent(firstBreakdown?.weight ?? 0),
                      )
                  : t.billsList.billCountLabel(member.billShares.length)}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[15px] font-bold text-zinc-900 tabular-nums">
                {formatRupiah(member.totalAmount)}
              </p>
              {singleResult &&
                (firstBreakdown?.globalDiscountShare ?? 0) > 0 && (
                  <p className="text-[11px] font-medium text-green-600 tabular-nums">
                    {formatSignedRupiah(
                      -(firstBreakdown?.globalDiscountShare ?? 0),
                    )}
                  </p>
                )}
            </div>
          </div>

          {member.billShares.map((share, billIdx) => {
            const showBillSubheader = !isSingleBill;
            const showItemDetails = share.mode === "itemized";

            if (!showBillSubheader && !showItemDetails) return null;

            return (
              <div
                key={share.billId}
                className="border-t border-zinc-100 pt-2.5 space-y-1.5"
              >
                {showBillSubheader && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-zinc-800 truncate">
                      {t.billsList.billBadge(billIdx + 1)} -{" "}
                      {share.billName.trim()}
                    </span>
                    <span className="font-bold text-zinc-900 tabular-nums shrink-0">
                      {formatRupiah(share.breakdown.finalTotal)}
                    </span>
                  </div>
                )}

                {showItemDetails && (
                  <MemberBreakdownRows breakdown={share.breakdown} />
                )}
              </div>
            );
          })}
        </article>
      );
    },
  );

MemberBreakdownCard.displayName = "MemberBreakdownCard";
