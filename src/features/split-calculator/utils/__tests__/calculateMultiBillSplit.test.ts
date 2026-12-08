import { describe, expect, it } from 'vitest';
import { calculateMultiBillSplit } from '../calculateMultiBillSplit';
import { formatMultiBillWhatsappText } from '../../../bill-summary/utils/formatWhatsappText';
import { buildSingleImagePdf } from '../../../bill-summary/utils/exportSummaryImage';
import {
  deduplicatePaymentMethods,
  formatAssignedBillsLabel,
} from '../../../../shared/components/PaymentMethodIcon';
import {
  BillEntry,
  DEFAULT_RECEIPT_COMPONENTS,
  Member,
  PaymentDestination,
  SplitSessionState,
} from '../../../../shared/types/bill.types';

const EMOJI_REGEX = /\p{Extended_Pictographic}/u;

describe('calculateMultiBillSplit & formatMultiBillWhatsappText', () => {
  it('aggregates Equal Split TC-01 + Itemized Split TC-02 across members with full precision and emoji-free WA text', () => {
    const members: Member[] = [
      { id: 'm1', name: 'Andi' },
      { id: 'm2', name: 'Budi' },
      { id: 'm3', name: 'Citra' },
    ];

    const bills: BillEntry[] = [
      {
        id: 'bill-1',
        billName: 'Toll & Fuel Split',
        referenceTotal: 100_000,
        splitMode: 'equal',
        items: [],
        components: DEFAULT_RECEIPT_COMPONENTS,
        createdAt: 1_700_000_000_000,
      },
      {
        id: 'bill-2',
        billName: 'Friday Pizza Night',
        referenceTotal: 198_000,
        splitMode: 'itemized',
        items: [
          {
            id: 'i1',
            name: 'Meat Lovers Pizza',
            price: 120_000,
            discount: 0,
            assignedMemberIds: ['m1', 'm2', 'm3'],
          },
          {
            id: 'i2',
            name: 'Iced Latte',
            price: 35_000,
            discount: 5_000,
            assignedMemberIds: ['m1'],
          },
          {
            id: 'i3',
            name: 'Matcha Latte',
            price: 30_000,
            discount: 0,
            assignedMemberIds: ['m2'],
          },
        ],
        components: {
          extraComponentsEnabled: true,
          globalDiscount: { enabled: true, amount: 18_000 },
          tax: { enabled: true, amount: 18_000 },
          serviceFee: { enabled: true, amount: 9_000 },
          deliveryFee: { enabled: true, amount: 9_000 },
          customComponents: [],
        },
        createdAt: 1_700_000_010_000,
      },
    ];

    const summary = calculateMultiBillSplit(members, bills);

    expect(summary.grandTotal).toBe(298_000);
    expect(summary.referenceTotal).toBe(298_000);
    expect(summary.isReconciled).toBe(true);
    expect(summary.billResults).toHaveLength(2);

    // Andi = 33,333.333... + 77,000 = 110,333.333...
    // Budi = 33,333.333... + 77,000 = 110,333.333...
    // Citra = 33,333.333... + 44,000 = 77,333.333...
    expect(summary.memberSummaries[0].totalAmount).toBeCloseTo(110_333.333, 2);
    expect(summary.memberSummaries[1].totalAmount).toBeCloseTo(110_333.333, 2);
    expect(summary.memberSummaries[2].totalAmount).toBeCloseTo(77_333.333, 2);

    const session: SplitSessionState = {
      screen: 'summary',
      members,
      bills,
      activeDraft: null,
      editingBillId: null,
      paymentMethods: [
        {
          id: 'p1',
          provider: 'bank_transfer',
          providerLabel: 'BCA',
          accountNumber: '1234567890',
          accountHolder: 'Budi',
          note: 'Bill 1',
        },
        {
          id: 'p2',
          provider: 'gopay',
          providerLabel: '',
          accountNumber: '08123456789',
          accountHolder: 'Citra',
          note: 'Bill 2',
        },
      ],
      paymentInfo: '',
      confirmedAt: new Date('2026-12-08T12:00:00Z').getTime(),
    };

    const waEn = formatMultiBillWhatsappText(session, summary, 'en');
    const waId = formatMultiBillWhatsappText(session, summary, 'id');

    expect(EMOJI_REGEX.test(waEn)).toBe(false);
    expect(EMOJI_REGEX.test(waId)).toBe(false);

    expect(waEn).toContain('*BILL SUMMARY: 2 Bills*');
    expect(waEn).toContain('*Grand Total: Rp 298.000*');
    expect(waEn).toContain('*1. Andi* — *Rp 110.333,33*');
    expect(waEn).toContain('*3. Citra* — *Rp 77.333,33*');
    expect(waEn).toContain('- *Bank Transfer — BCA*: 1234567890 (a.n. Budi) [Bill 1]');
    expect(waEn).toContain('- *GoPay*: 08123456789 (a.n. Citra) [Bill 2]');

    expect(waId).toContain('*RINGKASAN TAGIHAN: 2 Tagihan*');
    expect(waId).toContain('*Total Tagihan: Rp 298.000*');
  });

  it('handles subset quick-split members accurately across multi-bill aggregation', () => {
    const members: Member[] = [
      { id: 'm1', name: 'Andi' },
      { id: 'm2', name: 'Budi' },
      { id: 'm3', name: 'Citra' },
    ];

    const bills: BillEntry[] = [
      {
        id: 'bill-1',
        billName: 'Taxi Ride',
        referenceTotal: 100_000,
        splitMode: 'equal',
        assignedMemberIds: ['m1', 'm2'],
        items: [],
        components: DEFAULT_RECEIPT_COMPONENTS,
        createdAt: 1_700_000_000_000,
      },
      {
        id: 'bill-2',
        billName: 'Coffee',
        referenceTotal: 60_000,
        splitMode: 'equal',
        assignedMemberIds: ['m1', 'm2', 'm3'],
        items: [],
        components: DEFAULT_RECEIPT_COMPONENTS,
        createdAt: 1_700_000_010_000,
      },
    ];

    const summary = calculateMultiBillSplit(members, bills);

    expect(summary.grandTotal).toBe(160_000);
    // Andi & Budi = 50,000 + 20,000 = 70,000; Citra = 20,000 (omits Taxi Ride)
    expect(summary.memberSummaries[0].totalAmount).toBe(70_000);
    expect(summary.memberSummaries[0].billShares).toHaveLength(2);
    expect(summary.memberSummaries[1].totalAmount).toBe(70_000);
    expect(summary.memberSummaries[2].totalAmount).toBe(20_000);
    expect(summary.memberSummaries[2].billShares).toHaveLength(1);
    expect(summary.memberSummaries[2].billShares[0].billName).toBe('Coffee');
  });

  it('deduplicates identical payment methods, formats multi-select billIds, and builds valid PDF binary', () => {
    const bills: BillEntry[] = [
      {
        id: 'b1',
        billName: 'Ramen SSB',
        referenceTotal: 50_000,
        splitMode: 'equal',
        items: [],
        components: DEFAULT_RECEIPT_COMPONENTS,
        createdAt: 1,
      },
      {
        id: 'b2',
        billName: 'Ramen SSB',
        referenceTotal: 75_000,
        splitMode: 'equal',
        items: [],
        components: DEFAULT_RECEIPT_COMPONENTS,
        createdAt: 2,
      },
    ];

    const rawMethods: PaymentDestination[] = [
      {
        id: 'p1',
        provider: 'bank_transfer',
        providerLabel: 'Mandiri',
        accountNumber: '123123',
        accountHolder: 'aba',
        billIds: ['b1'],
      },
      {
        id: 'p2',
        provider: 'bank_transfer',
        providerLabel: 'Mandiri',
        accountNumber: '123123',
        accountHolder: 'aba',
        billIds: ['b2'],
      },
    ];

    const deduped = deduplicatePaymentMethods(rawMethods, new Set(['b1', 'b2']));
    expect(deduped).toHaveLength(1);
    expect(deduped[0].billIds).toEqual(['b1', 'b2']);
    expect(
      formatAssignedBillsLabel(deduped[0], bills, (idx) => `Tagihan ${idx}`)
    ).toBe('Tagihan 1: Ramen SSB, Tagihan 2: Ramen SSB');

    // Minimal valid JPEG SOI + SOF0 + EOI bytes
    const sampleJpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x02, 0x58, 0x01, 0x90, 0x03,
      0xff, 0xd9,
    ]);
    const pdfBytes = buildSingleImagePdf(sampleJpeg, 800, 1200);
    const pdfText = new TextDecoder().decode(pdfBytes);

    expect(pdfText.startsWith('%PDF-1.4')).toBe(true);
    expect(pdfText).toContain('/Filter /DCTDecode');
    expect(pdfText).toContain('xref');
    expect(pdfText.trimEnd().endsWith('%%EOF')).toBe(true);
  });
});
