import { Translations } from "../i18n/types";
import { WizardStep } from "../../shared/types/bill.types";
import {
  AppScreen,
  SplitCalculationResult,
} from "../../shared/types/bill.types";
import { formatRupiah } from "../../shared/utils/formatCurrency";

export interface WizardHeaderMeta {
  step: WizardStep;
  title: string;
  subtitle: string;
  compactTotal?: string;
}

export function getWizardHeaderMeta(params: {
  screen: AppScreen;
  billCount: number;
  editingBillId: string | null;
  multiBillGrandTotal: number;
  draftGrandTotal: number;
  t: Translations;
}): WizardHeaderMeta {
  const {
    screen,
    billCount,
    editingBillId,
    multiBillGrandTotal,
    draftGrandTotal,
    t,
  } = params;

  if (screen === "members") {
    return {
      step: 1,
      title: t.memberSelect.title,
      subtitle: t.memberSelect.subtitle,
    };
  }
  if (screen === "bills") {
    return {
      step: 2,
      title: t.billsList.title,
      subtitle: t.billsList.subtitle,
      compactTotal:
        billCount > 0 ? formatRupiah(multiBillGrandTotal) : undefined,
    };
  }
  if (screen === "scan-receipt") {
    return {
      step: 2,
      title: t.scanReceipt.title,
      subtitle: t.scanReceipt.subtitle,
    };
  }
  if (screen === "bill-editor") {
    return {
      step: 2,
      title: editingBillId
        ? t.billEditor.editTitle
        : t.billEditor.createTitle(billCount + 1),
      subtitle: t.billEditor.subtitle,
      compactTotal: formatRupiah(draftGrandTotal),
    };
  }

  return {
    step: 3,
    title: t.paymentSetup.title,
    subtitle: t.paymentSetup.subtitle,
    compactTotal: formatRupiah(multiBillGrandTotal),
  };
}

export type DraftCalculationState = SplitCalculationResult;
