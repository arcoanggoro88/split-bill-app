"use client";

import React, { useCallback, useState } from "react";
import { ArrowRight, CheckCircle2, Receipt, Users, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  DashedAddButton,
  EmptyStateCard,
  FloatingActionDock,
  InlineBackButton,
} from "@/shared/components";
import {
  BillEntry,
  Member,
  MultiBillCalculationResult,
} from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { MIN_BILLS_COUNT } from "../../constants/billsConfig";
import {
  BillCreationMethodPicker,
  BillEntryCard,
  BillMethodDialog,
} from "./components";

interface BillsListStepProps {
  members: Member[];
  bills: BillEntry[];
  summary: MultiBillCalculationResult;
  pendingDraft?: BillEntry | null;
  isEditingDraft?: boolean;
  onResumeDraft?: () => void;
  onDiscardDraft?: () => void;
  alertMessage: string | null;
  onDismissAlert: () => void;
  onStartManualBill: () => void;
  onStartScanReceipt: () => void;
  scanDisabled?: boolean;
  scanDisabledDesc?: string;
  onEditBill: (billId: string) => void;
  onDeleteBill: (billId: string) => void;
  onBack: () => void;
  onNext: () => void;
  onShowToast: (message: string) => void;
}

/**
 * Multi-bill management step showing created bills, combined total, and creation method
 * options: "Scan Struk" and "Isi Manual".
 */
