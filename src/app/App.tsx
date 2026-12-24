"use client";

import React, { lazy, Suspense, useCallback, useMemo, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import { ThemeProvider } from "@mui/material/styles";
import { HomeScreen } from "../features/home";
import {
  MainNavProvider,
  MobileShell,
  PwaInstallBanner,
  WizardLayoutTemplate,
} from "@/shared/components";
import { TOAST_DURATION_MS } from "../shared/constants/storage";
import { usePwaInstall } from "../shared/hooks/usePwaInstall";
import { useSplitSession } from "../shared/hooks/useSplitSession";
import { Language } from "../shared/types/bill.types";
import { LanguageProvider, useLanguage } from "./providers/LanguageProvider";
import { splitzMuiTheme } from "./theme";
import { getWizardHeaderMeta } from "./utils/wizardHeaderMeta";

const MemberSelectStep = lazy(() =>
  import("../features/member-select").then((m) => ({
    default: m.MemberSelectStep,
  })),
);

const BillsListStep = lazy(() =>
  import("../features/bills-list").then((m) => ({
    default: m.BillsListStep,
  })),
);

const ScanReceiptStep = lazy(() =>
  import("../features/scan-receipt").then((m) => ({
    default: m.ScanReceiptStep,
  })),
);

const SplitCalculatorStep = lazy(() =>
  import("../features/split-calculator").then((m) => ({
    default: m.SplitCalculatorStep,
  })),
);

const PaymentSetupStep = lazy(() =>
  import("../features/payment-setup").then((m) => ({
    default: m.PaymentSetupStep,
  })),
);

const BillSummaryStep = lazy(() =>
  import("../features/bill-summary").then((m) => ({
    default: m.BillSummaryStep,
  })),
);

const StepFallback: React.FC = () => (
  <div className="flex-1 bg-[#FAF8F6]" aria-busy="true" />
);

const SplitzWorkflow: React.FC<{ withShell?: boolean }> = ({
  withShell = true,
}) => {
  const { t } = useLanguage();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const closeToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const { showInstallBanner, triggerInstall, dismissInstallBanner } =
    usePwaInstall({
      onInstalled: () => showToast(t.pwa.installedToast),
      onFallbackInstall: (isIos) =>
        showToast(isIos ? t.pwa.iosInstallDesc : t.pwa.manualInstallDesc),
    });

  const {
    session,
    activeDraft,
    multiBillSummary,
    draftCalculation,
    navDirection,
    maxReachableStep,
    hasPendingDraft,
    hasSavedSessionData,
    billAlert,
    scannedReceiptImage,
    isAnalyzingReceipt,
    scanError,
    isScanLimitReached,
    handleHeaderStepSelect,
    handleAddMember,
    handleRenameMember,
    handleRemoveMember,
    handleStartManualBill,
    handleStartScanReceipt,
    handleConfirmScannedPhoto,
    handleEditBill,
    handleDeleteBill,
    handleUpdateDraft,
    handleDraftModeChange,
    handleDraftAddItem,
    handleDraftUpdateItem,
    handleDraftRemoveItem,
    handleDraftUpdateComponents,
    handleConfirmDraftBill,
    handleLeaveBillEditor,
    handleResumeDraftBill,
    handleDiscardDraftBill,
    handleUpdatePaymentMethods,
    handleConfirmPaymentAndSummary,
    handleResetAll,
    handleResumeSession,
    goToHome,
    goToMembers,
    goToBills,
    goToPayment,
    dismissBillAlert,
    dismissScanError,
  } = useSplitSession(t, showToast);

  const wizardHeaderMeta = useMemo(
    () =>
      getWizardHeaderMeta({
        screen: session.screen,
        billCount: session.bills.length,
        editingBillId: session.editingBillId,
        multiBillGrandTotal: multiBillSummary.grandTotal,
        draftGrandTotal: draftCalculation.grandTotal,
        t,
      }),
    [
      session.screen,
      session.bills.length,
      session.editingBillId,
      multiBillSummary.grandTotal,
      draftCalculation.grandTotal,
      t,
    ],
  );

  const mainNavValue = useMemo(
    () => ({
      currentScreen: session.screen,
      maxReachableStep,
      onGoHome: goToHome,
      onSelectStep: handleHeaderStepSelect,
    }),
    [session.screen, maxReachableStep, goToHome, handleHeaderStepSelect],
  );

  const content = (
    <MainNavProvider value={mainNavValue}>
      {session.screen === "home" ? (
        <HomeScreen
          hasActiveSession={hasSavedSessionData}
          memberCount={session.members.length}
          billCount={session.bills.length}
          combinedTotal={multiBillSummary.grandTotal}
          installBanner={
            showInstallBanner ? (
              <PwaInstallBanner
                onInstall={triggerInstall}
                onDismiss={dismissInstallBanner}
              />
            ) : undefined
          }
          onStartNewOrContinue={goToMembers}
          onResumeSession={handleResumeSession}
          onResetSession={handleResetAll}
        />
      ) : session.screen === "summary" ? (
        <Suspense fallback={<StepFallback />}>
          <BillSummaryStep
            session={session}
            summary={multiBillSummary}
            onEditPayment={goToPayment}
            onResetSession={handleResetAll}
            onShowToast={showToast}
          />
        </Suspense>
      ) : (
        <WizardLayoutTemplate
          screen={session.screen}
          direction={navDirection}
          currentStep={wizardHeaderMeta.step}
          title={wizardHeaderMeta.title}
          subtitle={wizardHeaderMeta.subtitle}
          maxReachableStep={maxReachableStep}
          compactTotal={wizardHeaderMeta.compactTotal}
          onSelectStep={handleHeaderStepSelect}
        >
          <Suspense fallback={<StepFallback />}>
            {session.screen === "members" && (
              <MemberSelectStep
                members={session.members}
                onAddMember={handleAddMember}
                onRenameMember={handleRenameMember}
                onRemoveMember={handleRemoveMember}
                onBack={goToHome}
                onNext={goToBills}
              />
            )}

            {session.screen === "bills" && (
              <BillsListStep
                members={session.members}
                bills={session.bills}
                summary={multiBillSummary}
                pendingDraft={hasPendingDraft ? session.activeDraft : null}
                isEditingDraft={Boolean(session.editingBillId)}
                onResumeDraft={handleResumeDraftBill}
                onDiscardDraft={handleDiscardDraftBill}
                alertMessage={billAlert}
                onDismissAlert={dismissBillAlert}
                onStartManualBill={handleStartManualBill}
                onStartScanReceipt={handleStartScanReceipt}
                scanDisabled={isScanLimitReached}
                scanDisabledDesc={t.billsList.scanLimitDesc}
                onEditBill={handleEditBill}
                onDeleteBill={handleDeleteBill}
                onBack={goToMembers}
                onNext={goToPayment}
                onShowToast={showToast}
              />
            )}

            {session.screen === "scan-receipt" && (
              <ScanReceiptStep
                initialImage={scannedReceiptImage}
                isAnalyzing={isAnalyzingReceipt}
                errorMessage={scanError}
                onDismissError={dismissScanError}
                onBack={goToBills}
                onConfirmPhoto={handleConfirmScannedPhoto}
                onShowToast={showToast}
              />
            )}

            {session.screen === "bill-editor" && (
              <SplitCalculatorStep
                members={session.members}
                draft={activeDraft}
                isEditing={Boolean(session.editingBillId)}
                receiptImage={activeDraft.receiptImage ?? scannedReceiptImage}
                calculation={draftCalculation}
                onUpdateDraft={handleUpdateDraft}
                onModeChange={handleDraftModeChange}
                onAddItem={handleDraftAddItem}
                onUpdateItem={handleDraftUpdateItem}
                onRemoveItem={handleDraftRemoveItem}
                onUpdateComponents={handleDraftUpdateComponents}
                onBack={handleLeaveBillEditor}
                onConfirmBill={handleConfirmDraftBill}
                onShowToast={showToast}
              />
            )}

            {session.screen === "payment" && (
              <PaymentSetupStep
                memberCount={session.members.length}
                bills={session.bills}
                paymentMethods={session.paymentMethods}
                onUpdatePaymentMethods={handleUpdatePaymentMethods}
                onBack={goToBills}
                onNext={handleConfirmPaymentAndSummary}
                onShowToast={showToast}
              />
            )}
          </Suspense>
        </WizardLayoutTemplate>
      )}

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={TOAST_DURATION_MS}
        onClose={closeToast}
        message={toastMessage ?? ""}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />
    </MainNavProvider>
  );

  return withShell ? <MobileShell>{content}</MobileShell> : content;
};

export interface AppProps {
  initialLanguage?: Language;
  withShell?: boolean;
}

export const App: React.FC<AppProps> = ({
  initialLanguage = "id",
  withShell = true,
}) => {
  return (
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider initialLanguage={initialLanguage}>
        <SplitzWorkflow withShell={withShell} />
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
