import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import Snackbar from '@mui/material/Snackbar';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { BillSetupStep } from '../features/bill-setup';
import { MemberSelectStep } from '../features/member-select';
import { calculateSplit, SplitCalculatorStep } from '../features/split-calculator';
import { BillSummaryStep } from '../features/bill-summary';
import { MobileShell } from '../shared/components/MobileShell';
import { PageTransition } from '../shared/components/PageTransition';
import { isPaymentDestinationValid } from '../shared/components/PaymentMethodIcon';
import { WizardHeader } from '../shared/components/WizardHeader';
import { TWENTY_FOUR_HOURS_MS, useLocalStorageTTL } from '../shared/hooks/useLocalStorageTTL';
import {
  BillItem,
  BillState,
  createInitialBillState,
  ReceiptComponents,
  SplitMode,
  WizardStep,
} from '../shared/types/bill.types';
import { formatRupiah } from '../shared/utils/formatCurrency';
import { LanguageProvider, useLanguage } from './providers/LanguageProvider';
import { splitzMuiTheme } from './theme';

const BILL_STORAGE_KEY = 'splitz_active_bill_v1';

function createEmptyItem(): BillItem {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    price: 0,
    discount: 0,
    assignedMemberIds: [],
  };
}

const SplitzWorkflow: React.FC = () => {
  const { t } = useLanguage();
  const {
    value: bill,
    setValue: setBill,
    reset: resetBillStorage,
  } = useLocalStorageTTL<BillState>(
    BILL_STORAGE_KEY,
    createInitialBillState,
    TWENTY_FOUR_HOURS_MS
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [bill.step]);

  const calculation = useMemo(
    () =>
      calculateSplit({
        mode: bill.splitMode,
        referenceTotal: bill.referenceTotal,
        members: bill.members,
        items: bill.items,
        components: bill.components,
      }),
    [bill.splitMode, bill.referenceTotal, bill.members, bill.items, bill.components]
  );

  const maxReachableStep = useMemo<number>(() => {
    const step1Valid =
      bill.billName.trim().length > 0 &&
      bill.referenceTotal > 0 &&
      isPaymentDestinationValid(bill.paymentMethods);
    if (!step1Valid) return 1;
    const step2Valid = bill.members.length >= 2;
    if (!step2Valid) return 2;
    return 3;
  }, [bill.billName, bill.referenceTotal, bill.paymentMethods, bill.members.length]);

  const handleUpdateBill = useCallback(
    (patch: Partial<BillState>) => {
      setBill((prev) => ({ ...prev, ...patch }));
    },
    [setBill]
  );

  const handleGoToStep = useCallback(
    (step: WizardStep) => {
      setNavDirection(step >= bill.step ? 1 : -1);
      setBill((prev) => ({ ...prev, step }));
    },
    [bill.step, setBill]
  );

  const handleAddMember = useCallback(
    (name: string) => {
      const id = `member-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setBill((prev) => ({
        ...prev,
        members: [...prev.members, { id, name }],
      }));
    },
    [setBill]
  );

  const handleRenameMember = useCallback(
    (id: string, name: string) => {
      setBill((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === id ? { ...m, name } : m)),
      }));
    },
    [setBill]
  );

  const handleRemoveMember = useCallback(
    (id: string) => {
      setBill((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== id),
        items: prev.items.map((item) => ({
          ...item,
          assignedMemberIds: item.assignedMemberIds.filter((memberId) => memberId !== id),
        })),
      }));
    },
    [setBill]
  );

  const handleModeChange = useCallback(
    (mode: SplitMode) => {
      setBill((prev) => ({
        ...prev,
        splitMode: mode,
        items:
          mode === 'itemized' && prev.items.length === 0 ? [createEmptyItem()] : prev.items,
      }));
    },
    [setBill]
  );

  const handleAddItem = useCallback(() => {
    setBill((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyItem()],
    }));
  }, [setBill]);

  const handleUpdateItem = useCallback(
    (id: string, patch: Partial<BillItem>) => {
      setBill((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    [setBill]
  );

  const handleRemoveItem = useCallback(
    (id: string) => {
      setBill((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      }));
    },
    [setBill]
  );

  const handleUpdateComponents = useCallback(
    (updater: (prev: ReceiptComponents) => ReceiptComponents) => {
      setBill((prev) => ({
        ...prev,
        components: updater(prev.components),
      }));
    },
    [setBill]
  );

  const handleConfirmBill = useCallback(() => {
    setNavDirection(1);
    setBill((prev) => ({
      ...prev,
      step: 4,
      confirmedAt: Date.now(),
    }));
  }, [setBill]);

  const handleResetBill = useCallback(() => {
    setNavDirection(-1);
    resetBillStorage();
  }, [resetBillStorage]);

  const wizardHeaderMeta = useMemo(() => {
    if (bill.step === 1) {
      return {
        step: 1 as const,
        title: t.billSetup.title,
        subtitle: t.billSetup.subtitle,
        compactTotal: undefined,
      };
    }
    if (bill.step === 2) {
      return {
        step: 2 as const,
        title: t.memberSelect.title,
        subtitle: t.memberSelect.subtitle,
        compactTotal: undefined,
      };
    }
    return {
      step: 3 as const,
      title: t.splitCalculator.title,
      subtitle: t.splitCalculator.subtitle,
      compactTotal: formatRupiah(calculation.grandTotal),
    };
  }, [bill.step, calculation.grandTotal, t]);

  return (
    <MobileShell>
      {bill.step === 4 ? (
        <BillSummaryStep
          bill={bill}
          calculation={calculation}
          onEditBill={() => handleGoToStep(3)}
          onResetBill={handleResetBill}
          onShowToast={showToast}
        />
      ) : (
        <div className="flex-1 flex flex-col">
          <WizardHeader
            currentStep={wizardHeaderMeta.step}
            title={wizardHeaderMeta.title}
            subtitle={wizardHeaderMeta.subtitle}
            onSelectStep={handleGoToStep}
            maxReachableStep={maxReachableStep}
            compactTotal={wizardHeaderMeta.compactTotal}
          />

          <div className="flex-1 flex flex-col relative overflow-x-clip bg-[#FAF8F6]">
            <AnimatePresence mode="popLayout" initial={false} custom={navDirection}>
              <PageTransition key={bill.step} stepKey={bill.step}>
                {bill.step === 1 && (
                  <BillSetupStep
                    bill={bill}
                    onUpdate={handleUpdateBill}
                    onNext={() => handleGoToStep(2)}
                  />
                )}

                {bill.step === 2 && (
                  <MemberSelectStep
                    bill={bill}
                    onAddMember={handleAddMember}
                    onRenameMember={handleRenameMember}
                    onRemoveMember={handleRemoveMember}
                    onBack={() => handleGoToStep(1)}
                    onNext={() => handleGoToStep(3)}
                  />
                )}

                {bill.step === 3 && (
                  <SplitCalculatorStep
                    bill={bill}
                    calculation={calculation}
                    onModeChange={handleModeChange}
                    onAddItem={handleAddItem}
                    onUpdateItem={handleUpdateItem}
                    onRemoveItem={handleRemoveItem}
                    onUpdateComponents={handleUpdateComponents}
                    onBack={() => handleGoToStep(2)}
                    onConfirm={handleConfirmBill}
                    onShowToast={showToast}
                  />
                )}
              </PageTransition>
            </AnimatePresence>
          </div>
        </div>
      )}

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3200}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </MobileShell>
  );
};

export const App: React.FC = () => {
  return (
    <StyledEngineProvider enableCssLayer>
      <ThemeProvider theme={splitzMuiTheme}>
        <MotionConfig reducedMotion="user">
          <LanguageProvider>
            <SplitzWorkflow />
          </LanguageProvider>
        </MotionConfig>
      </ThemeProvider>
    </StyledEngineProvider>
  );
};

export default App;
