import { DICTIONARY } from '../../../app/providers/LanguageProvider';
import {
  deduplicatePaymentMethods,
  formatAssignedBillsLabel,
  formatPaymentMethodTitle,
  getActivePaymentMethods,
  getValidPaymentMethods,
} from '../../../shared/components/PaymentMethodIcon';
import {
  BillState,
  Language,
  MultiBillCalculationResult,
  SplitCalculationResult,
  SplitSessionState,
} from '../../../shared/types/bill.types';
import {
  formatBillDate,
  formatRupiah,
  formatSignedRupiah,
} from '../../../shared/utils/formatCurrency';

/**
 * Generates clean, emoji-free plain-text bill summaries using WhatsApp Markdown
 * (*bold*, - bullets) with full ID/EN multilingual parity (PRD Section 4.6).
 */
export function formatWhatsappText(
  bill: BillState,
  calculation: SplitCalculationResult,
  language: Language
): string {
  const dict = DICTIONARY[language];
  const wa = dict.whatsapp;
  const dateText = formatBillDate(bill.confirmedAt, language);
  const modeText = calculation.mode === 'equal' ? wa.modeEqual : wa.modeItemized;

  const lines: string[] = [];

  lines.push(`*${wa.headerTitle}: ${bill.billName.trim()}*`);
  lines.push(`${wa.dateLabel}: ${dateText}`);
  lines.push(`${wa.modeLabel}: ${modeText}`);
  lines.push(`*${wa.grandTotalLabel}: ${formatRupiah(calculation.grandTotal)}*`);
  lines.push('------------------------------');
  lines.push(`*${wa.breakdownHeader}*`);
  lines.push('');

  if (calculation.mode === 'equal') {
    const participating = calculation.memberBreakdowns.filter((m) => m.weight > 0);
    const displayMembers =
      participating.length > 0 ? participating : calculation.memberBreakdowns;
    lines.push(wa.equalShareNote(displayMembers.length));
    for (const member of displayMembers) {
      lines.push(`- *${member.memberName}*: ${formatRupiah(member.finalTotal)}`);
    }
  } else {
    calculation.memberBreakdowns.forEach((member, idx) => {
      lines.push(`*${idx + 1}. ${member.memberName}* — *${formatRupiah(member.finalTotal)}*`);

      if (member.itemShares.length === 0) {
        lines.push(`  - ${dict.summary.noAssignedItems}`);
      } else {
        for (const item of member.itemShares) {
          const shareSuffix =
            item.sharedCount > 1 ? ` (${dict.summary.sharedTag(item.sharedCount)})` : '';
          const discountSuffix =
            item.itemDiscount > 0
              ? ` [${dict.summary.itemDiscountNote(formatRupiah(item.itemDiscount))}]`
              : '';
          lines.push(
            `  - ${item.itemName}${shareSuffix}${discountSuffix}: ${formatRupiah(item.shareAmount)}`
          );
        }
      }

      if (member.globalDiscountShare > 0) {
        lines.push(
          `  - ${wa.globalDiscount}: ${formatSignedRupiah(-member.globalDiscountShare)}`
        );
      }
      if (member.taxShare > 0) {
        lines.push(`  - ${wa.tax}: ${formatSignedRupiah(member.taxShare)}`);
      }
      if (member.serviceFeeShare > 0) {
        lines.push(`  - ${wa.serviceFee}: ${formatSignedRupiah(member.serviceFeeShare)}`);
      }
      if (member.deliveryFeeShare > 0) {
        lines.push(`  - ${wa.deliveryFee}: ${formatSignedRupiah(member.deliveryFeeShare)}`);
      }
      for (const custom of member.customFeeShares) {
        if (custom.amount > 0) {
          const label = custom.label.trim() || dict.summary.customFeeFallback;
          lines.push(`  - ${label}: ${formatSignedRupiah(custom.amount)}`);
        }
      }

      if (idx < calculation.memberBreakdowns.length - 1) {
        lines.push('');
      }
    });
  }

  const activePaymentMethods = getActivePaymentMethods(bill.paymentMethods);
  const trimmedPayment = bill.paymentInfo.trim();

  if (activePaymentMethods.length > 0 || trimmedPayment) {
    lines.push('');
    lines.push('------------------------------');
    lines.push(`*${wa.paymentHeader}*`);

    for (const dest of activePaymentMethods) {
      const title = formatPaymentMethodTitle(dest, {
        bankTransfer: dict.billSetup.paymentProviderBankTransfer,
        other: dict.billSetup.paymentProviderOther,
      });
      const acct = dest.accountNumber.trim();
      const holder = dest.accountHolder.trim();
      const holderSuffix = holder ? ` (${dict.summary.paymentHolderPrefix} ${holder})` : '';

      if (acct) {
        lines.push(`- *${title}*: ${acct}${holderSuffix}`);
      } else if (holder) {
        lines.push(`- *${title}*: ${dict.summary.paymentHolderPrefix} ${holder}`);
      } else {
        lines.push(`- *${title}*`);
      }
    }

    if (trimmedPayment) {
      lines.push(trimmedPayment);
    }
  }

  lines.push('');
  lines.push(`_${wa.footer}_`);

  return lines.join('\n');
}

/**
 * Generates clean, emoji-free WhatsApp Markdown summary across 1 or multiple bills
 * and 1 or multiple payment destinations.
 */
