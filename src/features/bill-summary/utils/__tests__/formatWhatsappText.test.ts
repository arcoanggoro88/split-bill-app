import { describe, expect, it, vi } from 'vitest';
import { formatWhatsappText, shareWhatsappSummary } from '../formatWhatsappText';
import { calculateSplit } from '../../../split-calculator/utils/calculateSplit';
import { BillState, DEFAULT_RECEIPT_COMPONENTS } from '../../../../shared/types/bill.types';

const EMOJI_REGEX = /\p{Extended_Pictographic}/u;

describe('formatWhatsappText — Emoji-Free & Multilingual Parity', () => {
  it('generates clean emoji-free EN and ID text for TC-02 itemized split with payment info', () => {
    const members = [
      { id: 'm1', name: 'Andi' },
      { id: 'm2', name: 'Budi' },
      { id: 'm3', name: 'Citra' },
    ];

    const bill: BillState = {
      step: 4,
      billName: 'Friday Pizza Night',
      referenceTotal: 198_000,
      paymentInfo: 'BCA 1234567890 a.n. Budi / GoPay 0812xxx',
      members,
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
        globalDiscount: { enabled: true, amount: 18_000 },
        tax: { enabled: true, amount: 18_000 },
        serviceFee: { enabled: true, amount: 9_000 },
        deliveryFee: { enabled: true, amount: 9_000 },
        customComponents: [],
      },
      confirmedAt: new Date('2026-12-07T12:00:00Z').getTime(),
    };

    const calc = calculateSplit({
      mode: bill.splitMode,
      referenceTotal: bill.referenceTotal,
      members: bill.members,
      items: bill.items,
      components: bill.components,
    });

    const textEn = formatWhatsappText(bill, calc, 'en');
    const textId = formatWhatsappText(bill, calc, 'id');

    expect(EMOJI_REGEX.test(textEn)).toBe(false);
    expect(EMOJI_REGEX.test(textId)).toBe(false);

    expect(textEn).toContain('*BILL SUMMARY: Friday Pizza Night*');
    expect(textEn).toContain('*Grand Total: Rp 198.000*');
    expect(textEn).toContain('*1. Andi* — *Rp 77.000*');
    expect(textEn).toContain('*3. Citra* — *Rp 44.000*');
    expect(textEn).toContain('BCA 1234567890 a.n. Budi / GoPay 0812xxx');
    expect(textEn).toContain('_Calculated with splitz._');

    expect(textId).toContain('*RINGKASAN TAGIHAN: Friday Pizza Night*');
    expect(textId).toContain('*Total Tagihan: Rp 198.000*');
    expect(textId).toContain('Diskon Global: -Rp 7.000');
    expect(textId).toContain('Pajak: +Rp 7.000');
    expect(textId).toContain('_Dihitung dengan splitz._');
  });

  it('formats TC-01 equal split without rounding drift or emojis', () => {
    const bill: BillState = {
      step: 4,
      billName: 'Toll & Fuel Split',
      referenceTotal: 100_000,
      paymentInfo: '',
      members: [
        { id: 'm1', name: 'Andi' },
        { id: 'm2', name: 'Budi' },
        { id: 'm3', name: 'Citra' },
      ],
      splitMode: 'equal',
      items: [],
      components: DEFAULT_RECEIPT_COMPONENTS,
      confirmedAt: new Date('2026-12-07T12:00:00Z').getTime(),
    };

    const calc = calculateSplit({
      mode: bill.splitMode,
      referenceTotal: bill.referenceTotal,
      members: bill.members,
      items: bill.items,
      components: bill.components,
    });

    const textEn = formatWhatsappText(bill, calc, 'en');
    expect(EMOJI_REGEX.test(textEn)).toBe(false);
    expect(textEn).toContain('*Grand Total: Rp 100.000*');
    expect(textEn).toContain('- *Andi*: Rp 33.333,33');
    expect(textEn).not.toContain('*PAYMENT INFO*');
  });

  it('formats multiple structured payment destinations (Bank Transfer, GoPay, OVO) plus notes without emojis', () => {
    const bill: BillState = {
      step: 4,
      billName: 'Ramen Dinner',
      referenceTotal: 150_000,
      paymentInfo: 'Kirim bukti bayar ke grup WA',
      paymentMethods: [
        {
          id: 'p1',
          provider: 'bank_transfer',
          providerLabel: 'BCA',
          accountNumber: '1234567890',
          accountHolder: 'Budi Santoso',
        },
        {
          id: 'p2',
          provider: 'gopay',
          providerLabel: '',
          accountNumber: '08123456789',
          accountHolder: 'Budi',
        },
        {
          id: 'p3',
          provider: 'ovo',
          providerLabel: '',
          accountNumber: '08129998887',
          accountHolder: '',
        },
      ],
      members: [
        { id: 'm1', name: 'Andi' },
        { id: 'm2', name: 'Budi' },
      ],
      splitMode: 'equal',
      items: [],
      components: DEFAULT_RECEIPT_COMPONENTS,
      confirmedAt: new Date('2026-12-07T12:00:00Z').getTime(),
    };

    const calc = calculateSplit({
      mode: bill.splitMode,
      referenceTotal: bill.referenceTotal,
      members: bill.members,
      items: bill.items,
      components: bill.components,
    });

    const textId = formatWhatsappText(bill, calc, 'id');
    const textEn = formatWhatsappText(bill, calc, 'en');

    expect(EMOJI_REGEX.test(textId)).toBe(false);
    expect(EMOJI_REGEX.test(textEn)).toBe(false);

    expect(textId).toContain('*INFO PEMBAYARAN*');
    expect(textId).toContain('- *Bank Transfer — BCA*: 1234567890 (a.n. Budi Santoso)');
    expect(textId).toContain('- *GoPay*: 08123456789 (a.n. Budi)');
    expect(textId).toContain('- *OVO*: 08129998887');
    expect(textId).toContain('Kirim bukti bayar ke grup WA');

    expect(textEn).toContain('*PAYMENT INFO*');
    expect(textEn).toContain('- *Bank Transfer — BCA*: 1234567890 (a.n. Budi Santoso)');
  });

  it('opens wa.me redirect link directly in a new browser tab', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const sampleText = '*RINGKASAN TAGIHAN: Ramen*';

    const outcome = shareWhatsappSummary(sampleText);

    expect(outcome).toBe('opened');
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledWith(
      `https://wa.me/?text=${encodeURIComponent(sampleText)}`,
      '_blank',
      'noopener,noreferrer'
    );

    openSpy.mockRestore();
  });

  it('formats nested sub-items cleanly indented without emojis', () => {
    const bill: BillState = {
      step: 4,
      billName: 'Warung Nasgor',
      referenceTotal: 30_000,
      paymentInfo: '',
      members: [{ id: 'm1', name: 'Andi' }],
      splitMode: 'itemized',
      items: [
        {
          id: 'i1',
          name: 'Nasi Goreng',
          price: 25_000,
          discount: 0,
          subItems: [
            { id: 's1', name: 'Telur', price: 5_000 },
            { id: 's2', name: 'Kerupuk', price: 0 },
          ],
          assignedMemberIds: ['m1'],
        },
      ],
      components: DEFAULT_RECEIPT_COMPONENTS,
      confirmedAt: new Date('2026-12-07T12:00:00Z').getTime(),
    };

    const calc = calculateSplit({
      mode: bill.splitMode,
      referenceTotal: bill.referenceTotal,
      members: bill.members,
      items: bill.items,
      components: bill.components,
    });

    const textId = formatWhatsappText(bill, calc, 'id');
    expect(EMOJI_REGEX.test(textId)).toBe(false);
    expect(textId).toContain('  - Nasi Goreng: Rp 30.000');
    expect(textId).toContain('    + Telur (Rp 5.000)');
    expect(textId).toContain('    + Kerupuk');
  });
});
