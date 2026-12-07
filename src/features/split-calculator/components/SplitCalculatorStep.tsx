import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { FloatingActionDock } from '../../../shared/components/FloatingActionDock';
import {
  BillItem,
  BillState,
  ReceiptComponents,
  SplitCalculationResult,
  SplitMode,
} from '../../../shared/types/bill.types';
import { formatRupiah } from '../../../shared/utils/formatCurrency';
import { EqualSplitView } from './EqualSplitView';
import { ItemizedForm } from './ItemizedForm';

interface SplitCalculatorStepProps {
  bill: BillState;
  calculation: SplitCalculationResult;
  onModeChange: (mode: SplitMode) => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
  onUpdateComponents: (updater: (prev: ReceiptComponents) => ReceiptComponents) => void;
  onBack: () => void;
  onConfirm: () => void;
  onShowToast: (message: string) => void;
}

export const SplitCalculatorStep: React.FC<SplitCalculatorStepProps> = ({
  bill,
  calculation,
  onModeChange,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  onUpdateComponents,
  onBack,
  onConfirm,
  onShowToast,
}) => {
  const { t } = useLanguage();
  const [showValidation, setShowValidation] = useState(false);

  const validateAndConfirm = () => {
    if (bill.splitMode === 'equal') {
      onConfirm();
      return;
    }

    setShowValidation(true);

    if (bill.items.length === 0) {
      onShowToast(t.splitCalculator.validationNoItems);
      return;
    }

    const validMemberIds = new Set(bill.members.map((m) => m.id));

    for (let i = 0; i < bill.items.length; i += 1) {
      const item = bill.items[i];
      if (!item.name.trim()) {
        onShowToast(t.splitCalculator.validationItemMissingName(i + 1));
        return;
      }
      if (item.price <= 0) {
        onShowToast(t.splitCalculator.validationItemMissingPrice(item.name.trim()));
        return;
      }
      const assigned = item.assignedMemberIds.filter((id) => validMemberIds.has(id));
      if (assigned.length === 0) {
        onShowToast(t.splitCalculator.validationItemMissingMembers(item.name.trim()));
        return;
      }
    }

    onConfirm();
  };

  const diffAbs = Math.abs(calculation.reconciliationDiff);
  const diffLabel = calculation.isReconciled
    ? t.splitCalculator.matchesReceipt
    : calculation.reconciliationDiff > 0
      ? t.splitCalculator.differenceOver(formatRupiah(diffAbs))
      : t.splitCalculator.differenceUnder(formatRupiah(diffAbs));

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
        {/* Sticky Floating Reconciliation / Status Strip Card (DESIGN.md Section 5.2) */}
        <div className="sticky top-3 z-30 bg-white rounded-2xl px-3.5 py-2.5 border border-zinc-200/90 shadow-[0_6px_18px_rgba(24,24,27,0.08)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {calculation.isReconciled ? (
              <CheckCircle2 className="size-4 text-green-600 shrink-0" strokeWidth={2} />
            ) : (
              <AlertCircle className="size-4 text-amber-600 shrink-0" strokeWidth={2} />
            )}
            <span
              className={`text-xs font-semibold truncate ${
                calculation.isReconciled ? 'text-green-700' : 'text-amber-700'
              }`}
            >
              {bill.splitMode === 'equal' ? t.splitCalculator.equalModeBadge : diffLabel}
            </span>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 block leading-none">
              {t.splitCalculator.referenceTotalLabel}
            </span>
            <span className="text-xs font-bold text-zinc-700 tabular-nums">
              {formatRupiah(bill.referenceTotal)}
            </span>
          </div>
        </div>

        {/* Split Mode Segmented Control */}
        <div
          role="tablist"
          aria-label={t.splitCalculator.title}
          className="bg-zinc-200/70 p-1 rounded-2xl grid grid-cols-2 gap-1"
        >
          {(['equal', 'itemized'] as SplitMode[]).map((mode) => {
            const active = bill.splitMode === mode;
            const label =
              mode === 'equal' ? t.splitCalculator.modeEqual : t.splitCalculator.modeItemized;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onModeChange(mode);
                  setShowValidation(false);
                }}
                className={`relative min-h-[40px] rounded-xl text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                  active ? 'text-zinc-900' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="split-mode-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_1px_2px_rgba(24,24,27,0.08)]"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Mode Content */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={bill.splitMode}
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          >
            {bill.splitMode === 'equal' ? (
              <EqualSplitView calculation={calculation} />
            ) : (
              <ItemizedForm
                members={bill.members}
                items={bill.items}
                components={bill.components}
                calculation={calculation}
                showValidation={showValidation}
                onAddItem={onAddItem}
                onUpdateItem={onUpdateItem}
                onRemoveItem={onRemoveItem}
                onUpdateComponents={onUpdateComponents}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <FloatingActionDock
        onBack={onBack}
        backLabel={t.common.back}
        primaryLabel={t.splitCalculator.ctaConfirm}
        primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
        onPrimaryClick={validateAndConfirm}
      />
    </div>
  );
};
