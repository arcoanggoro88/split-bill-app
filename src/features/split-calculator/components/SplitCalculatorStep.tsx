"use client";

import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Maximize2,
  Receipt,
} from "lucide-react";
import { useLanguage } from "../../../app/providers/LanguageProvider";
import { CollapseTransition } from "../../../shared/components/CollapseTransition";
import { FloatingActionDock } from "../../../shared/components/FloatingActionDock";
import { NominalInput } from "../../../shared/components/NominalInput";
import { ReceiptFullscreenModal } from "../../../shared/components/ReceiptFullscreenModal";
import {
  BillEntry,
  BillItem,
  Member,
  ReceiptComponents,
  SplitCalculationResult,
  SplitMode,
} from "../../../shared/types/bill.types";
import { formatRupiah } from "../../../shared/utils/formatCurrency";
import { EqualSplitView } from "./EqualSplitView";
import { ItemizedForm } from "./ItemizedForm";

export type ItemizedSlide = "items" | "extras";

interface SplitCalculatorStepProps {
  members: Member[];
  draft: BillEntry;
  isEditing: boolean;
  receiptImage?: string | null;
  calculation: SplitCalculationResult;
  onUpdateDraft: (patch: Partial<BillEntry>) => void;
  onModeChange: (mode: SplitMode) => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
  onUpdateComponents: (
    updater: (prev: ReceiptComponents) => ReceiptComponents,
  ) => void;
  onBack: () => void;
  onConfirmBill: () => void;
  onShowToast: (message: string) => void;
}

