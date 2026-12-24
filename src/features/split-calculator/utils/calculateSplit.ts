import {
  BillItem,
  Member,
  MemberBreakdown,
  MemberCustomFeeShare,
  MemberItemShare,
  ReceiptComponents,
  SplitCalculationResult,
  SplitMode,
} from '../../../shared/types/bill.types';
import { getMemberInitials } from '../../../shared/utils/string';
import { RECONCILE_EPSILON } from '../constants/splitConfig';
import { isCustomShareMode, resolveItemShareAmounts } from './itemShares';

export interface SplitCalculationInput {
  mode: SplitMode;
  referenceTotal: number;
  members: Member[];
  assignedMemberIds?: string[];
  items: BillItem[];
  components: ReceiptComponents;
}

function sanitizePositive(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return amount;
}

/**
 * Pure, unrounded split calculation engine implementing PRD Section 5.
 * All calculations operate in fixed nominal Indonesian Rupiah (Rp) preserving
 * full IEEE-754 floating-point precision internally.
 */
export function calculateSplit(input: SplitCalculationInput): SplitCalculationResult {
  const { mode, members, items, components } = input;
  const safeReferenceTotal = sanitizePositive(input.referenceTotal);

  if (mode === 'equal') {
    const validMemberIds = new Set(members.map((m) => m.id));
    const participatingSet =
      input.assignedMemberIds !== undefined
        ? new Set(input.assignedMemberIds.filter((id) => validMemberIds.has(id)))
        : validMemberIds;

    const activeCount = participatingSet.size;
    const perMemberTotal = activeCount > 0 ? safeReferenceTotal / activeCount : 0;
    const equalWeight = activeCount > 0 ? 1 / activeCount : 0;
    const grandTotal = activeCount > 0 ? safeReferenceTotal : 0;
    const reconciliationDiff = grandTotal - safeReferenceTotal;
    const isReconciled = Math.abs(reconciliationDiff) < RECONCILE_EPSILON;

    const memberBreakdowns: MemberBreakdown[] = members.map((member) => {
      const isParticipating = participatingSet.has(member.id);
      const memberTotal = isParticipating ? perMemberTotal : 0;
      const memberWeight = isParticipating ? equalWeight : 0;

      return {
        memberId: member.id,
        memberName: member.name,
        initials: getMemberInitials(member.name),
        itemShares: [],
        itemSubtotal: memberTotal,
        weight: memberWeight,
        globalDiscountShare: 0,
        taxShare: 0,
        serviceFeeShare: 0,
        deliveryFeeShare: 0,
        customFeeShares: [],
        additionalFeeShare: 0,
        finalTotal: memberTotal,
        isClampedToZero: false,
      };
    });

    return {
      mode: 'equal',
      itemsSubtotal: grandTotal,
      globalDiscountTotal: 0,
      taxTotal: 0,
      serviceFeeTotal: 0,
      deliveryFeeTotal: 0,
      customFeesTotal: 0,
      additionalTotal: 0,
      netAdjustment: 0,
      grandTotal,
      referenceTotal: safeReferenceTotal,
      reconciliationDiff,
      isReconciled,
      memberBreakdowns,
    };
  }

  // Mode B: Itemized Split (Proportional Nominal Distribution)
  const validMemberIds = new Set(members.map((m) => m.id));
  const itemSharesByMember = new Map<string, MemberItemShare[]>();
  const subtotalByMember = new Map<string, number>();

  for (const member of members) {
    itemSharesByMember.set(member.id, []);
    subtotalByMember.set(member.id, 0);
  }

  for (const item of items) {
    const basePrice = sanitizePositive(item.price);
    const validSubItems = Array.isArray(item.subItems)
      ? item.subItems
          .map((sub) => ({
            id: sub.id,
            name: sub.name.trim(),
            price: sanitizePositive(sub.price),
          }))
          .filter((sub) => sub.name.length > 0)
      : [];
    const subItemsTotal = validSubItems.reduce((sum, sub) => sum + sub.price, 0);
    const originalPrice = basePrice + subItemsTotal;
    const itemDiscount = sanitizePositive(item.discount);
    const netPrice = Math.max(0, originalPrice - itemDiscount);

    // Filter assigned members to active circle members & deduplicate
    const assigned = Array.from(
      new Set(item.assignedMemberIds.filter((id) => validMemberIds.has(id)))
    );

    if (assigned.length === 0) continue;

    const amounts = resolveItemShareAmounts(
      netPrice,
      assigned,
      item.shareMode,
      item.shares,
    );
    const hasCustomShares = assigned.length > 1 && isCustomShareMode(item.shareMode);

    for (const memberId of assigned) {
      const shareAmount = amounts[memberId] ?? netPrice / assigned.length;
      const shares = itemSharesByMember.get(memberId);
      if (shares) {
        shares.push({
          itemId: item.id,
          itemName: item.name,
          originalPrice,
          itemDiscount,
          netPrice,
          ...(validSubItems.length > 0 ? { subItems: validSubItems } : {}),
          ...(hasCustomShares
            ? {
                shareMode: item.shareMode,
                sharePercent: netPrice > 0 ? (shareAmount / netPrice) * 100 : 0,
              }
            : {}),
          sharedCount: assigned.length,
          shareAmount,
        });
      }
      subtotalByMember.set(memberId, (subtotalByMember.get(memberId) ?? 0) + shareAmount);
    }
  }

  let itemsSubtotal = 0;
  for (const member of members) {
    itemsSubtotal += subtotalByMember.get(member.id) ?? 0;
  }

  // Step 3: Receipt-level nominal components (OFF or master-disabled evaluates to 0)
  const extraEnabled = components.extraComponentsEnabled !== false;
  const globalDiscountTotal =
    extraEnabled && components.globalDiscount.enabled
      ? sanitizePositive(components.globalDiscount.amount)
      : 0;
  const taxTotal =
    extraEnabled && components.tax.enabled ? sanitizePositive(components.tax.amount) : 0;
  const serviceFeeTotal =
    extraEnabled && components.serviceFee.enabled
      ? sanitizePositive(components.serviceFee.amount)
      : 0;
  const deliveryFeeTotal =
    extraEnabled && components.deliveryFee.enabled
      ? sanitizePositive(components.deliveryFee.amount)
      : 0;

  const activeCustomComponents = extraEnabled
    ? components.customComponents
        .filter((c) => c.enabled)
        .map((c) => ({
          id: c.id,
          label: c.label,
          amount: sanitizePositive(c.amount),
        }))
    : [];

  const customFeesTotal = activeCustomComponents.reduce((sum, c) => sum + c.amount, 0);
  const additionalTotal = deliveryFeeTotal + customFeesTotal;
  const netAdjustment = taxTotal + serviceFeeTotal + additionalTotal - globalDiscountTotal;
  const grandTotal = Math.max(0, itemsSubtotal + netAdjustment);

  // Step 2 & Step 4: Member proportional weight and breakdown
  const memberBreakdowns: MemberBreakdown[] = members.map((member) => {
    const itemSubtotal = subtotalByMember.get(member.id) ?? 0;
    const weight = itemsSubtotal > 0 ? itemSubtotal / itemsSubtotal : 0;

    const globalDiscountShare = weight * globalDiscountTotal;
    const taxShare = weight * taxTotal;
    const serviceFeeShare = weight * serviceFeeTotal;
    const deliveryFeeShare = weight * deliveryFeeTotal;

    const customFeeShares: MemberCustomFeeShare[] = activeCustomComponents.map((comp) => ({
      id: comp.id,
      label: comp.label,
      amount: weight * comp.amount,
    }));

    const customShareSum = customFeeShares.reduce((sum, c) => sum + c.amount, 0);
    const additionalFeeShare = deliveryFeeShare + customShareSum;

    const rawFinalTotal =
      itemSubtotal - globalDiscountShare + taxShare + serviceFeeShare + additionalFeeShare;
    const isClampedToZero = rawFinalTotal < 0;
    const finalTotal = Math.max(0, rawFinalTotal);

    return {
      memberId: member.id,
      memberName: member.name,
      initials: getMemberInitials(member.name),
      itemShares: itemSharesByMember.get(member.id) ?? [],
      itemSubtotal,
      weight,
      globalDiscountShare,
      taxShare,
      serviceFeeShare,
      deliveryFeeShare,
      customFeeShares,
      additionalFeeShare,
      finalTotal,
      isClampedToZero,
    };
  });

  const reconciliationDiff = grandTotal - safeReferenceTotal;
  const isReconciled = Math.abs(reconciliationDiff) < RECONCILE_EPSILON;

  return {
    mode: 'itemized',
    itemsSubtotal,
    globalDiscountTotal,
    taxTotal,
    serviceFeeTotal,
    deliveryFeeTotal,
    customFeesTotal,
    additionalTotal,
    netAdjustment,
    grandTotal,
    referenceTotal: safeReferenceTotal,
    reconciliationDiff,
    isReconciled,
    memberBreakdowns,
  };
}