export const BillsListStep: React.FC<BillsListStepProps> = React.memo(
  ({
    members,
    bills,
    summary,
    pendingDraft = null,
    isEditingDraft = false,
    onResumeDraft,
    onDiscardDraft,
    alertMessage,
    onDismissAlert,
    onStartManualBill,
    onStartScanReceipt,
    scanDisabled = false,
    scanDisabledDesc,
    onEditBill,
    onDeleteBill,
    onBack,
    onNext,
    onShowToast,
  }) => {
    const { t } = useLanguage();
    const [methodDialogOpen, setMethodDialogOpen] = useState(false);

    const openMethodDialog = useCallback(() => setMethodDialogOpen(true), []);
    const closeMethodDialog = useCallback(() => setMethodDialogOpen(false), []);

    const hasPendingDraft = Boolean(
      pendingDraft && onResumeDraft && onDiscardDraft,
    );

    const handleContinue = useCallback(() => {
      if (bills.length < MIN_BILLS_COUNT) {
        onShowToast(t.billsList.errorNoBills);
        return;
      }
      onNext();
    }, [bills.length, onNext, onShowToast, t]);

    return (
      <div className="flex-1 flex flex-col">
        <main className="flex-1 px-4 pt-2 pb-32 space-y-3">
          <InlineBackButton label={t.steps.members} onClick={onBack} />

          {alertMessage && (
            <div
              role="alert"
              className="anim-fade-up rounded-2xl px-3.5 py-2.5 bg-green-50 border border-green-200 flex items-start gap-2.5"
            >
              <CheckCircle2
                className="size-4 text-green-600 shrink-0 mt-0.5"
                strokeWidth={2}
              />
              <p className="text-xs font-semibold text-green-800 flex-1 leading-relaxed">
                {alertMessage}
              </p>
              <button
                type="button"
                onClick={onDismissAlert}
                aria-label={t.common.close}
                className="text-green-700 hover:text-green-900 p-0.5 rounded cursor-pointer shrink-0"
              >
                <X className="size-3.5" strokeWidth={2} />
              </button>
            </div>
          )}

          {/* Group & Combined Total Strip */}
          <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Users
                className="size-4 text-orange-600 shrink-0"
                strokeWidth={1.75}
              />
              <span className="text-xs font-medium text-zinc-700 truncate">
                {members.length}{" "}
                {members.length === 1 ? t.common.person : t.common.people}
              </span>
              <span className="text-zinc-300" aria-hidden="true">
                -
              </span>
              <span className="text-xs font-semibold text-zinc-800 tabular-nums">
                {t.billsList.billCountLabel(bills.length)}
              </span>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 block leading-none">
                {t.billsList.totalBillsLabel}
              </span>
              <span className="text-xs font-bold text-zinc-900 tabular-nums">
                {formatRupiah(summary.grandTotal)}
              </span>
            </div>
          </div>

          {hasPendingDraft && pendingDraft && onResumeDraft && onDiscardDraft && (
            <section
              aria-label={
                isEditingDraft
                  ? t.billsList.pendingDraftEditBadge
                  : t.billsList.pendingDraftBadge
              }
              className="anim-fade-up bg-white rounded-2xl p-3.5 border border-orange-300/90 space-y-2.5"
            >
              <div className="flex items-start gap-3">
                {pendingDraft.receiptImage ? (
                  <img
                    src={pendingDraft.receiptImage}
                    alt={t.scanReceipt.receiptRefTitle}
                    className="size-10 rounded-lg object-cover border border-zinc-200 shrink-0 bg-zinc-950"
                  />
                ) : (
                  <div className="size-10 rounded-lg bg-[#FFF3EB] text-orange-700 flex items-center justify-center shrink-0">
                    <Receipt className="size-4" strokeWidth={2} aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 text-[10px] font-bold uppercase tracking-wide">
                    {isEditingDraft
                      ? t.billsList.pendingDraftEditBadge
                      : t.billsList.pendingDraftBadge}
                  </span>
                  <p className="text-sm font-semibold text-zinc-900 truncate mt-1">
                    {pendingDraft.billName.trim() ||
                      t.billsList.pendingDraftUntitled}
                  </p>
                  <p className="text-xs text-zinc-600 flex items-center gap-1.5 flex-wrap tabular-nums">
                    <span>
                      {pendingDraft.items.length}{" "}
                      {pendingDraft.items.length === 1
                        ? t.common.item
                        : t.common.items}
                    </span>
                    {pendingDraft.referenceTotal > 0 && (
                      <>
                        <span className="text-zinc-300" aria-hidden="true">
                          -
                        </span>
                        <span className="font-semibold text-zinc-800">
                          {formatRupiah(pendingDraft.referenceTotal)}
                        </span>
                      </>
                    )}
                    {pendingDraft.receiptImage && (
                      <>
                        <span className="text-zinc-300" aria-hidden="true">
                          -
                        </span>
                        <span className="text-orange-700 font-medium">
                          {t.billsList.pendingDraftReceiptTag}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onResumeDraft}
                  className="anim-press flex-1 min-h-[44px] px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <span>{t.billsList.btnResumeDraft}</span>
                  <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onDiscardDraft}
                  className="anim-press min-h-[44px] px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 text-xs font-semibold"
                >
                  {t.billsList.btnDiscardDraft}
                </button>
              </div>
            </section>
          )}

          {bills.length === 0 ? (
            !hasPendingDraft && (
              <section className="space-y-3 pt-1">
                <EmptyStateCard
                  icon={<Receipt className="size-4" strokeWidth={1.75} />}
                  title={t.billsList.emptyTitle}
                  description={t.billsList.emptyDesc}
                />

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-zinc-700 px-1">
                    {t.billsList.chooseMethodTitle}
                  </p>
                  <BillCreationMethodPicker
                    scanDisabled={scanDisabled}
                    scanDisabledDesc={scanDisabledDesc}
                    onSelectManual={onStartManualBill}
                    onSelectScan={onStartScanReceipt}
                  />
                </div>
              </section>
            )
          ) : (
            <section className="space-y-2.5">
              {summary.billResults.map(({ bill, calculation }, index) => (
                <BillEntryCard
                  key={bill.id}
                  index={index}
                  bill={bill}
                  calculation={calculation}
                  onEdit={onEditBill}
                  onDelete={onDeleteBill}
                />
              ))}

              {!hasPendingDraft && (
                <DashedAddButton
                  label={t.billsList.addBillButton}
                  onClick={openMethodDialog}
                />
              )}
            </section>
          )}
        </main>

        <FloatingActionDock
          onBack={onBack}
          backLabel={t.common.back}
          primaryLabel={t.billsList.ctaContinuePayment}
          primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
          onPrimaryClick={handleContinue}
        />

        {!hasPendingDraft && methodDialogOpen && (
          <BillMethodDialog
            open={methodDialogOpen}
            scanDisabled={scanDisabled}
            scanDisabledDesc={scanDisabledDesc}
            onClose={closeMethodDialog}
            onSelectManual={onStartManualBill}
            onSelectScan={onStartScanReceipt}
          />
        )}
      </div>
    );
  },
);

BillsListStep.displayName = "BillsListStep";
