import { describe, expect, it } from 'vitest';
import { calculateSplit } from '../calculateSplit';
import {
  DEFAULT_RECEIPT_COMPONENTS,
  Member,
  ReceiptComponents,
} from '../../../../shared/types/bill.types';
import { formatRupiah, formatSignedRupiah } from '../../../../shared/utils/formatCurrency';

const makeMembers = (names: string[]): Member[] =>
  names.map((name, i) => ({ id: `m-${i + 1}`, name }));

describe('calculateSplit — PRD Section 5 & 6 Verification', () => {
  it('TC-01: Equal Split producing repeating decimals (no internal rounding)', () => {
    const members = makeMembers(['Andi', 'Budi', 'Citra']);

    const result = calculateSplit({
      mode: 'equal',
      referenceTotal: 100_000,
      members,
      items: [],
      components: DEFAULT_RECEIPT_COMPONENTS,
    });

    expect(result.grandTotal).toBe(100_000);
    expect(formatRupiah(result.grandTotal)).toBe('Rp 100.000');
    expect(result.isReconciled).toBe(true);
    expect(result.memberBreakdowns).toHaveLength(3);

    for (const m of result.memberBreakdowns) {
      expect(m.finalTotal).toBeCloseTo(100_000 / 3, 10);
      expect(formatRupiah(m.finalTotal)).toBe('Rp 33.333,33');
    }

    const sumMembers = result.memberBreakdowns.reduce((acc, m) => acc + m.finalTotal, 0);
    expect(sumMembers).toBeCloseTo(100_000, 10);
  });

  it('TC-02: Itemized Split with shared dish, item discount, and proportional fixed-nominal fees', () => {
    const members = makeMembers(['Andi', 'Budi', 'Citra']);
    const [andi, budi, citra] = members;

    const components: ReceiptComponents = {
      globalDiscount: { enabled: true, amount: 18_000 },
      tax: { enabled: true, amount: 18_000 },
      serviceFee: { enabled: true, amount: 9_000 },
      deliveryFee: { enabled: true, amount: 9_000 },
      customComponents: [],
    };

    const result = calculateSplit({
      mode: 'itemized',
      referenceTotal: 198_000,
      members,
      items: [
        {
          id: 'item-1',
          name: 'Meat Lovers Pizza',
          price: 120_000,
          discount: 0,
          assignedMemberIds: [andi.id, budi.id, citra.id],
        },
        {
          id: 'item-2',
          name: 'Iced Latte',
          price: 35_000,
          discount: 5_000,
          assignedMemberIds: [andi.id],
        },
        {
          id: 'item-3',
          name: 'Matcha Latte',
          price: 30_000,
          discount: 0,
          assignedMemberIds: [budi.id],
        },
      ],
      components,
    });

    expect(result.itemsSubtotal).toBe(180_000);
    expect(result.grandTotal).toBe(198_000);
    expect(result.isReconciled).toBe(true);
    expect(result.reconciliationDiff).toBe(0);

    const [andiRes, budiRes, citraRes] = result.memberBreakdowns;

    // Andi (7/18)
    expect(andiRes.itemSubtotal).toBe(70_000);
    expect(andiRes.globalDiscountShare).toBeCloseTo(7_000, 10);
    expect(andiRes.taxShare).toBeCloseTo(7_000, 10);
    expect(andiRes.serviceFeeShare).toBeCloseTo(3_500, 10);
    expect(andiRes.deliveryFeeShare).toBeCloseTo(3_500, 10);
    expect(andiRes.finalTotal).toBeCloseTo(77_000, 10);
    expect(formatRupiah(andiRes.finalTotal)).toBe('Rp 77.000');
    expect(formatSignedRupiah(-andiRes.globalDiscountShare)).toBe('-Rp 7.000');
    expect(formatSignedRupiah(andiRes.taxShare)).toBe('+Rp 7.000');

    // Budi (7/18)
    expect(budiRes.itemSubtotal).toBe(70_000);
    expect(budiRes.globalDiscountShare).toBeCloseTo(7_000, 10);
    expect(budiRes.taxShare).toBeCloseTo(7_000, 10);
    expect(budiRes.serviceFeeShare).toBeCloseTo(3_500, 10);
    expect(budiRes.deliveryFeeShare).toBeCloseTo(3_500, 10);
    expect(budiRes.finalTotal).toBeCloseTo(77_000, 10);
    expect(formatRupiah(budiRes.finalTotal)).toBe('Rp 77.000');

    // Citra (4/18)
    expect(citraRes.itemSubtotal).toBe(40_000);
    expect(citraRes.globalDiscountShare).toBeCloseTo(4_000, 10);
    expect(citraRes.taxShare).toBeCloseTo(4_000, 10);
    expect(citraRes.serviceFeeShare).toBeCloseTo(2_000, 10);
    expect(citraRes.deliveryFeeShare).toBeCloseTo(2_000, 10);
    expect(citraRes.finalTotal).toBeCloseTo(44_000, 10);
    expect(formatRupiah(citraRes.finalTotal)).toBe('Rp 44.000');

    const totalSum = result.memberBreakdowns.reduce((sum, m) => sum + m.finalTotal, 0);
    expect(totalSum).toBeCloseTo(198_000, 10);
  });

  it('TC-03: Edge Case — Global Discount exceeds subtotal clamps safely at Rp 0', () => {
    const members = makeMembers(['Andi', 'Budi']);
    const [andi, budi] = members;

    const components: ReceiptComponents = {
      globalDiscount: { enabled: true, amount: 75_000 },
      tax: { enabled: false, amount: 10_000 }, // OFF must evaluate to 0
      serviceFee: { enabled: false, amount: 0 },
      deliveryFee: { enabled: false, amount: 0 },
      customComponents: [],
    };

    const result = calculateSplit({
      mode: 'itemized',
      referenceTotal: 0,
      members,
      items: [
        {
          id: 'item-1',
          name: 'Snack Platter',
          price: 50_000,
          discount: 0,
          assignedMemberIds: [andi.id, budi.id],
        },
      ],
      components,
    });

    expect(result.grandTotal).toBe(0);
    expect(formatRupiah(result.grandTotal)).toBe('Rp 0');
    for (const m of result.memberBreakdowns) {
      expect(m.finalTotal).toBe(0);
      expect(m.isClampedToZero).toBe(true);
      expect(formatRupiah(m.finalTotal)).toBe('Rp 0');
    }
  });

  it('distributes custom components proportionally and ignores disabled toggles', () => {
    const members = makeMembers(['Andi', 'Budi']);
    const [andi, budi] = members;

    const result = calculateSplit({
      mode: 'itemized',
      referenceTotal: 115_000,
      members,
      items: [
        { id: '1', name: 'Ramen A', price: 75_000, discount: 0, assignedMemberIds: [andi.id] },
        { id: '2', name: 'Ramen B', price: 25_000, discount: 0, assignedMemberIds: [budi.id] },
      ],
      components: {
        tax: { enabled: false, amount: 50_000 },
        serviceFee: { enabled: false, amount: 0 },
        globalDiscount: { enabled: false, amount: 0 },
        deliveryFee: { enabled: true, amount: 10_000 },
        customComponents: [
          { id: 'c1', label: 'Packaging', enabled: true, amount: 6_000 },
          { id: 'c2', label: 'Parking', enabled: false, amount: 12_000 },
        ],
      },
    });

    expect(result.taxTotal).toBe(0);
    expect(result.customFeesTotal).toBe(6_000);
    expect(result.additionalTotal).toBe(16_000);
    expect(result.grandTotal).toBe(116_000);
    expect(result.isReconciled).toBe(false);
    expect(result.reconciliationDiff).toBe(1_000);

    // Andi = 75% weight -> 75,000 + 7,500 delivery + 4,500 packaging = 87,000
    expect(result.memberBreakdowns[0].finalTotal).toBeCloseTo(87_000, 10);
    // Budi = 25% weight -> 25,000 + 2,500 delivery + 1,500 packaging = 29,000
    expect(result.memberBreakdowns[1].finalTotal).toBeCloseTo(29_000, 10);
  });

  it('ignores all extra components when master extraComponentsEnabled is false', () => {
    const members = makeMembers(['Andi', 'Budi']);
    const [andi, budi] = members;

    const result = calculateSplit({
      mode: 'itemized',
      referenceTotal: 100_000,
      members,
      items: [
        { id: '1', name: 'Ramen A', price: 60_000, discount: 0, assignedMemberIds: [andi.id] },
        { id: '2', name: 'Ramen B', price: 40_000, discount: 0, assignedMemberIds: [budi.id] },
      ],
      components: {
        extraComponentsEnabled: false,
        tax: { enabled: true, amount: 10_000 },
        serviceFee: { enabled: true, amount: 5_000 },
        globalDiscount: { enabled: true, amount: 15_000 },
        deliveryFee: { enabled: true, amount: 8_000 },
        customComponents: [{ id: 'c1', label: 'Packaging', enabled: true, amount: 4_000 }],
      },
    });

    expect(result.taxTotal).toBe(0);
    expect(result.serviceFeeTotal).toBe(0);
    expect(result.globalDiscountTotal).toBe(0);
    expect(result.deliveryFeeTotal).toBe(0);
    expect(result.customFeesTotal).toBe(0);
    expect(result.grandTotal).toBe(100_000);
    expect(result.isReconciled).toBe(true);
  });

  it('Quick Split supports selecting a subset of participating members or zero members', () => {
    const members = makeMembers(['Andi', 'Budi', 'Citra']);
    const [andi, budi] = members;

    const subsetResult = calculateSplit({
      mode: 'equal',
      referenceTotal: 100_000,
      members,
      assignedMemberIds: [andi.id, budi.id],
      items: [],
      components: DEFAULT_RECEIPT_COMPONENTS,
    });

    expect(subsetResult.grandTotal).toBe(100_000);
    expect(subsetResult.isReconciled).toBe(true);
    expect(subsetResult.memberBreakdowns[0].finalTotal).toBe(50_000);
    expect(subsetResult.memberBreakdowns[1].finalTotal).toBe(50_000);
    expect(subsetResult.memberBreakdowns[2].finalTotal).toBe(0);
    expect(subsetResult.memberBreakdowns[2].weight).toBe(0);

    const emptyResult = calculateSplit({
      mode: 'equal',
      referenceTotal: 100_000,
      members,
      assignedMemberIds: [],
      items: [],
      components: DEFAULT_RECEIPT_COMPONENTS,
    });

    expect(emptyResult.grandTotal).toBe(0);
    expect(emptyResult.isReconciled).toBe(false);
  });

  it('includes priced and Rp 0 sub-items in item gross price, discount, and shared splits', () => {
    const members = makeMembers(['Andi', 'Budi']);
    const [andi, budi] = members;

    const result = calculateSplit({
      mode: 'itemized',
      referenceTotal: 30_000,
      members,
      items: [
        {
          id: 'item-1',
          name: 'Nasi Goreng',
          price: 25_000,
          discount: 5_000,
          subItems: [
            { id: 's-1', name: 'Telur', price: 5_000 },
            { id: 's-2', name: 'Kerupuk', price: 0 },
          ],
          assignedMemberIds: [andi.id, budi.id],
        },
        {
          id: 'item-2',
          name: 'Es Teh',
          price: 5_000,
          discount: 0,
          assignedMemberIds: [andi.id],
        },
      ],
      components: DEFAULT_RECEIPT_COMPONENTS,
    });

    // Gross Nasi Goreng = 25,000 + 5,000 = 30,000; Net after 5,000 disc = 25,000 (12,500 each)
    expect(result.itemsSubtotal).toBe(30_000);
    expect(result.grandTotal).toBe(30_000);
    expect(result.isReconciled).toBe(true);

    const andiShare = result.memberBreakdowns[0];
    const budiShare = result.memberBreakdowns[1];
    expect(andiShare.itemShares[0].originalPrice).toBe(30_000);
    expect(andiShare.itemShares[0].netPrice).toBe(25_000);
    expect(andiShare.itemShares[0].subItems).toEqual([
      { id: 's-1', name: 'Telur', price: 5_000 },
      { id: 's-2', name: 'Kerupuk', price: 0 },
    ]);
    expect(andiShare.finalTotal).toBe(17_500);
    expect(budiShare.finalTotal).toBe(12_500);
  });

  it('splits one Rp 10.000 Rawon by percent (80/20) and by exact Rp (8.000/2.000)', () => {
    const members = makeMembers(['Andi', 'Budi']);
    const [andi, budi] = members;

    const percentResult = calculateSplit({
      mode: 'itemized',
      referenceTotal: 10_000,
      members,
      items: [
        {
          id: 'rawon',
          name: 'Rawon',
          price: 10_000,
          discount: 0,
          shareMode: 'percent',
          shares: { [andi.id]: 80, [budi.id]: 20 },
          assignedMemberIds: [andi.id, budi.id],
        },
      ],
      components: DEFAULT_RECEIPT_COMPONENTS,
    });

    expect(percentResult.grandTotal).toBe(10_000);
    expect(percentResult.isReconciled).toBe(true);
    expect(percentResult.memberBreakdowns[0].finalTotal).toBeCloseTo(8_000, 10);
    expect(percentResult.memberBreakdowns[1].finalTotal).toBeCloseTo(2_000, 10);
    expect(percentResult.memberBreakdowns[0].itemShares[0].shareMode).toBe('percent');
    expect(percentResult.memberBreakdowns[0].itemShares[0].sharePercent).toBeCloseTo(80, 10);

    const amountResult = calculateSplit({
      mode: 'itemized',
      referenceTotal: 10_000,
      members,
      items: [
        {
          id: 'rawon',
          name: 'Rawon',
          price: 10_000,
          discount: 0,
          shareMode: 'amount',
          shares: { [andi.id]: 8_000, [budi.id]: 2_000 },
          assignedMemberIds: [andi.id, budi.id],
        },
      ],
      components: DEFAULT_RECEIPT_COMPONENTS,
    });

    expect(amountResult.memberBreakdowns[0].finalTotal).toBe(8_000);
    expect(amountResult.memberBreakdowns[1].finalTotal).toBe(2_000);
  });

  it('distributes tax proportionally to custom item shares', () => {
    const members = makeMembers(['Andi', 'Budi']);
    const [andi, budi] = members;

    const result = calculateSplit({
      mode: 'itemized',
      referenceTotal: 11_000,
      members,
      items: [
        {
          id: 'rawon',
          name: 'Rawon',
          price: 10_000,
          discount: 0,
          shareMode: 'percent',
          shares: { [andi.id]: 70, [budi.id]: 30 },
          assignedMemberIds: [andi.id, budi.id],
        },
      ],
      components: {
        ...DEFAULT_RECEIPT_COMPONENTS,
        extraComponentsEnabled: true,
        tax: { enabled: true, amount: 1_000 },
      },
    });

    expect(result.memberBreakdowns[0].finalTotal).toBeCloseTo(7_700, 10);
    expect(result.memberBreakdowns[1].finalTotal).toBeCloseTo(3_300, 10);
  });
});
