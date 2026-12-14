import { Translations } from "../../../app/i18n/types";
import { BillEntry, PaymentDestination } from "../../../shared/types/bill.types";
import {
  formatAssignedBillsLabel,
  formatPaymentMethodTitle,
} from "../../../shared/utils/paymentMethods";

export function formatPaymentClipboardText(
  activePaymentMethods: PaymentDestination[],
  bills: BillEntry[],
  trimmedPaymentNote: string,
  t: Translations,
): string {
  const lines: string[] = activePaymentMethods.map((dest) => {
    const title = formatPaymentMethodTitle(dest, {
      bankTransfer: t.billSetup.paymentProviderBankTransfer,
      other: t.billSetup.paymentProviderOther,
    });
    const acct = dest.accountNumber.trim();
    const holder = dest.accountHolder.trim();
    const note = formatAssignedBillsLabel(dest, bills, t.billsList.billBadge);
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
  return lines.join("\n").trim();
}
