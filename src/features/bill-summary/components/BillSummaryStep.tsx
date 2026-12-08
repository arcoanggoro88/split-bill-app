"use client";

import React, { useRef, useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Receipt,
  RotateCcw,
  Wallet,
} from "lucide-react";
import { useLanguage } from "../../../app/providers/LanguageProvider";
import { FloatingActionDock } from "../../../shared/components/FloatingActionDock";
import {
  deduplicatePaymentMethods,
  formatAssignedBillsLabel,
  formatPaymentMethodTitle,
  getActivePaymentMethods,
  PaymentMethodIcon,
} from "../../../shared/components/PaymentMethodIcon";
import {
  MultiBillCalculationResult,
  SplitSessionState,
} from "../../../shared/types/bill.types";
import {
  formatRupiah,
  formatSharePercent,
  formatSignedRupiah,
} from "../../../shared/utils/formatCurrency";
import {
  downloadSummaryPdf,
  downloadSummaryPng,
  shareSummaryPng,
} from "../utils/exportSummaryImage";
import {
  copyTextToClipboard,
  formatMultiBillWhatsappText,
  shareWhatsappSummary,
} from "../utils/formatWhatsappText";
import { ShareActionBar } from "./ShareActionBar";
import { SummaryHeroHeader } from "./SummaryHeroHeader";
import { SummaryReceiptCard } from "./SummaryReceiptCard";

interface BillSummaryStepProps {
  session: SplitSessionState;
  summary: MultiBillCalculationResult;
  onEditPayment: () => void;
  onResetSession: () => void;
  onShowToast: (message: string) => void;
}

