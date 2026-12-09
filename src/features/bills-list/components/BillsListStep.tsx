"use client";

import React, { useState } from "react";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import {
  ArrowRight,
  CheckCircle2,
  Pencil,
  PenLine,
  Plus,
  Receipt,
  ScanLine,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "../../../app/providers/LanguageProvider";
import { FloatingActionDock } from "../../../shared/components/FloatingActionDock";
import {
  BillEntry,
  Member,
  MultiBillCalculationResult,
} from "../../../shared/types/bill.types";
import { formatRupiah } from "../../../shared/utils/formatCurrency";

interface BillsListStepProps {
  members: Member[];
  bills: BillEntry[];
  summary: MultiBillCalculationResult;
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
 * options: "Scan Struk" (dedicated receipt camera/gallery capture) and "Isi Manual".
 */
export const BillsListStep: React.FC<BillsListStepProps> = ({
  members,
  bills,
  summary,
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

  const handleContinue = () => {
    if (bills.length === 0) {
      onShowToast(t.billsList.errorNoBills);
      return;
    }
    onNext();
  };

  const renderMethodChoices = (inDialog: boolean) => (
    <div className="space-y-2.5">
      {/* Active Manual Entry Option */}
      <button
        type="button"
        onClick={() => {
          if (inDialog) setMethodDialogOpen(false);
          onStartManualBill();
        }}
        className="anim-press w-full text-left bg-white hover:bg-orange-50/40 rounded-2xl p-4 border border-orange-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-start gap-3 cursor-pointer"
      >
        <div className="size-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
          <PenLine className="size-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px] font-semibold text-zinc-900">
              {t.billsList.manualEntryTitle}
            </span>
            <ArrowRight
              className="size-4 text-orange-600 shrink-0"
              strokeWidth={2}
            />
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed mt-1">
            {t.billsList.manualEntryDesc}
          </p>
        </div>
      </button>
      {/* Scan Receipt Option */}
      <button
        type="button"
        disabled={scanDisabled}
        aria-disabled={scanDisabled || undefined}
        onClick={() => {
          if (scanDisabled) return;
          if (inDialog) setMethodDialogOpen(false);
          onStartScanReceipt();
        }}
        className={`w-full text-left rounded-2xl p-4 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-start gap-3 ${
          scanDisabled
            ? "bg-zinc-50 border-zinc-200 opacity-80 cursor-not-allowed"
            : "anim-press bg-white hover:bg-orange-50/40 border-orange-300 cursor-pointer"
        }`}
      >
        <div
          className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
            scanDisabled
              ? "bg-zinc-100 text-zinc-400"
              : "bg-orange-50 text-orange-600"
          }`}
        >
          <ScanLine className="size-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[15px] font-semibold ${
                scanDisabled ? "text-zinc-500" : "text-zinc-900"
              }`}
            >
              {t.billsList.scanReceiptTitle}
            </span>
            {scanDisabled ? (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold uppercase tracking-wide shrink-0">
                {t.billsList.scanLimitBadge}
              </span>
            ) : (
              <ArrowRight
                className="size-4 text-orange-600 shrink-0"
                strokeWidth={2}
              />
            )}
          </div>
          <p
            className={`text-xs leading-relaxed mt-1 ${
              scanDisabled ? "text-amber-800 font-medium" : "text-zinc-500"
            }`}
          >
            {scanDisabled
              ? (scanDisabledDesc ?? t.billsList.scanLimitDesc)
              : t.billsList.scanReceiptDesc}
          </p>
        </div>
      </button>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
        {/* Bill Created / Updated Alert Banner */}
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

        {bills.length === 0 ? (
          <section className="space-y-3 pt-1">
            <div className="bg-white rounded-2xl p-4 border border-dashed border-zinc-300 text-center space-y-1.5">
              <div className="size-9 rounded-full bg-orange-50 text-orange-600 mx-auto flex items-center justify-center">
                <Receipt className="size-4" strokeWidth={1.75} />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900">
                {t.billsList.emptyTitle}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-[280px] mx-auto">
                {t.billsList.emptyDesc}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-zinc-700 px-1">
                {t.billsList.chooseMethodTitle}
              </p>
              {renderMethodChoices(false)}
            </div>
          </section>
        ) : (
          <section className="space-y-2.5">
            {summary.billResults.map(({ bill, calculation }, index) => (
              <article
                key={bill.id}
                className="anim-enter-item bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 text-[10px] font-bold uppercase tracking-wide">
                        {t.billsList.billBadge(index + 1)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-semibold">
                        {bill.splitMode === "equal"
                          ? t.summary.modeEqualLabel
                          : t.summary.modeItemizedLabel}
                      </span>
                    </div>
                    <h2 className="text-[15px] font-semibold text-zinc-900 truncate">
                      {bill.billName.trim()}
                    </h2>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0 -mr-1">
                    <IconButton
                      onClick={() => onEditBill(bill.id)}
                      aria-label={t.billsList.editBillAria(bill.billName)}
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: "12px",
                        color: "#71717A",
                        "&:hover": {
                          color: "#18181B",
                          backgroundColor: "#F4F4F5",
                        },
                      }}
                    >
                      <Pencil className="size-4" strokeWidth={1.75} />
                    </IconButton>
                    <IconButton
                      onClick={() => onDeleteBill(bill.id)}
                      aria-label={t.billsList.deleteBillAria(bill.billName)}
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: "12px",
                        color: "#A1A1AA",
                        "&:hover": {
                          color: "#DC2626",
                          backgroundColor: "#FEF2F2",
                        },
                      }}
                    >
                      <Trash2 className="size-4" strokeWidth={1.75} />
                    </IconButton>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">
                    {bill.splitMode === "itemized"
                      ? `${bill.items.length} ${
                          bill.items.length === 1
                            ? t.common.item
                            : t.common.items
                        }`
                      : t.splitCalculator.modeEqual}
                  </span>
                  <span className="text-sm font-bold text-zinc-900 tabular-nums">
                    {formatRupiah(calculation.grandTotal)}
                  </span>
                </div>
              </article>
            ))}

            <button
              type="button"
              onClick={() => setMethodDialogOpen(true)}
              className="w-full min-h-[44px] py-2.5 rounded-xl border border-dashed border-orange-300 bg-orange-50/40 text-orange-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-50 transition-colors cursor-pointer"
            >
              <Plus className="size-4" strokeWidth={2.25} />
              <span>{t.billsList.addBillButton}</span>
            </button>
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

      {/* Method Picker Dialog (Scan Struk vs Isi Manual) */}
      <Dialog
        open={methodDialogOpen}
        onClose={() => setMethodDialogOpen(false)}
        aria-labelledby="choose-bill-method-title"
      >
        <div className="p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="choose-bill-method-title"
              className="text-base font-semibold text-zinc-900"
            >
              {t.billsList.chooseMethodTitle}
            </h2>
            <IconButton
              onClick={() => setMethodDialogOpen(false)}
              aria-label={t.common.close}
              size="small"
              sx={{ color: "#71717A" }}
            >
              <X className="size-4" strokeWidth={2} />
            </IconButton>
          </div>

          {renderMethodChoices(true)}
        </div>
      </Dialog>
    </div>
  );
};
