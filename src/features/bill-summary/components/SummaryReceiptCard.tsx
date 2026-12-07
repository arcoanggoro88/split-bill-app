import { forwardRef } from 'react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import {
  formatPaymentMethodTitle,
  getActivePaymentMethods,
  PaymentMethodIcon,
} from '../../../shared/components/PaymentMethodIcon';
import { BillState, SplitCalculationResult } from '../../../shared/types/bill.types';
import {
  formatBillDate,
  formatRupiah,
  formatSharePercent,
  formatSignedRupiah,
} from '../../../shared/utils/formatCurrency';

interface SummaryReceiptCardProps {
  bill: BillState;
  calculation: SplitCalculationResult;
}

/**
 * Dedicated export-safe receipt template rendered at fixed 400px width for `html-to-image` (pixelRatio: 2).
 * Strictly follows DESIGN.md Section 8: solid colors only, zero gradients, zero backdrop-blur,
 * zero external cross-origin assets, zero emojis, full uncollapsed breakdowns.
 */
export const SummaryReceiptCard = forwardRef<HTMLDivElement, SummaryReceiptCardProps>(
  ({ bill, calculation }, ref) => {
    const { language, t } = useLanguage();
    const dateText = formatBillDate(bill.confirmedAt, language);
    const modeLabel =
      calculation.mode === 'equal' ? t.summary.modeEqualLabel : t.summary.modeItemizedLabel;
    const activePaymentMethods = getActivePaymentMethods(bill.paymentMethods);
    const trimmedPaymentNote = bill.paymentInfo.trim();
    const hasPaymentSection =
      activePaymentMethods.length > 0 || trimmedPaymentNote.length > 0;

    return (
      <div
        ref={ref}
        style={{ width: 400 }}
        className="bg-[#FAF8F6] p-4 font-sans text-zinc-900 select-none"
      >
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
          {/* Solid Brand Header Banner (no gradients) */}
          <div className="bg-[#EA580C] text-white px-5 pt-4 pb-5">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold tracking-tight lowercase">
                {t.common.brand}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-orange-100">
                {dateText}
              </span>
            </div>

            <p className="mt-3 text-sm font-semibold text-white">{bill.billName.trim()}</p>
            <p className="text-[11px] font-medium text-orange-100 mt-0.5">
              {modeLabel} • {calculation.memberBreakdowns.length}{' '}
              {calculation.memberBreakdowns.length === 1 ? t.common.person : t.common.people}
            </p>

            <div className="mt-3 pt-3 border-t border-white/20 flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-orange-100">
                {t.summary.grandTotalLabel}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight tabular-nums text-white">
                  {formatRupiah(calculation.grandTotal)}
                </span>
                <span className="text-xs font-semibold text-orange-100">{t.common.idr}</span>
              </div>
            </div>
          </div>

          {/* Uncollapsed Per-Member Breakdowns */}
          <div className="p-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              {t.summary.memberBreakdownTitle}
            </p>

            <div className="space-y-2.5">
              {calculation.memberBreakdowns.map((member) => (
                <div
                  key={member.memberId}
                  className="rounded-xl border border-zinc-200 bg-[#FAF8F6] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-full bg-[#FFF3EB] border border-orange-200 text-[#C2410C] text-[11px] font-bold flex items-center justify-center shrink-0">
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 truncate">
                          {member.memberName}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {calculation.mode === 'equal'
                            ? t.summary.equalShareMeta(calculation.memberBreakdowns.length)
                            : t.summary.itemizedMeta(
                                member.itemShares.length,
                                formatSharePercent(member.weight)
                              )}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">
                      {formatRupiah(member.finalTotal)}
                    </span>
                  </div>

                  {calculation.mode === 'itemized' && (
                    <div className="mt-2.5 pt-2 border-t border-zinc-200/80 space-y-1 text-xs">
                      {member.itemShares.length === 0 ? (
                        <p className="text-zinc-400 italic">{t.summary.noAssignedItems}</p>
                      ) : (
                        member.itemShares.map((item) => (
                          <div
                            key={item.itemId}
                            className="flex items-start justify-between gap-2 text-zinc-700"
                          >
                            <span className="min-w-0">
                              {item.itemName}
                              {item.sharedCount > 1 && (
                                <span className="text-zinc-500">
                                  {' '}
                                  ({t.summary.sharedTag(item.sharedCount)})
                                </span>
                              )}
                              {item.itemDiscount > 0 && (
                                <span className="text-green-600">
                                  {' '}
                                  [{t.summary.itemDiscountNote(formatRupiah(item.itemDiscount))}]
                                </span>
                              )}
                            </span>
                            <span className="font-medium tabular-nums shrink-0">
                              {formatRupiah(item.shareAmount)}
                            </span>
                          </div>
                        ))
                      )}

                      {member.globalDiscountShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-green-600">
                          <span>{t.summary.globalDiscountLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(-member.globalDiscountShare)}
                          </span>
                        </div>
                      )}
                      {member.taxShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-zinc-600">
                          <span>{t.summary.taxLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(member.taxShare)}
                          </span>
                        </div>
                      )}
                      {member.serviceFeeShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-zinc-600">
                          <span>{t.summary.serviceFeeLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(member.serviceFeeShare)}
                          </span>
                        </div>
                      )}
                      {member.deliveryFeeShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-zinc-600">
                          <span>{t.summary.deliveryFeeLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(member.deliveryFeeShare)}
                          </span>
                        </div>
                      )}
                      {member.customFeeShares.map(
                        (custom) =>
                          custom.amount > 0 && (
                            <div
                              key={custom.id}
                              className="flex items-center justify-between gap-2 text-zinc-600"
                            >
                              <span>{custom.label.trim() || t.summary.customFeeFallback}</span>
                              <span className="font-medium tabular-nums">
                                {formatSignedRupiah(custom.amount)}
                              </span>
                            </div>
                          )
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Receipt Totals Summary (Itemized Mode) */}
            {calculation.mode === 'itemized' && (
              <div className="pt-3 border-t border-zinc-200 space-y-1 text-xs">
                <div className="flex items-center justify-between text-zinc-600">
                  <span>{t.splitCalculator.itemsSubtotalLabel}</span>
                  <span className="font-medium tabular-nums">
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
                    <div key={c.id} className="flex items-center justify-between text-zinc-600">
                      <span>{c.label.trim() || t.summary.customFeeFallback}</span>
                      <span className="font-medium tabular-nums">
                        {formatSignedRupiah(c.amount)}
                      </span>
                    </div>
                  ))}
                <div className="pt-2 mt-1 border-t border-zinc-200 flex items-center justify-between text-sm font-bold text-zinc-900">
                  <span>{t.summary.grandTotalLabel}</span>
                  <span className="tabular-nums">{formatRupiah(calculation.grandTotal)}</span>
                </div>
              </div>
            )}

            {/* Optional Payment Info Block */}
            {hasPaymentSection && (
              <div className="rounded-xl bg-[#FFF3EB] border border-orange-200 p-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#C2410C]">
                  {t.summary.paymentInfoTitle}
                </p>

                {activePaymentMethods.length > 0 && (
                  <div className="space-y-1.5">
                    {activePaymentMethods.map((dest) => {
                      const title = formatPaymentMethodTitle(dest, {
                        bankTransfer: t.billSetup.paymentProviderBankTransfer,
                        other: t.billSetup.paymentProviderOther,
                      });
                      const acct = dest.accountNumber.trim();
                      const holder = dest.accountHolder.trim();

                      return (
                        <div key={dest.id} className="flex items-start gap-2">
                          <PaymentMethodIcon provider={dest.provider} size="sm" />
                          <div className="min-w-0 flex-1 leading-snug">
                            <p className="text-xs font-semibold text-zinc-900">
                              {title}
                              {acct && (
                                <span className="font-bold tabular-nums"> — {acct}</span>
                              )}
                            </p>
                            {holder && (
                              <p className="text-[11px] text-zinc-600">
                                {t.summary.paymentHolderPrefix} {holder}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {trimmedPaymentNote && (
                  <p className="text-xs font-medium text-zinc-800 whitespace-pre-wrap leading-relaxed">
                    {trimmedPaymentNote}
                  </p>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="pt-2 border-t border-zinc-100 text-center">
              <p className="text-[11px] font-medium text-zinc-400">{t.common.footerBrand}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

SummaryReceiptCard.displayName = 'SummaryReceiptCard';
