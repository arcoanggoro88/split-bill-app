import { DICTIONARY } from '../../../app/providers/LanguageProvider';
import {
  formatPaymentMethodTitle,
  getActivePaymentMethods,
} from '../../../shared/components/PaymentMethodIcon';
import {
  BillState,
  Language,
  SplitCalculationResult,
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
    lines.push(wa.equalShareNote(calculation.memberBreakdowns.length));
    for (const member of calculation.memberBreakdowns) {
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

export type WhatsappShareOutcome = 'web-shared' | 'cancelled' | 'fallback-opened';

export async function shareWhatsappSummary(
  text: string,
  title: string
): Promise<WhatsappShareOutcome> {
  // Primary path: Web Share API (mobile & supported browsers)
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'web-shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to wa.me & clipboard fallback
    }
  }

  // Fallback path: copy text to clipboard and open wa.me URL
  await copyTextToClipboard(text);
  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  return 'fallback-opened';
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