export const BillSummaryStep: React.FC<BillSummaryStepProps> = ({
  session,
  summary,
  onEditPayment,
  onResetSession,
  onShowToast,
}) => {
  const { language, t } = useLanguage();
  const receiptRef = useRef<HTMLDivElement | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [paymentCopied, setPaymentCopied] = useState(false);
  const [copiedMethodId, setCopiedMethodId] = useState<string | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const validBillIdSet = new Set(session.bills.map((b) => b.id));
  const activePaymentMethods = deduplicatePaymentMethods(
    getActivePaymentMethods(session.paymentMethods),
    validBillIdSet,
  );
  const trimmedPaymentNote = session.paymentInfo.trim();
  const hasPaymentSection =
    activePaymentMethods.length > 0 || trimmedPaymentNote.length > 0;

  const isSingleBill = summary.billResults.length === 1;
  const singleResult = isSingleBill ? summary.billResults[0] : null;
  const singleEqualActiveCount =
    singleResult && singleResult.calculation.mode === "equal"
      ? singleResult.calculation.memberBreakdowns.filter((m) => m.weight > 0).length
      : 0;
  const exportFileTitle = singleResult
    ? singleResult.bill.billName.trim()
    : `splitz-${summary.billResults.length}-bills`;
  const heroTitle = singleResult
    ? singleResult.bill.billName.trim()
    : t.summary.multiBillTitle(summary.billResults.length);

  const handleShareWhatsapp = () => {
    const text = formatMultiBillWhatsappText(session, summary, language);
    shareWhatsappSummary(text);
    onShowToast(t.summary.toastWhatsappCopied);
  };

  const handleSharePng = async () => {
    if (!receiptRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const outcome = await shareSummaryPng(
        receiptRef.current,
        exportFileTitle,
        heroTitle,
      );
      if (outcome === "shared") {
        onShowToast(t.summary.toastImageShared);
      } else if (outcome === "fallback-downloaded") {
        onShowToast(t.summary.toastImageFallbackDownload);
      }
    } catch {
      onShowToast(t.summary.toastExportFailed);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPng = async () => {
    if (!receiptRef.current || isExporting) return;
    setIsExporting(true);
    try {
      await downloadSummaryPng(receiptRef.current, exportFileTitle);
      onShowToast(t.summary.toastImageDownloaded);
    } catch {
      onShowToast(t.summary.toastExportFailed);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!receiptRef.current || isExporting) return;
    setIsExporting(true);
    try {
      await downloadSummaryPdf(receiptRef.current, exportFileTitle);
      onShowToast(t.summary.toastPdfDownloaded);
    } catch {
      onShowToast(t.summary.toastExportFailed);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyPaymentInfo = async () => {
    const lines: string[] = activePaymentMethods.map((dest) => {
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
      const details = [
        acct,
        holder ? `${t.summary.paymentHolderPrefix} ${holder}` : "",
        note ? `[${note}]` : "",
      ]
        .filter(Boolean)
        .join(" ");
      return details ? `${title}: ${details}` : title;
    });
    if (trimmedPaymentNote) {
      lines.push(trimmedPaymentNote);
    }
    const payload = lines.join("\n").trim();
    if (!payload) return;
    await copyTextToClipboard(payload);
    setPaymentCopied(true);
    onShowToast(t.summary.paymentCopied);
    window.setTimeout(() => setPaymentCopied(false), 2000);
  };

  const handleCopySingleMethod = async (id: string, value: string) => {
    const clean = value.trim();
    if (!clean) return;
    await copyTextToClipboard(clean);
    setCopiedMethodId(id);
    onShowToast(t.summary.paymentNumberCopied);
    window.setTimeout(() => {
      setCopiedMethodId((curr) => (curr === id ? null : curr));
    }, 2000);
  };

  const handleConfirmReset = () => {
    setResetDialogOpen(false);
    onResetSession();
  };

  const diffAbs = Math.abs(summary.reconciliationDiff);
  const diffLabel = summary.isReconciled
    ? t.splitCalculator.matchesReceipt
    : summary.reconciliationDiff > 0
      ? t.splitCalculator.differenceOver(formatRupiah(diffAbs))
      : t.splitCalculator.differenceUnder(formatRupiah(diffAbs));

  return (
    <div className="flex-1 flex flex-col">
      <SummaryHeroHeader
        billName={heroTitle}
        confirmedAt={session.confirmedAt}
        grandTotal={summary.grandTotal}
      />

      <main className="flex-1 px-4 pt-4 pb-28 space-y-5">
        {/* Status & Reconciliation Strip */}
        <div className="bg-white rounded-2xl px-4 py-3 border border-zinc-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {summary.isReconciled ? (
              <CheckCircle2
                className="size-4 text-green-600 shrink-0"
                strokeWidth={2}
              />
            ) : (
              <AlertCircle
                className="size-4 text-amber-600 shrink-0"
                strokeWidth={2}
              />
            )}
            <span
              className={`text-xs font-semibold truncate ${
                summary.isReconciled ? "text-green-700" : "text-amber-700"
              }`}
            >
              {singleResult?.calculation.mode === "equal"
                ? t.summary.modeEqualLabel
                : diffLabel}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold shrink-0 tabular-nums">
            {summary.memberSummaries.length}{" "}
            {summary.memberSummaries.length === 1
              ? t.common.person
              : t.common.people}
          </span>
        </div>

        {/* Multi-Recipient Payment Info Card */}
        {hasPaymentSection && (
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
                onClick={handleCopyPaymentInfo}
                aria-label={t.summary.paymentCopyAll}
                className="min-h-[36px] px-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                {paymentCopied ? (
                  <Check
                    className="size-3.5 text-green-600"
                    strokeWidth={2.25}
                  />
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
                {activePaymentMethods.map((dest) => {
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
                  const copyTarget = acct || holder || title;
                  const isCopied = copiedMethodId === dest.id;

                  return (
                    <li
                      key={dest.id}
                      className="rounded-xl bg-[#FAF8F6] border border-zinc-200/70 p-2.5 flex items-center gap-3"
                    >
                      <PaymentMethodIcon
                        provider={dest.provider}
                        size="md"
                        active
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-zinc-700 truncate">
                          {title}
                        </p>
                        {acct && (
                          <p className="text-sm font-bold text-zinc-900 tabular-nums truncate">
                            {acct}
                          </p>
                        )}
                        {holder && (
                          <p className="text-xs text-zinc-500 truncate">
                            {t.summary.paymentHolderPrefix} {holder}
                          </p>
                        )}
                        {note && (
                          <p className="text-[11px] font-medium text-orange-700 truncate mt-0.5">
                            {note}
                          </p>
                        )}
                      </div>
                      <IconButton
                        onClick={() =>
                          handleCopySingleMethod(dest.id, copyTarget)
                        }
                        aria-label={`${t.common.copy} ${title}`}
                        sx={{
                          width: 44,
                          height: 44,
                          mr: -0.5,
                          borderRadius: "12px",
                          backgroundColor: "#FFFFFF",
                          border: "1px solid rgba(228, 228, 231, 0.8)",
                          color: "#3F3F46",
                          "&:hover": { backgroundColor: "#F4F4F5" },
                        }}
                      >
                        {isCopied ? (
                          <Check
                            className="size-4 text-green-600"
                            strokeWidth={2.25}
                          />
                        ) : (
                          <Copy className="size-4" strokeWidth={1.75} />
                        )}
                      </IconButton>
                    </li>
                  );
                })}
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
        )}

        {/* Included Bills List (when > 1 bill) */}
        {!isSingleBill && (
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
              {summary.billResults.map(({ bill, calculation }, idx) => (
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
        )}

        {/* Full Per-Member Breakdown Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">
              {t.summary.memberBreakdownTitle}
            </h2>
            <span className="text-xs font-semibold text-zinc-500 tabular-nums">
              {singleResult
                ? singleResult.calculation.mode === "equal"
                  ? t.summary.modeEqualLabel
                  : t.summary.modeItemizedLabel
                : t.billsList.billCountLabel(summary.billResults.length)}
            </span>
          </div>

          <div className="space-y-3">
            {summary.memberSummaries.map((member) => (
              <article
                key={member.memberId}
                className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5"
              >
                {/* Header Row */}
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 select-none">
                    {member.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-semibold text-zinc-900 truncate">
                      {member.memberName}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {singleResult
                        ? singleResult.calculation.mode === "equal"
                          ? (member.billShares[0]?.breakdown.weight ?? 0) > 0
                            ? t.summary.equalShareMeta(singleEqualActiveCount)
                            : t.splitCalculator.notParticipatingLabel
                          : t.summary.itemizedMeta(
                              member.billShares[0]?.breakdown.itemShares
                                .length ?? 0,
                              formatSharePercent(
                                member.billShares[0]?.breakdown.weight ?? 0,
                              ),
                            )
                        : t.billsList.billCountLabel(member.billShares.length)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[15px] font-bold text-zinc-900 tabular-nums">
                      {formatRupiah(member.totalAmount)}
                    </p>
                    {singleResult &&
                      (member.billShares[0]?.breakdown.globalDiscountShare ??
                        0) > 0 && (
                        <p className="text-[11px] font-medium text-green-600 tabular-nums">
                          {formatSignedRupiah(
                            -(
                              member.billShares[0]?.breakdown
                                .globalDiscountShare ?? 0
                            ),
                          )}
                        </p>
                      )}
                  </div>
                </div>

                {/* Per-Bill / Itemized Breakdown Lines */}
                {member.billShares.map((share, billIdx) => {
                  const b = share.breakdown;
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
                            {formatRupiah(b.finalTotal)}
                          </span>
                        </div>
                      )}

                      {showItemDetails && (
                        <>
                          {b.itemShares.length === 0 ? (
                            <p className="text-xs text-zinc-400 italic">
                              {t.summary.noAssignedItems}
                            </p>
                          ) : (
                            b.itemShares.map((item) => (
                              <div
                                key={item.itemId}
                                className="flex items-start justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0 text-zinc-700">
                                  <span className="font-medium text-zinc-800">
                                    {item.itemName}
                                  </span>
                                  {item.sharedCount > 1 && (
                                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[10px] font-semibold">
                                      {t.summary.sharedTag(item.sharedCount)}
                                    </span>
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
                            ))
                          )}

                          {(b.globalDiscountShare > 0 ||
                            b.taxShare > 0 ||
                            b.serviceFeeShare > 0 ||
                            b.additionalFeeShare > 0) && (
                            <div className="pt-1.5 mt-1.5 border-t border-dashed border-zinc-100 space-y-1 text-xs">
                              {b.globalDiscountShare > 0 && (
                                <div className="flex items-center justify-between gap-2 text-green-600">
                                  <span>{t.summary.globalDiscountLine}</span>
                                  <span className="font-medium tabular-nums">
                                    {formatSignedRupiah(-b.globalDiscountShare)}
                                  </span>
                                </div>
                              )}
                              {b.taxShare > 0 && (
                                <div className="flex items-center justify-between gap-2 text-zinc-600">
                                  <span>{t.summary.taxLine}</span>
                                  <span className="font-medium tabular-nums">
                                    {formatSignedRupiah(b.taxShare)}
                                  </span>
                                </div>
                              )}
                              {b.serviceFeeShare > 0 && (
                                <div className="flex items-center justify-between gap-2 text-zinc-600">
                                  <span>{t.summary.serviceFeeLine}</span>
                                  <span className="font-medium tabular-nums">
                                    {formatSignedRupiah(b.serviceFeeShare)}
                                  </span>
                                </div>
                              )}
                              {b.deliveryFeeShare > 0 && (
                                <div className="flex items-center justify-between gap-2 text-zinc-600">
                                  <span>{t.summary.deliveryFeeLine}</span>
                                  <span className="font-medium tabular-nums">
                                    {formatSignedRupiah(b.deliveryFeeShare)}
                                  </span>
                                </div>
                              )}
                              {b.customFeeShares.map(
                                (custom) =>
                                  custom.amount > 0 && (
                                    <div
                                      key={custom.id}
                                      className="flex items-center justify-between gap-2 text-zinc-600"
                                    >
                                      <span>
                                        {custom.label.trim() ||
                                          t.summary.customFeeFallback}
                                      </span>
                                      <span className="font-medium tabular-nums">
                                        {formatSignedRupiah(custom.amount)}
                                      </span>
                                    </div>
                                  ),
                              )}
                            </div>
                          )}

                          {b.isClampedToZero && (
                            <p className="pt-1 text-[11px] font-medium text-amber-600">
                              {t.summary.clampedZeroNote}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </article>
            ))}
          </div>
        </section>

        {/* Receipt Component Totals Card (Single Itemized Mode) */}
        {singleResult && singleResult.calculation.mode === "itemized" && (
          <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2">
            <h2 className="text-[15px] font-semibold text-zinc-900">
              {t.summary.receiptTotalsTitle}
            </h2>
            <div className="space-y-1.5 text-xs pt-1">
              <div className="flex items-center justify-between text-zinc-600">
                <span>{t.splitCalculator.itemsSubtotalLabel}</span>
                <span className="font-medium text-zinc-800 tabular-nums">
                  {formatRupiah(singleResult.calculation.itemsSubtotal)}
                </span>
              </div>
              {singleResult.calculation.globalDiscountTotal > 0 && (
                <div className="flex items-center justify-between text-green-600">
                  <span>{t.summary.globalDiscountLine}</span>
                  <span className="font-medium tabular-nums">
                    {formatSignedRupiah(
                      -singleResult.calculation.globalDiscountTotal,
                    )}
                  </span>
                </div>
              )}
              {singleResult.calculation.taxTotal > 0 && (
                <div className="flex items-center justify-between text-zinc-600">
                  <span>{t.summary.taxLine}</span>
                  <span className="font-medium tabular-nums">
                    {formatSignedRupiah(singleResult.calculation.taxTotal)}
                  </span>
                </div>
              )}
              {singleResult.calculation.serviceFeeTotal > 0 && (
                <div className="flex items-center justify-between text-zinc-600">
                  <span>{t.summary.serviceFeeLine}</span>
                  <span className="font-medium tabular-nums">
                    {formatSignedRupiah(
                      singleResult.calculation.serviceFeeTotal,
                    )}
                  </span>
                </div>
              )}
              {singleResult.calculation.deliveryFeeTotal > 0 && (
                <div className="flex items-center justify-between text-zinc-600">
                  <span>{t.summary.deliveryFeeLine}</span>
                  <span className="font-medium tabular-nums">
                    {formatSignedRupiah(
                      singleResult.calculation.deliveryFeeTotal,
                    )}
                  </span>
                </div>
              )}
              {singleResult.bill.components.extraComponentsEnabled !== false &&
                singleResult.bill.components.customComponents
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
              <div className="pt-2.5 mt-2 border-t border-zinc-100 flex items-center justify-between text-sm font-bold text-zinc-900">
                <span>{t.summary.grandTotalLabel}</span>
                <span className="tabular-nums">
                  {formatRupiah(singleResult.calculation.grandTotal)}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Dedicated Share & Export Bar */}
        <ShareActionBar
          isExporting={isExporting}
          onShareWhatsapp={handleShareWhatsapp}
          onSharePng={handleSharePng}
          onDownloadPng={handleDownloadPng}
          onDownloadPdf={handleDownloadPdf}
        />
      </main>

      {/* Offscreen Export-Safe Receipt Card (400px fixed width for html-to-image) */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none"
      >
        <SummaryReceiptCard
          ref={receiptRef}
          session={session}
          summary={summary}
        />
      </div>

      {/* Floating Bottom Action Dock */}
      <FloatingActionDock
        onBack={onEditPayment}
        backLabel={t.summary.editBillAria}
        primaryLabel={t.summary.btnDoneNewBill}
        primaryIcon={<RotateCcw className="size-4" strokeWidth={2} />}
        onPrimaryClick={() => setResetDialogOpen(true)}
        primaryVariant="subtle"
      />

      {/* Scoped MUI Dialog for Instant localStorage Wipe Confirmation */}
      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        aria-labelledby="reset-bill-dialog-title"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="size-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <RotateCcw className="size-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2
                id="reset-bill-dialog-title"
                className="text-base font-semibold text-zinc-900"
              >
                {t.summary.resetDialogTitle}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed mt-1">
                {t.summary.resetDialogDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              variant="text"
              onClick={() => setResetDialogOpen(false)}
              sx={{
                minHeight: 44,
                px: 2,
                backgroundColor: "#F4F4F5",
                color: "#3F3F46",
                "&:hover": { backgroundColor: "#E4E4E7" },
              }}
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleConfirmReset}
              sx={{ minHeight: 44, px: 2 }}
            >
              {t.summary.resetDialogConfirm}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