export const SplitCalculatorStep: React.FC<SplitCalculatorStepProps> = ({
  members,
  draft,
  isEditing,
  receiptImage,
  calculation,
  onUpdateDraft,
  onModeChange,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  onUpdateComponents,
  onBack,
  onConfirmBill,
  onShowToast,
}) => {
  const { t } = useLanguage();
  const [detailsTouched, setDetailsTouched] = useState(false);
  const [showEqualValidation, setShowEqualValidation] = useState(false);
  const [showItemValidation, setShowItemValidation] = useState(false);
  const [itemizedSlide, setItemizedSlide] = useState<ItemizedSlide>("items");
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [receiptPreviewOpen, setReceiptPreviewOpen] = useState(false);
  const [receiptFullscreenOpen, setReceiptFullscreenOpen] = useState(false);

  const validMemberIds = new Set(members.map((m) => m.id));
  const assignedEqualMemberIds =
    draft.assignedMemberIds !== undefined
      ? draft.assignedMemberIds.filter((id) => validMemberIds.has(id))
      : members.map((m) => m.id);

  const handleToggleEqualMember = (memberId: string) => {
    const exists = assignedEqualMemberIds.includes(memberId);
    const next = exists
      ? assignedEqualMemberIds.filter((id) => id !== memberId)
      : [...assignedEqualMemberIds, memberId];
    onUpdateDraft({ assignedMemberIds: next });
  };

  const handleToggleAllEqualMembers = () => {
    const allIds = members.map((m) => m.id);
    const allSelected =
      allIds.length > 0 &&
      allIds.every((id) => assignedEqualMemberIds.includes(id));
    onUpdateDraft({ assignedMemberIds: allSelected ? [] : allIds });
  };

  const isNameValid = draft.billName.trim().length > 0;
  const isTotalValid = draft.referenceTotal > 0;
  const showNameError = detailsTouched && !isNameValid;
  const showTotalError = detailsTouched && !isTotalValid;

  const handleSelectItemizedSlide = (nextSlide: ItemizedSlide) => {
    if (nextSlide === itemizedSlide) return;
    setSlideDirection(nextSlide === "extras" ? 1 : -1);
    setItemizedSlide(nextSlide);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const validateBillDetails = (): boolean => {
    setDetailsTouched(true);
    if (!isNameValid) {
      onShowToast(t.billSetup.errorBillNameRequired);
      return false;
    }
    if (!isTotalValid) {
      onShowToast(t.billSetup.errorTotalRequired);
      return false;
    }
    return true;
  };

  const validateItems = (): boolean => {
    setShowItemValidation(true);

    if (draft.items.length === 0) {
      onShowToast(t.splitCalculator.validationNoItems);
      return false;
    }

    const validMemberIds = new Set(members.map((m) => m.id));

    for (let i = 0; i < draft.items.length; i += 1) {
      const item = draft.items[i];
      if (!item.name.trim()) {
        onShowToast(t.splitCalculator.validationItemMissingName(i + 1));
        return false;
      }
      if (item.price <= 0) {
        onShowToast(
          t.splitCalculator.validationItemMissingPrice(item.name.trim()),
        );
        return false;
      }
      const assigned = item.assignedMemberIds.filter((id) =>
        validMemberIds.has(id),
      );
      if (assigned.length === 0) {
        onShowToast(
          t.splitCalculator.validationItemMissingMembers(item.name.trim()),
        );
        return false;
      }
    }

    return true;
  };

  const handleDockPrimaryClick = () => {
    if (draft.splitMode === "equal") {
      if (!validateBillDetails()) return;
      if (assignedEqualMemberIds.length === 0) {
        setShowEqualValidation(true);
        onShowToast(t.splitCalculator.validationEqualNoMembers);
        return;
      }
      setShowEqualValidation(false);
      onConfirmBill();
      return;
    }

    if (itemizedSlide === "items") {
      if (!validateBillDetails()) return;
      if (!validateItems()) return;
      handleSelectItemizedSlide("extras");
      return;
    }

    if (!validateBillDetails() || !validateItems()) {
      handleSelectItemizedSlide("items");
      return;
    }

    onConfirmBill();
  };

  const handleDockBack = () => {
    if (draft.splitMode === "itemized" && itemizedSlide === "extras") {
      handleSelectItemizedSlide("items");
      return;
    }
    onBack();
  };

  const equalSelectedCount = assignedEqualMemberIds.length;
  const equalBadgeLabel =
    equalSelectedCount === 0
      ? t.splitCalculator.equalModeBadgeNone
      : equalSelectedCount === members.length
        ? t.splitCalculator.equalModeBadgeAll(equalSelectedCount)
        : t.splitCalculator.equalModeBadgeSubset(
            equalSelectedCount,
            members.length
          );
  const isEqualStripValid =
    draft.splitMode === "equal" ? equalSelectedCount > 0 : calculation.isReconciled;
  const diffAbs = Math.abs(calculation.reconciliationDiff);
  const diffLabel = calculation.isReconciled
    ? t.splitCalculator.matchesReceipt
    : calculation.reconciliationDiff > 0
      ? t.splitCalculator.differenceOver(formatRupiah(diffAbs))
      : t.splitCalculator.differenceUnder(formatRupiah(diffAbs));

  const showDetailsCard =
    draft.splitMode === "equal" || itemizedSlide === "items";

  const dockPrimaryLabel =
    draft.splitMode === "itemized" && itemizedSlide === "items"
      ? t.splitCalculator.ctaNextExtras
      : isEditing
        ? t.billEditor.ctaSaveBill
        : t.billEditor.ctaConfirmBill;

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
        {/* Sticky Floating Reconciliation / Status Strip Card (visible once bill total > 0) */}
        <div
          className="anim-sticky-reveal sticky top-3 z-30"
          data-open={draft.referenceTotal > 0 ? "true" : "false"}
          aria-hidden={draft.referenceTotal <= 0}
        >
          <div className="anim-sticky-reveal-inner">
            <div className="p-0.5">
              <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-zinc-200/90 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {isEqualStripValid ? (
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
                      isEqualStripValid ? "text-green-700" : "text-amber-700"
                    }`}
                  >
                    {draft.splitMode === "equal" ? equalBadgeLabel : diffLabel}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 block leading-none">
                    {t.splitCalculator.referenceTotalLabel}
                  </span>
                  <span className="text-xs font-bold text-zinc-700 tabular-nums">
                    {formatRupiah(draft.referenceTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Optional Collapsible Reference Receipt Photo */}
        {receiptImage && (
          <section className="bg-white rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <button
              type="button"
              onClick={() => setReceiptPreviewOpen((prev) => !prev)}
              aria-expanded={receiptPreviewOpen}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-zinc-50/60 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={receiptImage}
                  alt={t.scanReceipt.receiptRefTitle}
                  className="size-9 rounded-lg object-cover border border-zinc-200 shrink-0 bg-zinc-950"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 truncate">
                    {t.scanReceipt.receiptRefTitle}
                  </p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {t.scanReceipt.receiptRefHint}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`size-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                  receiptPreviewOpen ? "rotate-180" : ""
                }`}
                strokeWidth={2}
              />
            </button>

            <CollapseTransition open={receiptPreviewOpen}>
              <div className="px-3.5 pb-3.5 pt-1 border-t border-zinc-100">
                <div className="relative rounded-xl overflow-hidden bg-zinc-950">
                  <img
                    src={receiptImage}
                    alt={t.scanReceipt.receiptRefTitle}
                    className="w-full max-h-[360px] object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setReceiptFullscreenOpen(true)}
                    aria-label={t.scanReceipt.btnFullscreen}
                    className="anim-press absolute top-2.5 right-2.5 size-9 rounded-xl bg-zinc-900/80 hover:bg-zinc-900 text-white border border-white/15 flex items-center justify-center cursor-pointer"
                  >
                    <Maximize2 className="size-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </CollapseTransition>

            <ReceiptFullscreenModal
              open={receiptFullscreenOpen}
              imageSrc={receiptImage}
              title={t.scanReceipt.receiptRefTitle}
              subtitle={
                draft.referenceTotal > 0
                  ? `${t.splitCalculator.referenceTotalLabel}: ${formatRupiah(draft.referenceTotal)}`
                  : undefined
              }
              onClose={() => setReceiptFullscreenOpen(false)}
            />
          </section>
        )}

        {/* Bill Details Card (visible on Equal Split or Slide 1 of Custom Split) */}
        {showDetailsCard && (
          <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Receipt className="size-4" strokeWidth={1.75} />
              </div>
              <h2 className="text-base font-semibold text-zinc-900">
                {t.billSetup.billDetailsTitle}
              </h2>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="bill-name-input"
                  className="text-xs font-semibold text-zinc-700"
                >
                  {t.billSetup.billNameLabel}
                </label>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-600">
                  {t.common.required}
                </span>
              </div>
              <TextField
                id="bill-name-input"
                fullWidth
                size="small"
                value={draft.billName}
                onChange={(e) => onUpdateDraft({ billName: e.target.value })}
                placeholder={t.billSetup.billNamePlaceholder}
                error={showNameError}
                helperText={
                  showNameError ? t.billSetup.errorBillNameRequired : undefined
                }
                slotProps={{
                  htmlInput: {
                    maxLength: 80,
                    "aria-label": t.billSetup.billNameLabel,
                  },
                }}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="reference-total-input"
                  className="text-xs font-semibold text-zinc-700"
                >
                  {t.billSetup.referenceTotalLabel}
                </label>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-600">
                  {t.common.required}
                </span>
              </div>
              <NominalInput
                id="reference-total-input"
                value={draft.referenceTotal}
                onChange={(referenceTotal) => onUpdateDraft({ referenceTotal })}
                placeholder={t.billSetup.referenceTotalPlaceholder}
                ariaLabel={t.billSetup.referenceTotalLabel}
                hasError={showTotalError}
                compact
              />
              {showTotalError && (
                <p
                  role="alert"
                  className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
                >
                  <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                  <span>{t.billSetup.errorTotalRequired}</span>
                </p>
              )}
            </div>
          </section>
        )}

        {/* Split Mode Segmented Control */}
        <div
          role="tablist"
          aria-label={t.splitCalculator.title}
          className="relative bg-zinc-200/70 p-1 rounded-2xl grid grid-cols-2 gap-1"
        >
          <span
            aria-hidden="true"
            data-position={draft.splitMode === "equal" ? "start" : "end"}
            className="anim-segment-thumb"
          />
          {(["equal", "itemized"] as SplitMode[]).map((mode) => {
            const active = draft.splitMode === mode;
            const label =
              mode === "equal"
                ? t.splitCalculator.modeEqual
                : t.splitCalculator.modeItemized;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onModeChange(mode);
                  setShowEqualValidation(false);
                  setShowItemValidation(false);
                  setItemizedSlide("items");
                  setSlideDirection(1);
                }}
                className={`relative z-10 min-h-[40px] rounded-xl text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                  active ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Mode Content */}
        <div key={draft.splitMode} className="anim-fade-up">
          {draft.splitMode === "equal" ? (
            <EqualSplitView
              members={members}
              assignedMemberIds={assignedEqualMemberIds}
              calculation={calculation}
              showValidation={showEqualValidation}
              onToggleMember={handleToggleEqualMember}
              onToggleAllMembers={handleToggleAllEqualMembers}
            />
          ) : (
            <ItemizedForm
              members={members}
              items={draft.items}
              components={draft.components}
              calculation={calculation}
              showValidation={showItemValidation}
              activeSlide={itemizedSlide}
              slideDirection={slideDirection}
              onAddItem={onAddItem}
              onUpdateItem={onUpdateItem}
              onRemoveItem={onRemoveItem}
              onUpdateComponents={onUpdateComponents}
            />
          )}
        </div>
      </main>

      <FloatingActionDock
        onBack={handleDockBack}
        backLabel={t.common.back}
        primaryLabel={dockPrimaryLabel}
        primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
        onPrimaryClick={handleDockPrimaryClick}
      />
    </div>
  );
};