export function formatMultiBillWhatsappText(
  session: SplitSessionState,
  summary: MultiBillCalculationResult,
  language: Language
): string {
  const dict = DICTIONARY[language];
  const wa = dict.whatsapp;
  const dateText = formatBillDate(session.confirmedAt, language);
  const validBillIdSet = new Set(session.bills.map((b) => b.id));
  const validDestinations = deduplicatePaymentMethods(
    getValidPaymentMethods(session.paymentMethods),
    validBillIdSet
  );
  const trimmedPayment = session.paymentInfo.trim();

  if (summary.billResults.length === 1) {
    const single = summary.billResults[0];
    const singleBillState: BillState = {
      step: 4,
      billName: single.bill.billName,
      referenceTotal: single.bill.referenceTotal,
      paymentInfo: session.paymentInfo,
      paymentMethods: validDestinations.map((dest) => {
        const note = formatAssignedBillsLabel(
          dest,
          session.bills,
          dict.billsList.billBadge
        );
        return {
          ...dest,
          accountHolder:
            note && dest.accountHolder.trim()
              ? `${dest.accountHolder.trim()} - ${note}`
              : note && !dest.accountHolder.trim()
                ? note
                : dest.accountHolder,
        };
      }),
      members: session.members,
      splitMode: single.bill.splitMode,
      items: single.bill.items,
      components: single.bill.components,
      confirmedAt: session.confirmedAt,
    };
    return formatWhatsappText(singleBillState, single.calculation, language);
  }

  const lines: string[] = [];
  const billCount = summary.billResults.length;

  lines.push(`*${wa.headerTitle}: ${dict.summary.multiBillTitle(billCount)}*`);
  lines.push(`${wa.dateLabel}: ${dateText}`);
  lines.push(`*${wa.grandTotalLabel}: ${formatRupiah(summary.grandTotal)}*`);
  lines.push('------------------------------');

  summary.billResults.forEach(({ bill, calculation }, idx) => {
    const modeLabel = calculation.mode === 'equal' ? wa.modeEqual : wa.modeItemized;
    lines.push(
      `${idx + 1}. ${bill.billName.trim()} (${modeLabel}): ${formatRupiah(calculation.grandTotal)}`
    );
  });

  lines.push('------------------------------');
  lines.push(`*${wa.breakdownHeader}*`);
  lines.push('');

  summary.memberSummaries.forEach((member, idx) => {
    lines.push(`*${idx + 1}. ${member.memberName}* — *${formatRupiah(member.totalAmount)}*`);

    for (const share of member.billShares) {
      const b = share.breakdown;
      lines.push(`  [${share.billName.trim()}]: ${formatRupiah(b.finalTotal)}`);

      if (share.mode === 'itemized') {
        for (const item of b.itemShares) {
          const shareSuffix =
            item.sharedCount > 1 ? ` (${dict.summary.sharedTag(item.sharedCount)})` : '';
          lines.push(`    - ${item.itemName}${shareSuffix}: ${formatRupiah(item.shareAmount)}`);
        }
        if (b.globalDiscountShare > 0) {
          lines.push(`    - ${wa.globalDiscount}: ${formatSignedRupiah(-b.globalDiscountShare)}`);
        }
        if (b.taxShare > 0) {
          lines.push(`    - ${wa.tax}: ${formatSignedRupiah(b.taxShare)}`);
        }
        if (b.serviceFeeShare > 0) {
          lines.push(`    - ${wa.serviceFee}: ${formatSignedRupiah(b.serviceFeeShare)}`);
        }
        if (b.deliveryFeeShare > 0) {
          lines.push(`    - ${wa.deliveryFee}: ${formatSignedRupiah(b.deliveryFeeShare)}`);
        }
        for (const custom of b.customFeeShares) {
          if (custom.amount > 0) {
            const label = custom.label.trim() || dict.summary.customFeeFallback;
            lines.push(`    - ${label}: ${formatSignedRupiah(custom.amount)}`);
          }
        }
      }
    }

    if (idx < summary.memberSummaries.length - 1) {
      lines.push('');
    }
  });

  if (validDestinations.length > 0 || trimmedPayment) {
    lines.push('');
    lines.push('------------------------------');
    lines.push(`*${wa.paymentHeader}*`);

    for (const dest of validDestinations) {
      const title = formatPaymentMethodTitle(dest, {
        bankTransfer: dict.billSetup.paymentProviderBankTransfer,
        other: dict.billSetup.paymentProviderOther,
      });
      const acct = dest.accountNumber.trim();
      const holder = dest.accountHolder.trim();
      const note = formatAssignedBillsLabel(
        dest,
        session.bills,
        dict.billsList.billBadge
      );
      const holderSuffix = holder ? ` (${dict.summary.paymentHolderPrefix} ${holder})` : '';
      const noteSuffix = note ? ` [${note}]` : '';

      if (acct) {
        lines.push(`- *${title}*: ${acct}${holderSuffix}${noteSuffix}`);
      } else if (holder) {
        lines.push(`- *${title}*: ${dict.summary.paymentHolderPrefix} ${holder}${noteSuffix}`);
      } else {
        lines.push(`- *${title}*${noteSuffix}`);
      }
    }

    if (trimmedPayment) {
      lines.push(trimmedPayment);
    }
  }

  lines.push('');
  lines.push(`_${wa.footer}_`);

  return lines.join('\n');
}

export type WhatsappShareOutcome = 'opened';

export function buildWhatsappRedirectUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Opens the WhatsApp redirect link directly in a new browser tab synchronously
 * inside the user click gesture (avoiding popup blockers), while copying the
 * formatted summary to clipboard as backup.
 */
export function shareWhatsappSummary(text: string): WhatsappShareOutcome {
  const waUrl = buildWhatsappRedirectUrl(text);
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  void copyTextToClipboard(text);
  return 'opened';
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
