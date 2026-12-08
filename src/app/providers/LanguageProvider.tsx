"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Language } from "../../shared/types/bill.types";

export interface Translations {
  common: {
    brand: string;
    idr: string;
    optional: string;
    required: string;
    back: string;
    next: string;
    confirm: string;
    cancel: string;
    save: string;
    edit: string;
    delete: string;
    copy: string;
    copied: string;
    close: string;
    person: string;
    people: string;
    item: string;
    items: string;
    shareLabel: string;
    footerBrand: string;
  };
  steps: {
    setup: string;
    members: string;
    split: string;
    summary: string;
    stepOf: (current: number, total: number) => string;
  };
  billSetup: {
    title: string;
    subtitle: string;
    billDetailsTitle: string;
    billDetailsDesc: string;
    billNameLabel: string;
    billNamePlaceholder: string;
    referenceTotalLabel: string;
    referenceTotalPlaceholder: string;
    referenceTotalHint: string;
    paymentCardTitle: string;
    paymentCardDesc: string;
    paymentPickerLabel: string;
    paymentProviderBankTransfer: string;
    paymentProviderOther: string;
    paymentBankNameLabel: string;
    paymentBankNamePlaceholder: string;
    paymentCustomMethodLabel: string;
    paymentCustomMethodPlaceholder: string;
    paymentAccountNumberLabel: string;
    paymentPhoneNumberLabel: string;
    paymentAccountPlaceholder: string;
    paymentPhonePlaceholder: string;
    paymentAccountHolderLabel: string;
    paymentAccountHolderPlaceholder: string;
    paymentRemoveAria: (label: string) => string;
    paymentNotesLabel: string;
    paymentPlaceholder: string;
    paymentHint: string;
    paymentCollapsedEmpty: string;
    paymentCollapsedCount: (count: number) => string;
    paymentCollapsedNoteAdded: string;
    ctaContinue: string;
    errorBillNameRequired: string;
    errorTotalRequired: string;
    errorPaymentMethodRequired: string;
    errorPaymentBankRequired: string;
    errorPaymentCustomMethodRequired: string;
    errorPaymentAccountRequired: string;
  };
  memberSelect: {
    title: string;
    subtitle: string;
    addCardTitle: string;
    addCardDesc: string;
    namePlaceholder: string;
    addButton: string;
    circleListTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    minMembersWarning: string;
    readyToSplit: (count: number) => string;
    errorNameRequired: string;
    errorDuplicateName: string;
    errorMinMembers: string;
    editMemberAria: (name: string) => string;
    deleteMemberAria: (name: string) => string;
    ctaContinue: string;
  };
  splitCalculator: {
    title: string;
    subtitle: string;
    computedTotalLabel: string;
    referenceTotalLabel: string;
    modeEqual: string;
    modeItemized: string;
    matchesReceipt: string;
    differenceOver: (amount: string) => string;
    differenceUnder: (amount: string) => string;
    equalModeBadge: string;
    equalSummaryTitle: string;
    equalSummaryDesc: (total: string, count: number) => string;
    perPersonLabel: string;
    equalShareSub: (count: number) => string;
    orderedItemsTitle: string;
    itemsSubtotalLabel: string;
    addItemButton: string;
    itemNumberLabel: (idx: number) => string;
    itemNamePlaceholder: string;
    itemPriceLabel: string;
    itemDiscountLabel: string;
    netPriceLabel: string;
    discountExceedsPrice: string;
    assignMembersLabel: string;
    selectAll: string;
    sharedPerPerson: (amount: string) => string;
    unassignedWarning: string;
    emptyItemsTitle: string;
    emptyItemsDesc: string;
    receiptComponentsTitle: string;
    receiptComponentsHint: string;
    extraComponentsDisabledHint: string;
    extraComponentsEnabledHint: string;
    taxTitle: string;
    taxDesc: string;
    serviceTitle: string;
    serviceDesc: string;
    globalDiscountTitle: string;
    globalDiscountDesc: string;
    additionalTitle: string;
    additionalDesc: string;
    deliveryFeeLabel: string;
    deliveryFeeDesc: string;
    customComponentPlaceholder: string;
    addCustomButton: string;
    livePreviewTitle: string;
    previewCollapsedHint: string;
    ctaConfirm: string;
    validationNoItems: string;
    validationItemMissingName: (idx: number) => string;
    validationItemMissingPrice: (name: string) => string;
    validationItemMissingMembers: (name: string) => string;
  };
  summary: {
    totalBillLabel: string;
    actionWhatsapp: string;
    actionSharePng: string;
    actionDownload: string;
    actionNewBill: string;
    modeEqualLabel: string;
    modeItemizedLabel: string;
    paymentInfoTitle: string;
    paymentCopied: string;
    paymentNumberCopied: string;
    paymentCopyAll: string;
    paymentHolderPrefix: string;
    paymentNotesSubtitle: string;
    memberBreakdownTitle: string;
    equalShareMeta: (count: number) => string;
    itemizedMeta: (itemCount: number, pct: string) => string;
    noAssignedItems: string;
    itemSubtotalLine: string;
    itemDiscountNote: (amount: string) => string;
    sharedTag: (count: number) => string;
    globalDiscountLine: string;
    taxLine: string;
    serviceFeeLine: string;
    deliveryFeeLine: string;
    customFeeFallback: string;
    clampedZeroNote: string;
    receiptTotalsTitle: string;
    grandTotalLabel: string;
    shareActionsTitle: string;
    shareActionsDesc: string;
    btnShareWhatsapp: string;
    btnCopyText: string;
    btnShareImage: string;
    btnDownloadImage: string;
    btnDoneNewBill: string;
    editBillAria: string;
    toastWhatsappCopied: string;
    toastTextCopied: string;
    toastImageShared: string;
    toastImageDownloaded: string;
    toastImageFallbackDownload: string;
    toastExportFailed: string;
    resetDialogTitle: string;
    resetDialogDesc: string;
    resetDialogConfirm: string;
  };
  whatsapp: {
    headerTitle: string;
    dateLabel: string;
    modeLabel: string;
    modeEqual: string;
    modeItemized: string;
    grandTotalLabel: string;
    breakdownHeader: string;
    equalShareNote: (count: number) => string;
    itemsSubtotal: string;
    globalDiscount: string;
    tax: string;
    serviceFee: string;
    deliveryFee: string;
    memberTotal: string;
    paymentHeader: string;
    footer: string;
  };
}

