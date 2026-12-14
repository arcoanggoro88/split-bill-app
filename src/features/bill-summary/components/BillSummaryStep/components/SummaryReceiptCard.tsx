"use client";

import React, { useMemo } from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  MemberAvatar,
  MemberBreakdownRows,
  PaymentMethodIcon,
} from "@/shared/components";
import {
  MultiBillCalculationResult,
  SplitSessionState,
} from "@/shared/types/bill.types";
import { formatBillDate } from "@/shared/utils/date";
import {
  formatRupiah,
  formatSharePercent,
  formatSignedRupiah,
} from "@/shared/utils/formatCurrency";
import {
  formatAssignedBillsLabel,
  formatPaymentMethodTitle,
} from "@/shared/utils/paymentMethods";
import { EXPORT_CARD_WIDTH_PX } from "../../../constants/summaryConfig";
import { deriveSummaryViewModel } from "../../../utils/deriveSummaryViewModel";

interface SummaryReceiptCardProps {
  session: SplitSessionState;
  summary: MultiBillCalculationResult;
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * Dedicated export-safe receipt organism rendered at fixed 400px width for `html-to-image` (pixelRatio: 2).
 */
export const SummaryReceiptCard: React.FC<SummaryReceiptCardProps> = React.memo(
  ({ session, summary, ref }) => {
    const { language, t } = useLanguage();
    const dateText = formatBillDate(session.confirmedAt, language);

    const vm = useMemo(
      () => deriveSummaryViewModel(session, summary, t),
      [session, summary, t],
    );

    const headerSubtitle = vm.singleResult
      ? vm.singleResult.calculation.mode === "equal"
        ? t.summary.modeEqualLabel
        : t.summary.modeItemizedLabel
      : t.billsList.billCountLabel(summary.billResults.length);

    return (
      <div
        ref={ref}
        style={{ width: EXPORT_CARD_WIDTH_PX }}
        className="bg-[#FAF8F6] p-4 font-sans text-zinc-900 select-none"
      >
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
          <div className="bg-[#EA580C] text-white px-5 pt-4 pb-5">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold tracking-tight lowercase">
                {t.common.brand}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-orange-100">
                {dateText}
              </span>
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              {vm.heroTitle}
            </p>
            <p className="text-[11px] font-medium text-orange-100 mt-0.5">
              {headerSubtitle} - {summary.memberSummaries.length}{" "}
              {summary.memberSummaries.length === 1
                ? t.common.person
                : t.common.people}
            </p>

            <div className="mt-3 pt-3 border-t border-white/20 flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-orange-100">
                {t.summary.grandTotalLabel}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight tabular-nums text-white">
                  {formatRupiah(summary.grandTotal)}
                </span>
                <span className="text-xs font-semibold text-orange-100">
                  {t.common.idr}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {!vm.isSingleBill && (
              <div className="rounded-xl border border-zinc-200 bg-[#FAF8F6] p-3 space-y-1.5 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                  {t.summary.billsIncludedTitle}
                </p>
                {summary.billResults.map(({ bill, calculation }, idx) => (
                  <div
                    key={bill.id}
                    className="flex items-center justify-between gap-2 text-zinc-700"
                  >
                    <span className="truncate font-medium">
                      {idx + 1}. {bill.billName.trim()}
                    </span>
                    <span className="font-bold text-zinc-900 tabular-nums shrink-0">
                      {formatRupiah(calculation.grandTotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              {t.summary.memberBreakdownTitle}
            </p>

            <div className="space-y-2.5">
              {summary.memberSummaries.map((member) => {
                const firstBreakdown = member.billShares[0]?.breakdown;
                return (
                  <div
                    key={member.memberId}
                    className="rounded-xl border border-zinc-200 bg-[#FAF8F6] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MemberAvatar
                          name={member.memberName}
                          size="md"
                          tone="orange"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-zinc-900 truncate">
                            {member.memberName}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {vm.singleResult
                              ? vm.singleResult.calculation.mode === "equal"
                                ? (firstBreakdown?.weight ?? 0) > 0
                                  ? t.summary.equalShareMeta(
                                      vm.singleEqualActiveCount,
                                    )
                                  : t.splitCalculator.notParticipatingLabel
                                : t.summary.itemizedMeta(
                                    firstBreakdown?.itemShares.length ?? 0,
                                    formatSharePercent(
                                      firstBreakdown?.weight ?? 0,
                                    ),
                                  )
                              : t.billsList.billCountLabel(
                                  member.billShares.length,
                                )}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">
                        {formatRupiah(member.totalAmount)}
                      </span>
                    </div>

                    {member.billShares.map((share) => {
                      const showBillHeader = !vm.isSingleBill;
                      const showItemDetails = share.mode === "itemized";
                      if (!showBillHeader && !showItemDetails) return null;

                      return (
                        <div
                          key={share.billId}
                          className="pt-2 border-t border-zinc-200/80 space-y-1 text-xs"
                        >
                          {showBillHeader && (
                            <div className="flex items-center justify-between gap-2 text-zinc-800 font-semibold">
                              <span className="truncate">
                                {share.billName.trim()}
                              </span>
                              <span className="tabular-nums shrink-0">
                                {formatRupiah(share.breakdown.finalTotal)}
                              </span>
                            </div>
                          )}

                          {showItemDetails && (
                            <MemberBreakdownRows
                              breakdown={share.breakdown}
                              compact
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {vm.singleResult &&
              vm.singleResult.calculation.mode === "itemized" && (
                <div className="pt-3 border-t border-zinc-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-zinc-600">
                    <span>{t.splitCalculator.itemsSubtotalLabel}</span>
                    <span className="font-medium text-zinc-800 tabular-nums">
                      {formatRupiah(
                        vm.singleResult.calculation.itemsSubtotal,
                      )}
                    </span>
                  </div>
                  {vm.singleResult.calculation.globalDiscountTotal > 0 && (
                    <div className="flex items-center justify-between text-green-600">
                      <span>{t.summary.globalDiscountLine}</span>
                      <span className="font-medium tabular-nums">
                        {formatSignedRupiah(
                          -vm.singleResult.calculation.globalDiscountTotal,
                        )}
                      </span>
                    </div>
                  )}
                  {vm.singleResult.calculation.taxTotal > 0 && (
                    <div className="flex items-center justify-between text-zinc-600">
                      <span>{t.summary.taxLine}</span>
                      <span className="font-medium tabular-nums">
                        {formatSignedRupiah(
                          vm.singleResult.calculation.taxTotal,
                        )}
                      </span>
                    </div>
                  )}
                  {vm.singleResult.calculation.serviceFeeTotal > 0 && (
                    <div className="flex items-center justify-between text-zinc-600">
                      <span>{t.summary.serviceFeeLine}</span>
                      <span className="font-medium tabular-nums">
                        {formatSignedRupiah(
                          vm.singleResult.calculation.serviceFeeTotal,
                        )}
                      </span>
                    </div>
                  )}
                  {vm.singleResult.calculation.deliveryFeeTotal > 0 && (
                    <div className="flex items-center justify-between text-zinc-600">
                      <span>{t.summary.deliveryFeeLine}</span>
                      <span className="font-medium tabular-nums">
                        {formatSignedRupiah(
                          vm.singleResult.calculation.deliveryFeeTotal,
                        )}
                      </span>
                    </div>
                  )}
                  {vm.singleResult.bill.components.extraComponentsEnabled !==
                    false &&
                    vm.singleResult.bill.components.customComponents
                      .filter((c) => c.enabled && c.amount > 0)
                      .map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between text-zinc-600"
                        >
                          <span>
                            {c.label.trim() || t.summary.customFeeFallback}
                          </span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(c.amount)}
                          </span>
                        </div>
                      ))}
                  <div className="pt-2 mt-1 border-t border-zinc-200 flex items-center justify-between text-sm font-bold text-zinc-900">
                    <span>{t.summary.grandTotalLabel}</span>
                    <span className="tabular-nums">
                      {formatRupiah(vm.singleResult.calculation.grandTotal)}
                    </span>
                  </div>
                </div>
              )}

            {vm.hasPaymentSection && (
              <div className="rounded-xl bg-[#FFF3EB] border border-orange-200 p-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#C2410C]">
                  {t.summary.paymentInfoTitle}
                </p>

                {vm.activePaymentMethods.length > 0 && (
                  <div className="space-y-1.5">
                    {vm.activePaymentMethods.map((dest) => {
                      const title = formatPaymentMethodTitle(dest, {
                        bankTransfer: t.billSetup.paymentProviderBankTransfer,
                        other: t.billSetup.paymentProviderOther,
                      });
                      const acct = dest.accountNumber.trim();
                      const holder = dest.accountHolder.trim();
                      const note = formatAssignedBillsLabel(
                        dest,
                        session.bills,
                        t.billsList.billBadge,
                      );

                      return (
                        <div key={dest.id} className="flex items-start gap-2">
                          <PaymentMethodIcon
                            provider={dest.provider}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1 leading-snug">
                            <p className="text-xs font-semibold text-zinc-900">
                              {title}
                              {acct && (
                                <span className="font-bold tabular-nums">
                                  {" "}
                                  — {acct}
                                </span>
                              )}
                            </p>
                            {holder && (
                              <p className="text-[11px] text-zinc-600">
                                {t.summary.paymentHolderPrefix} {holder}
                              </p>
                            )}
                            {note && (
                              <p className="text-[11px] text-[#C2410C] font-medium">
                                {note}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {vm.trimmedPaymentNote && (
                  <p className="text-xs font-medium text-zinc-800 whitespace-pre-wrap leading-relaxed">
                    {vm.trimmedPaymentNote}
                  </p>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-zinc-100 text-center">
              <p className="text-[11px] font-medium text-zinc-400">
                {t.common.footerBrand}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

SummaryReceiptCard.displayName = "SummaryReceiptCard";
