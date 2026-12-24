"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { FloatingActionDock, InlineBackButton } from "@/shared/components";
import {
  MultiBillCalculationResult,
  SplitSessionState,
} from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { COPY_FEEDBACK_DURATION_MS } from "../../constants/summaryConfig";
import { deriveSummaryViewModel } from "../../utils/deriveSummaryViewModel";
import {
  downloadSummaryPdf,
  downloadSummaryPng,
  shareSummaryPng,
} from "../../utils/exportSummaryImage";
import { formatPaymentClipboardText } from "../../utils/formatPaymentClipboardText";
import {
  copyTextToClipboard,
  formatMultiBillWhatsappText,
  shareWhatsappSummary,
} from "../../utils/formatWhatsappText";
import {
  IncludedBillsCard,
  MemberBreakdownCard,
  PaymentInfoSummaryCard,
  ReceiptTotalsCard,
  ResetSessionConfirmDialog,
  ShareActionBar,
  SummaryHeroHeader,
  SummaryReceiptCard,
} from "./components";

interface BillSummaryStepProps {
  session: SplitSessionState;
  summary: MultiBillCalculationResult;
  onEditPayment: () => void;
  onResetSession: () => void;
  onShowToast: (message: string) => void;
}

export const BillSummaryStep: React.FC<BillSummaryStepProps> = React.memo(
  ({ session, summary, onEditPayment, onResetSession, onShowToast }) => {
    const { language, t } = useLanguage();
    const receiptRef = useRef<HTMLDivElement | null>(null);
    const paymentCopyTimerRef = useRef<number | null>(null);
    const methodCopyTimerRef = useRef<number | null>(null);

    const [isExporting, setIsExporting] = useState(false);
    const [paymentCopied, setPaymentCopied] = useState(false);
    const [copiedMethodId, setCopiedMethodId] = useState<string | null>(null);
    const [resetDialogOpen, setResetDialogOpen] = useState(false);

    useEffect(() => {
      return () => {
        if (paymentCopyTimerRef.current !== null) {
          window.clearTimeout(paymentCopyTimerRef.current);
        }
        if (methodCopyTimerRef.current !== null) {
          window.clearTimeout(methodCopyTimerRef.current);
        }
      };
    }, []);

    const vm = useMemo(
      () => deriveSummaryViewModel(session, summary, t),
      [session, summary, t],
    );

    const handleShareWhatsapp = useCallback(() => {
      const text = formatMultiBillWhatsappText(session, summary, language);
      shareWhatsappSummary(text);
      onShowToast(t.summary.toastWhatsappCopied);
    }, [language, onShowToast, session, summary, t]);

    const handleSharePng = useCallback(async () => {
      if (!receiptRef.current || isExporting) return;
      setIsExporting(true);
      try {
        const outcome = await shareSummaryPng(
          receiptRef.current,
          vm.exportFileTitle,
          vm.heroTitle,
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
    }, [isExporting, onShowToast, t, vm.exportFileTitle, vm.heroTitle]);

    const handleDownloadPng = useCallback(async () => {
      if (!receiptRef.current || isExporting) return;
      setIsExporting(true);
      try {
        await downloadSummaryPng(receiptRef.current, vm.exportFileTitle);
        onShowToast(t.summary.toastImageDownloaded);
      } catch {
        onShowToast(t.summary.toastExportFailed);
      } finally {
        setIsExporting(false);
      }
    }, [isExporting, onShowToast, t, vm.exportFileTitle]);

    const handleDownloadPdf = useCallback(async () => {
      if (!receiptRef.current || isExporting) return;
      setIsExporting(true);
      try {
        await downloadSummaryPdf(receiptRef.current, vm.exportFileTitle);
        onShowToast(t.summary.toastPdfDownloaded);
      } catch {
        onShowToast(t.summary.toastExportFailed);
      } finally {
        setIsExporting(false);
      }
    }, [isExporting, onShowToast, t, vm.exportFileTitle]);

    const handleCopyPaymentInfo = useCallback(async () => {
      const payload = formatPaymentClipboardText(
        vm.activePaymentMethods,
        session.bills,
        vm.trimmedPaymentNote,
        t,
      );
      if (!payload) return;
      await copyTextToClipboard(payload);
      setPaymentCopied(true);
      onShowToast(t.summary.paymentCopied);

      if (paymentCopyTimerRef.current !== null) {
        window.clearTimeout(paymentCopyTimerRef.current);
      }
      paymentCopyTimerRef.current = window.setTimeout(
        () => setPaymentCopied(false),
        COPY_FEEDBACK_DURATION_MS,
      );
    }, [
      onShowToast,
      session.bills,
      t,
      vm.activePaymentMethods,
      vm.trimmedPaymentNote,
    ]);

    const handleCopySingleMethod = useCallback(
      async (id: string, value: string) => {
        const clean = value.trim();
        if (!clean) return;
        await copyTextToClipboard(clean);
        setCopiedMethodId(id);
        onShowToast(t.summary.paymentNumberCopied);

        if (methodCopyTimerRef.current !== null) {
          window.clearTimeout(methodCopyTimerRef.current);
        }
        methodCopyTimerRef.current = window.setTimeout(() => {
          setCopiedMethodId((curr) => (curr === id ? null : curr));
        }, COPY_FEEDBACK_DURATION_MS);
      },
      [onShowToast, t],
    );

    const openResetDialog = useCallback(() => setResetDialogOpen(true), []);
    const closeResetDialog = useCallback(() => setResetDialogOpen(false), []);
    const handleConfirmReset = useCallback(() => {
      setResetDialogOpen(false);
      onResetSession();
    }, [onResetSession]);

    const diffAbs = Math.abs(summary.reconciliationDiff);
    const diffLabel = summary.isReconciled
      ? t.splitCalculator.matchesReceipt
      : summary.reconciliationDiff > 0
        ? t.splitCalculator.differenceOver(formatRupiah(diffAbs))
        : t.splitCalculator.differenceUnder(formatRupiah(diffAbs));

    return (
      <div className="flex-1 flex flex-col">
        <SummaryHeroHeader
          billName={vm.heroTitle}
          confirmedAt={session.confirmedAt}
          grandTotal={summary.grandTotal}
        />

        <main className="flex-1 px-4 pt-2 pb-32 space-y-5">
          <div className="space-y-2">
            <InlineBackButton
              label={t.steps.payment}
              onClick={onEditPayment}
            />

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
                  {vm.singleResult?.calculation.mode === "equal"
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
          </div>

          {vm.hasPaymentSection && (
            <PaymentInfoSummaryCard
              activePaymentMethods={vm.activePaymentMethods}
              bills={session.bills}
              trimmedPaymentNote={vm.trimmedPaymentNote}
              paymentCopied={paymentCopied}
              copiedMethodId={copiedMethodId}
              onCopyAll={handleCopyPaymentInfo}
              onCopyMethod={handleCopySingleMethod}
            />
          )}

          {!vm.isSingleBill && (
            <IncludedBillsCard billResults={summary.billResults} />
          )}

          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-bold tracking-tight text-zinc-900">
                {t.summary.memberBreakdownTitle}
              </h2>
              <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                {vm.singleResult
                  ? vm.singleResult.calculation.mode === "equal"
                    ? t.summary.modeEqualLabel
                    : t.summary.modeItemizedLabel
                  : t.billsList.billCountLabel(summary.billResults.length)}
              </span>
            </div>

            <div className="space-y-3">
              {summary.memberSummaries.map((member) => (
                <MemberBreakdownCard
                  key={member.memberId}
                  member={member}
                  isSingleBill={vm.isSingleBill}
                  singleResult={vm.singleResult}
                  singleEqualActiveCount={vm.singleEqualActiveCount}
                />
              ))}
            </div>
          </section>

          {vm.singleResult &&
            vm.singleResult.calculation.mode === "itemized" && (
              <ReceiptTotalsCard singleResult={vm.singleResult} />
            )}

          <ShareActionBar
            isExporting={isExporting}
            onShareWhatsapp={handleShareWhatsapp}
            onSharePng={handleSharePng}
            onDownloadPng={handleDownloadPng}
            onDownloadPdf={handleDownloadPdf}
          />
        </main>

        {/* Offscreen Export-Safe Receipt Card (400px fixed width for lazy html-to-image) */}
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

        <FloatingActionDock
          onBack={onEditPayment}
          backLabel={t.summary.editBillAria}
          primaryLabel={t.summary.btnDoneNewBill}
          primaryIcon={<RotateCcw className="size-4" strokeWidth={2} />}
          onPrimaryClick={openResetDialog}
          primaryVariant="subtle"
        />

        {resetDialogOpen && (
          <ResetSessionConfirmDialog
            open={resetDialogOpen}
            onClose={closeResetDialog}
            onConfirm={handleConfirmReset}
          />
        )}
      </div>
    );
  },
);

BillSummaryStep.displayName = "BillSummaryStep";