export const DICTIONARY: Record<Language, Translations> = {
  id: {
    common: {
      brand: "splitz.",
      idr: "IDR",
      optional: "Opsional",
      required: "Wajib",
      back: "Kembali",
      next: "Lanjut",
      confirm: "Konfirmasi",
      cancel: "Batal",
      save: "Simpan",
      edit: "Ubah",
      delete: "Hapus",
      copy: "Salin",
      copied: "Tersalin",
      close: "Tutup",
      person: "orang",
      people: "orang",
      item: "item",
      items: "item",
      shareLabel: "porsi",
      footerBrand: "Dihitung dengan splitz.",
    },
    steps: {
      setup: "Tagihan",
      members: "Anggota",
      split: "Bagi",
      summary: "Ringkasan",
      stepOf: (current, total) => `Langkah ${current} dari ${total}`,
    },
    billSetup: {
      title: "Atur Tagihan",
      subtitle: "Masukkan judul, total akhir struk, dan info transfer.",
      billDetailsTitle: "Detail Tagihan",
      billDetailsDesc:
        "Total referensi dipakai untuk bagi rata atau pengecekan struk.",
      billNameLabel: "Nama Tagihan",
      billNamePlaceholder: "cth. Makan Ramen Jumat, Kopi Sore",
      referenceTotalLabel: "Total Referensi Struk",
      referenceTotalPlaceholder: "0",
      referenceTotalHint:
        "Isi sesuai total akhir yang tertera pada struk pembayaran.",
      paymentCardTitle: "Tujuan & Info Pembayaran",
      paymentCardDesc:
        "Pilih tujuan transfer/e-wallet atau tulis catatan pengiriman bukti bayar.",
      paymentPickerLabel: "Pilih 1 Metode Pembayaran",
      paymentProviderBankTransfer: "Bank Transfer",
      paymentProviderOther: "Lainnya",
      paymentBankNameLabel: "Nama Bank",
      paymentBankNamePlaceholder: "cth. BCA, Mandiri, BRI",
      paymentCustomMethodLabel: "Nama Metode / Tujuan",
      paymentCustomMethodPlaceholder: "cth. QRIS, Tunai, Blu",
      paymentAccountNumberLabel: "No. Rekening",
      paymentPhoneNumberLabel: "No. HP / Akun",
      paymentAccountPlaceholder: "cth. 1234567890",
      paymentPhonePlaceholder: "cth. 081234567890",
      paymentAccountHolderLabel: "Atas Nama (a.n.)",
      paymentAccountHolderPlaceholder: "cth. Budi Santoso",
      paymentRemoveAria: (label) => `Hapus ${label}`,
      paymentNotesLabel: "Catatan / Bukti Bayar",
      paymentPlaceholder: "cth. Kirim bukti transfer ke grup WhatsApp ya",
      paymentHint:
        "Biarkan kosong jika tidak perlu mencantumkan tujuan transfer.",
      paymentCollapsedEmpty: "Pilih Bank Transfer, GoPay, OVO, dkk",
      paymentCollapsedCount: (count) => `${count} tujuan pembayaran`,
      paymentCollapsedNoteAdded: "Catatan pembayaran diisi",
      ctaContinue: "Pilih Anggota",
      errorBillNameRequired: "Nama tagihan wajib diisi.",
      errorTotalRequired: "Total referensi harus lebih besar dari Rp 0.",
      errorPaymentMethodRequired: "Pilih 1 metode pembayaran terlebih dahulu.",
      errorPaymentBankRequired: "Nama bank wajib diisi.",
      errorPaymentCustomMethodRequired: "Nama metode pembayaran wajib diisi.",
      errorPaymentAccountRequired: "Nomor rekening / HP wajib diisi.",
    },
    memberSelect: {
      title: "Pilih Anggota",
      subtitle: "Tambahkan teman yang ikut patungan (minimal 2 orang).",
      addCardTitle: "Tambah Anggota",
      addCardDesc:
        "Setiap orang otomatis mendapat avatar inisial untuk memudahkan pembagian.",
      namePlaceholder: "Ketik nama teman...",
      addButton: "Tambah",
      circleListTitle: "Daftar Anggota",
      emptyTitle: "Belum ada anggota",
      emptyDesc: "Tambahkan minimal 2 orang agar tagihan dapat dibagi.",
      minMembersWarning: "Minimal 2 anggota diperlukan untuk melanjutkan.",
      readyToSplit: (count) => `Siap dibagi ke ${count} orang`,
      errorNameRequired: "Nama anggota tidak boleh kosong.",
      errorDuplicateName: "Nama anggota sudah ada dalam daftar.",
      errorMinMembers: "Tambahkan minimal 2 anggota untuk melanjutkan.",
      editMemberAria: (name) => `Ubah nama ${name}`,
      deleteMemberAria: (name) => `Hapus ${name}`,
      ctaContinue: "Atur Pembagian",
    },
    splitCalculator: {
      title: "Komponen Pembagian",
      subtitle:
        "Pilih bagi rata atau rincian per item dengan nominal Rupiah tetap.",
      computedTotalLabel: "Total Terhitung",
      referenceTotalLabel: "Total Referensi",
      modeEqual: "Bagi Rata",
      modeItemized: "Khusus",
      matchesReceipt: "Sesuai total struk",
      differenceOver: (amount) => `Lebih ${amount} dari struk`,
      differenceUnder: (amount) => `Kurang ${amount} dari struk`,
      equalModeBadge: "Pembagian sama rata tanpa pembulatan",
      equalSummaryTitle: "Ringkasan Bagi Rata",
      equalSummaryDesc: (total, count) =>
        `Total ${total} dibagi rata ke ${count} orang dengan presisi penuh.`,
      perPersonLabel: "Per Orang",
      equalShareSub: (count) => `Porsi sama rata (1/${count})`,
      orderedItemsTitle: "Daftar Pesanan",
      itemsSubtotalLabel: "Subtotal Item",
      addItemButton: "Tambah Item Pesanan",
      itemNumberLabel: (idx) => `Item ${idx}`,
      itemNamePlaceholder: "Nama menu / pesanan",
      itemPriceLabel: "Harga Item",
      itemDiscountLabel: "Diskon Item",
      netPriceLabel: "Harga bersih",
      discountExceedsPrice: "Diskon melebihi harga, otomatis menjadi Rp 0.",
      assignMembersLabel: "Dipesan Oleh",
      selectAll: "Semua",
      sharedPerPerson: (amount) => `${amount} / orang`,
      unassignedWarning: "Pilih minimal 1 anggota untuk item ini.",
      emptyItemsTitle: "Belum ada pesanan",
      emptyItemsDesc:
        "Tambahkan menu atau item dari struk, lalu pilih siapa yang memesan.",
      receiptComponentsTitle: "Komponen Tambahan",
      receiptComponentsHint:
        "Semua nilai dalam nominal Rp tetap dan dibagi proporsional.",
      extraComponentsDisabledHint: "Nonaktif • Pajak, layanan, diskon, ongkir",
      extraComponentsEnabledHint: "Aktif • Nilai Rp tetap dibagi proporsional",
      taxTitle: "Pajak",
      taxDesc: "Pajak restoran, PB1, atau PPN dalam nominal Rp tetap.",
      serviceTitle: "Biaya Layanan",
      serviceDesc:
        "Service charge restoran atau biaya aplikasi dalam Rp tetap.",
      globalDiscountTitle: "Diskon Global",
      globalDiscountDesc:
        "Promo atau voucher tingkat struk (terpisah dari diskon per item).",
      additionalTitle: "Biaya Lain",
      additionalDesc: "Biaya kemasan, parkir, atau biaya tambahan lainnya.",
      deliveryFeeLabel: "Biaya Pengiriman",
      deliveryFeeDesc: "Ongkos kirim atau biaya antar dalam nominal Rp tetap.",
      customComponentPlaceholder: "Nama biaya (cth. Kemasan, Parkir)",
      addCustomButton: "Tambah Komponen Lain",
      livePreviewTitle: "Pratinjau Per Orang",
      previewCollapsedHint: "Ketuk untuk lihat rincian per orang",
      ctaConfirm: "Konfirmasi & Lihat Ringkasan",
      validationNoItems: "Tambahkan minimal 1 item pesanan terlebih dahulu.",
      validationItemMissingName: (idx) => `Nama Item ${idx} wajib diisi.`,
      validationItemMissingPrice: (name) =>
        `Harga "${name}" harus lebih besar dari Rp 0.`,
      validationItemMissingMembers: (name) =>
        `Pilih minimal 1 anggota untuk "${name}".`,
    },
    summary: {
      totalBillLabel: "Total Tagihan",
      actionWhatsapp: "WhatsApp",
      actionSharePng: "Bagikan PNG",
      actionDownload: "Unduh PNG",
      actionNewBill: "Buat Baru",
      modeEqualLabel: "Bagi Rata",
      modeItemizedLabel: "Khusus",
      paymentInfoTitle: "Info Pembayaran",
      paymentCopied: "Info pembayaran disalin",
      paymentNumberCopied: "Nomor rekening / HP disalin",
      paymentCopyAll: "Salin semua",
      paymentHolderPrefix: "a.n.",
      paymentNotesSubtitle: "Catatan / Bukti Bayar",
      memberBreakdownTitle: "Rincian Per Anggota",
      equalShareMeta: (count) => `Bagi rata (1/${count})`,
      itemizedMeta: (itemCount, pct) => `${itemCount} item • ${pct} porsi`,
      noAssignedItems: "Tidak ada item ditetapkan",
      itemSubtotalLine: "Subtotal item",
      itemDiscountNote: (amount) => `diskon ${amount}`,
      sharedTag: (count) => `dibagi ${count}`,
      globalDiscountLine: "Diskon global",
      taxLine: "Pajak",
      serviceFeeLine: "Biaya layanan",
      deliveryFeeLine: "Biaya pengiriman",
      customFeeFallback: "Biaya tambahan",
      clampedZeroNote: "Total dibatasi minimum Rp 0 (diskon melebihi subtotal)",
      receiptTotalsTitle: "Ringkasan Komponen Struk",
      grandTotalLabel: "Total Akhir",
      shareActionsTitle: "Bagikan Ringkasan",
      shareActionsDesc:
        "Kirim teks rincian rapi ke WhatsApp atau simpan kartu struk PNG.",
      btnShareWhatsapp: "Bagikan ke WhatsApp",
      btnCopyText: "Salin Teks",
      btnShareImage: "Bagikan Gambar PNG",
      btnDownloadImage: "Unduh Gambar PNG",
      btnDoneNewBill: "Selesai / Buat Tagihan Baru",
      editBillAria: "Kembali ubah tagihan",
      toastWhatsappCopied: "Teks rincian disalin & membuka WhatsApp",
      toastTextCopied: "Teks rincian berhasil disalin",
      toastImageShared: "Gambar struk PNG siap dibagikan",
      toastImageDownloaded: "Gambar struk PNG berhasil diunduh",
      toastImageFallbackDownload:
        "Browser tidak mendukung berbagi file; PNG diunduh ke perangkat",
      toastExportFailed: "Gagal membuat gambar PNG. Silakan coba lagi.",
      resetDialogTitle: "Buat Tagihan Baru?",
      resetDialogDesc:
        "Data tagihan aktif ini akan langsung dihapus dari penyimpanan perangkat dan kembali ke Langkah 1.",
      resetDialogConfirm: "Hapus & Buat Baru",
    },
    whatsapp: {
      headerTitle: "RINGKASAN TAGIHAN",
      dateLabel: "Tanggal",
      modeLabel: "Metode",
      modeEqual: "Bagi Rata",
      modeItemized: "Khusus",
      grandTotalLabel: "Total Tagihan",
      breakdownHeader: "RINCIAN PER ANGGOTA",
      equalShareNote: (count) => `Bagi rata (${count} orang)`,
      itemsSubtotal: "Subtotal Item",
      globalDiscount: "Diskon Global",
      tax: "Pajak",
      serviceFee: "Biaya Layanan",
      deliveryFee: "Biaya Pengiriman",
      memberTotal: "Total Bayar",
      paymentHeader: "INFO PEMBAYARAN",
      footer: "Dihitung dengan splitz.",
    },
  },
  en: {
    common: {
      brand: "splitz.",
      idr: "IDR",
      optional: "Optional",
      required: "Required",
      back: "Back",
      next: "Next",
      confirm: "Confirm",
      cancel: "Cancel",
      save: "Save",
      edit: "Edit",
      delete: "Delete",
      copy: "Copy",
      copied: "Copied",
      close: "Close",
      person: "person",
      people: "people",
      item: "item",
      items: "items",
      shareLabel: "share",
      footerBrand: "Calculated with splitz.",
    },
    steps: {
      setup: "Setup",
      members: "Members",
      split: "Split",
      summary: "Summary",
      stepOf: (current, total) => `Step ${current} of ${total}`,
    },
    billSetup: {
      title: "Bill Setup",
      subtitle: "Enter the bill title, receipt grand total, and payment info.",
      billDetailsTitle: "Bill Details",
      billDetailsDesc:
        "Reference total is used for Equal Split or receipt reconciliation.",
      billNameLabel: "Bill Name",
      billNamePlaceholder: "e.g. Friday Ramen Night, Coffee Run",
      referenceTotalLabel: "Reference Total Amount",
      referenceTotalPlaceholder: "0",
      referenceTotalHint:
        "Enter the final grand total printed on your receipt.",
      paymentCardTitle: "Payment / Transfer Info",
      paymentCardDesc:
        "Add bank or e-wallet destinations and optional proof-of-payment notes.",
      paymentPickerLabel: "Select 1 Payment Method",
      paymentProviderBankTransfer: "Bank Transfer",
      paymentProviderOther: "Other",
      paymentBankNameLabel: "Bank Name",
      paymentBankNamePlaceholder: "e.g. BCA, Mandiri, BRI",
      paymentCustomMethodLabel: "Method Name",
      paymentCustomMethodPlaceholder: "e.g. QRIS, Cash, Blu",
      paymentAccountNumberLabel: "Account Number",
      paymentPhoneNumberLabel: "Phone / Account",
      paymentAccountPlaceholder: "e.g. 1234567890",
      paymentPhonePlaceholder: "e.g. 081234567890",
      paymentAccountHolderLabel: "Account Holder",
      paymentAccountHolderPlaceholder: "e.g. Budi Santoso",
      paymentRemoveAria: (label) => `Remove ${label}`,
      paymentNotesLabel: "Notes / Proof of Payment",
      paymentPlaceholder: "e.g. Send transfer receipt to the WhatsApp group",
      paymentHint: "Leave blank if you prefer not to include transfer details.",
      paymentCollapsedEmpty: "Choose Bank Transfer, GoPay, OVO, etc.",
      paymentCollapsedCount: (count) =>
        `${count} payment ${count === 1 ? "destination" : "destinations"}`,
      paymentCollapsedNoteAdded: "Payment note added",
      ctaContinue: "Select Members",
      errorBillNameRequired: "Please enter a bill name.",
      errorTotalRequired: "Reference total must be greater than Rp 0.",
      errorPaymentMethodRequired: "Please select a payment method.",
      errorPaymentBankRequired: "Please enter or select a bank name.",
      errorPaymentCustomMethodRequired: "Please enter the payment method name.",
      errorPaymentAccountRequired: "Account or phone number is required.",
    },
    memberSelect: {
      title: "Select Members",
      subtitle: "Add everyone splitting this bill (minimum 2 members).",
      addCardTitle: "Add Circle Member",
      addCardDesc:
        "Each member gets a clean initial avatar for quick scanning.",
      namePlaceholder: "Enter member name...",
      addButton: "Add",
      circleListTitle: "Circle Members",
      emptyTitle: "No members yet",
      emptyDesc: "Add at least 2 people to split this bill.",
      minMembersWarning: "At least 2 members are required to continue.",
      readyToSplit: (count) => `Ready to split across ${count} people`,
      errorNameRequired: "Member name cannot be empty.",
      errorDuplicateName: "A member with this name already exists.",
      errorMinMembers: "Please add at least 2 members to proceed.",
      editMemberAria: (name) => `Edit ${name}`,
      deleteMemberAria: (name) => `Remove ${name}`,
      ctaContinue: "Configure Split",
    },
    splitCalculator: {
      title: "Split Configuration",
      subtitle:
        "Split equally or assign items with fixed Indonesian Rupiah amounts.",
      computedTotalLabel: "Computed Total",
      referenceTotalLabel: "Receipt Ref",
      modeEqual: "Equal Split",
      modeItemized: "Custom Split",
      matchesReceipt: "Matches receipt total",
      differenceOver: (amount) => `Difference: +${amount}`,
      differenceUnder: (amount) => `Difference: -${amount}`,
      equalModeBadge: "Exact unrounded equal division",
      equalSummaryTitle: "Equal Split Preview",
      equalSummaryDesc: (total, count) =>
        `${total} divided equally across ${count} members with full precision.`,
      perPersonLabel: "Per Person",
      equalShareSub: (count) => `Equal share (1/${count})`,
      orderedItemsTitle: "Ordered Items",
      itemsSubtotalLabel: "Items Subtotal",
      addItemButton: "Add Ordered Item",
      itemNumberLabel: (idx) => `Item ${idx}`,
      itemNamePlaceholder: "Dish or item name",
      itemPriceLabel: "Item Price",
      itemDiscountLabel: "Item Discount",
      netPriceLabel: "Net price",
      discountExceedsPrice:
        "Discount exceeds price; net item price clamped to Rp 0.",
      assignMembersLabel: "Assigned To",
      selectAll: "All",
      sharedPerPerson: (amount) => `${amount} / person`,
      unassignedWarning: "Assign at least 1 member to this item.",
      emptyItemsTitle: "No items added yet",
      emptyItemsDesc:
        "Add ordered dishes from your receipt and assign who shared them.",
      receiptComponentsTitle: "Additional Components",
      receiptComponentsHint:
        "Fixed Rupiah (Rp) values distributed proportionally by order subtotal.",
      extraComponentsDisabledHint:
        "Disabled • Tax, service, discount, delivery",
      extraComponentsEnabledHint: "Active • Fixed Rp split proportionally",
      taxTitle: "Tax",
      taxDesc: "Restaurant tax, PB1, or VAT in fixed Rupiah.",
      serviceTitle: "Service Fee",
      serviceDesc: "Venue or delivery platform service charge in fixed Rupiah.",
      globalDiscountTitle: "Global Discount",
      globalDiscountDesc:
        "Receipt-level promo or voucher deduction (separate from item discounts).",
      additionalTitle: "Other Fees",
      additionalDesc: "Packaging, parking, or other custom fixed charges.",
      deliveryFeeLabel: "Delivery Fee",
      deliveryFeeDesc: "Delivery or courier fee in fixed Rupiah.",
      customComponentPlaceholder: "Custom fee name (e.g. Packaging, Parking)",
      addCustomButton: "Add Custom Component",
      livePreviewTitle: "Live Per-Member Preview",
      previewCollapsedHint: "Tap to view per-person breakdown",
      ctaConfirm: "Confirm & View Summary",
      validationNoItems:
        "Please add at least 1 ordered item before confirming.",
      validationItemMissingName: (idx) =>
        `Please enter a name for Item ${idx}.`,
      validationItemMissingPrice: (name) =>
        `Price for "${name}" must be greater than Rp 0.`,
      validationItemMissingMembers: (name) =>
        `Assign at least 1 member to "${name}".`,
    },
    summary: {
      totalBillLabel: "Grand Total",
      actionWhatsapp: "WhatsApp",
      actionSharePng: "Share PNG",
      actionDownload: "Download",
      actionNewBill: "New Bill",
      modeEqualLabel: "Equal Split",
      modeItemizedLabel: "Custom Split",
      paymentInfoTitle: "Payment Info",
      paymentCopied: "Payment info copied",
      paymentNumberCopied: "Account / phone number copied",
      paymentCopyAll: "Copy all",
      paymentHolderPrefix: "a.n.",
      paymentNotesSubtitle: "Notes / Proof of Payment",
      memberBreakdownTitle: "Member Breakdown",
      equalShareMeta: (count) => `Equal share (1/${count})`,
      itemizedMeta: (itemCount, pct) =>
        `${itemCount} ${itemCount === 1 ? "item" : "items"} • ${pct} share`,
      noAssignedItems: "No items assigned",
      itemSubtotalLine: "Item subtotal",
      itemDiscountNote: (amount) => `disc ${amount}`,
      sharedTag: (count) => `split ${count}`,
      globalDiscountLine: "Global discount",
      taxLine: "Tax",
      serviceFeeLine: "Service fee",
      deliveryFeeLine: "Delivery fee",
      customFeeFallback: "Additional fee",
      clampedZeroNote: "Clamped at Rp 0 (discount exceeded subtotal)",
      receiptTotalsTitle: "Receipt Component Summary",
      grandTotalLabel: "Grand Total",
      shareActionsTitle: "Share Summary",
      shareActionsDesc:
        "Send a clean plain-text breakdown on WhatsApp or export a PNG receipt.",
      btnShareWhatsapp: "Share WhatsApp Text",
      btnCopyText: "Copy Text",
      btnShareImage: "Share PNG Image",
      btnDownloadImage: "Download PNG Image",
      btnDoneNewBill: "Done / Create New Bill",
      editBillAria: "Go back to edit bill",
      toastWhatsappCopied: "Summary copied & opening WhatsApp",
      toastTextCopied: "Summary text copied to clipboard",
      toastImageShared: "PNG receipt ready to share",
      toastImageDownloaded: "PNG receipt downloaded",
      toastImageFallbackDownload:
        "Browser does not support file sharing; PNG downloaded instead",
      toastExportFailed: "Could not generate PNG image. Please try again.",
      resetDialogTitle: "Start a New Bill?",
      resetDialogDesc:
        "This immediately clears the current bill from device storage and resets to Step 1.",
      resetDialogConfirm: "Clear & New Bill",
    },
    whatsapp: {
      headerTitle: "BILL SUMMARY",
      dateLabel: "Date",
      modeLabel: "Mode",
      modeEqual: "Equal Split",
      modeItemized: "Custom Split",
      grandTotalLabel: "Grand Total",
      breakdownHeader: "MEMBER BREAKDOWN",
      equalShareNote: (count) => `Equal split (${count} people)`,
      itemsSubtotal: "Items Subtotal",
      globalDiscount: "Global Discount",
      tax: "Tax",
      serviceFee: "Service Fee",
      deliveryFee: "Delivery Fee",
      memberTotal: "Total Payable",
      paymentHeader: "PAYMENT INFO",
      footer: "Calculated with splitz.",
    },
  },
};

const LANG_STORAGE_KEY = "splitz_language_v1";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): Language {
  if (typeof window === "undefined") return "id";
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "id" || saved === "en") {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return "id";
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>("id");

  useEffect(() => {
    const saved = readInitialLanguage();
    if (saved !== "id") {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: DICTIONARY[language],
    }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
