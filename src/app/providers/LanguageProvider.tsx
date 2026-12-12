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
    bills: string;
    split: string;
    payment: string;
    summary: string;
    stepOf: (current: number, total: number) => string;
  };
  home: {
    headline: string;
    subtitle: string;
    ctaCreateBill: string;
    featureMembersTitle: string;
    featureMembersDesc: string;
    featureBillsTitle: string;
    featureBillsDesc: string;
    featurePaymentTitle: string;
    featurePaymentDesc: string;
    resumeTitle: string;
    resumeMeta: (memberCount: number, billCount: number) => string;
    btnResume: string;
    btnStartFresh: string;
  };
  billsList: {
    title: string;
    subtitle: string;
    totalBillsLabel: string;
    billCountLabel: (count: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    chooseMethodTitle: string;
    scanReceiptTitle: string;
    scanReceiptDesc: string;
    scanLimitBadge: string;
    scanLimitDesc: string;
    comingSoonBadge: string;
    manualEntryTitle: string;
    manualEntryDesc: string;
    addBillButton: string;
    billBadge: (idx: number) => string;
    billCreatedAlert: (idx: number, name: string) => string;
    billUpdatedAlert: (name: string) => string;
    billDeletedToast: string;
    editBillAria: (name: string) => string;
    deleteBillAria: (name: string) => string;
    errorNoBills: string;
    ctaContinuePayment: string;
  };
  scanReceipt: {
    title: string;
    subtitle: string;
    cameraLoading: string;
    cameraDeniedTitle: string;
    cameraDeniedDesc: string;
    cameraUnavailableTitle: string;
    cameraUnavailableDesc: string;
    btnRetryCamera: string;
    btnCapture: string;
    btnSwitchCamera: string;
    btnUploadGallery: string;
    btnChangePhoto: string;
    btnRetake: string;
    btnUsePhoto: string;
    previewTitle: string;
    previewHint: string;
    captureHint: string;
    invalidImageError: string;
    captureFailedError: string;
    receiptRefTitle: string;
    receiptRefHint: string;
    analyzingLabel: string;
    analyzeError: string;
    notReceiptError: string;
    quotaExceededToast: string;
    btnFullscreen: string;
    btnZoomIn: string;
    btnZoomOut: string;
    btnResetZoom: string;
  };
  billEditor: {
    createTitle: (idx: number) => string;
    editTitle: string;
    subtitle: string;
    ctaConfirmBill: string;
    ctaSaveBill: string;
  };
  paymentSetup: {
    title: string;
    subtitle: string;
    destinationBadge: (idx: number) => string;
    requiredBadge: string;
    optionalBadge: string;
    addDestinationButton: string;
    forBillsLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    errorAtLeastOneRequired: string;
    errorIncompleteOptional: string;
    errorBillSelectionRequired: string;
    errorUnassignedBills: string;
    ctaViewSummary: string;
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
    equalModeBadgeAll: (count: number) => string;
    equalModeBadgeSubset: (selected: number, total: number) => string;
    equalModeBadgeNone: string;
    equalSummaryTitle: string;
    equalSummaryDesc: (total: string, count: number) => string;
    perPersonLabel: string;
    equalShareSub: (count: number) => string;
    notParticipatingLabel: string;
    validationEqualNoMembers: string;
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
    ctaNextExtras: string;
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
    multiBillTitle: (count: number) => string;
    billsIncludedTitle: string;
    grandTotalLabel: string;
    shareActionsTitle: string;
    shareActionsDesc: string;
    btnShareWhatsapp: string;
    btnCopyText: string;
    btnShareImage: string;
    btnDownloadImage: string;
    btnGeneratePdf: string;
    btnDoneNewBill: string;
    editBillAria: string;
    toastWhatsappCopied: string;
    toastTextCopied: string;
    toastImageShared: string;
    toastImageDownloaded: string;
    toastImageFallbackDownload: string;
    toastPdfDownloaded: string;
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
  pwa: {
    installTitle: string;
    installDesc: string;
    iosInstallDesc: string;
    manualInstallDesc: string;
    installButton: string;
    installedToast: string;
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
      bills: "Tagihan",
      split: "Bagi",
      payment: "Pembayaran",
      summary: "Ringkasan",
      stepOf: (current, total) => `Langkah ${current} dari ${total}`,
    },
    home: {
      headline: "Tagihan rapi, tanpa drama.",
      subtitle:
        "Atur anggota, catat satu atau beberapa tagihan sekaligus, lalu bagikan rincian dan info transfer secara instan.",
      ctaCreateBill: "Buat Tagihan",
      featureMembersTitle: "1. Tentukan Peserta",
      featureMembersDesc: "Masukkan semua teman yang ikut patungan.",
      featureBillsTitle: "2. Kelola Banyak Tagihan",
      featureBillsDesc:
        "Buat satu atau beberapa tagihan dengan metode bagi rata atau khusus.",
      featurePaymentTitle: "3. Multi Tujuan Pembayaran",
      featurePaymentDesc:
        "Cantumkan satu atau lebih rekening/e-wallet untuk penerima yang berbeda.",
      resumeTitle: "Sesi Tagihan Berjalan",
      resumeMeta: (memberCount, billCount) =>
        `${memberCount} anggota - ${billCount} tagihan`,
      btnResume: "Lanjutkan Sesi",
      btnStartFresh: "Mulai Baru",
    },
    billsList: {
      title: "Daftar Tagihan",
      subtitle:
        "Tambah satu atau beberapa tagihan, lalu lanjut ke informasi pembayaran.",
      totalBillsLabel: "Total Gabungan",
      billCountLabel: (count) => `${count} tagihan`,
      emptyTitle: "Belum ada tagihan",
      emptyDesc:
        "Pilih cara membuat tagihan pertama untuk kelompok patungan ini.",
      chooseMethodTitle: "Pilih Metode Buat Tagihan",
      scanReceiptTitle: "Scan Struk",
      scanReceiptDesc:
        "Ambil foto struk dengan kamera atau unggah dari galeri.",
      scanLimitBadge: "Limit Habis",
      scanLimitDesc:
        "Limit API scan struk sedang habis. Gunakan Isi Manual terlebih dahulu atau coba lagi nanti.",
      comingSoonBadge: "Segera Hadir",
      manualEntryTitle: "Isi Manual",
      manualEntryDesc:
        "Masukkan nama tagihan, total struk, dan atur pembagian secara manual.",
      addBillButton: "Buat Tagihan",
      billBadge: (idx) => `Tagihan ${idx}`,
      billCreatedAlert: (idx, name) =>
        `Tagihan ${idx} "${name}" berhasil terbentuk dan ditambahkan ke daftar.`,
      billUpdatedAlert: (name) =>
        `Perubahan pada tagihan "${name}" berhasil disimpan.`,
      billDeletedToast: "Tagihan dihapus dari daftar.",
      editBillAria: (name) => `Ubah tagihan ${name}`,
      deleteBillAria: (name) => `Hapus tagihan ${name}`,
      errorNoBills: "Buat minimal 1 tagihan terlebih dahulu sebelum lanjut.",
      ctaContinuePayment: "Lanjut ke Pembayaran",
    },
    scanReceipt: {
      title: "Scan Struk",
      subtitle: "Ambil foto struk atau pilih gambar dari galeri.",
      cameraLoading: "Menyiapkan kamera...",
      cameraDeniedTitle: "Akses kamera ditolak",
      cameraDeniedDesc:
        "Izinkan akses kamera di browser atau unggah foto struk langsung dari galeri.",
      cameraUnavailableTitle: "Kamera tidak tersedia",
      cameraUnavailableDesc:
        "Perangkat atau browser ini tidak mendukung akses kamera langsung. Anda tetap bisa memilih foto dari galeri.",
      btnRetryCamera: "Coba Lagi",
      btnCapture: "Ambil Foto",
      btnSwitchCamera: "Putar Kamera",
      btnUploadGallery: "Pilih dari Galeri",
      btnChangePhoto: "Ganti Foto",
      btnRetake: "Ambil Ulang",
      btnUsePhoto: "Gunakan Foto & Isi Tagihan",
      previewTitle: "Pratinjau Foto Struk",
      previewHint:
        "Pastikan tulisan dan angka pada struk terlihat jelas sebelum melanjutkan.",
      captureHint: "Posisikan seluruh struk di dalam bingkai.",
      invalidImageError: "Pilih file gambar yang valid (JPG, PNG, WEBP).",
      captureFailedError: "Gagal mengambil gambar dari kamera. Coba lagi.",
      receiptRefTitle: "Foto Struk Referensi",
      receiptRefHint: "Ketuk untuk melihat atau menyembunyikan foto struk",
      analyzingLabel: "Menganalisa struk...",
      analyzeError:
        "Gagal menganalisa foto struk. Coba ambil foto yang lebih jelas.",
      notReceiptError:
        "Gambar ini bukan struk. Pastikan foto menampilkan struk atau nota transaksi, lalu ambil ulang atau ganti foto.",
      quotaExceededToast:
        "Limit API scan struk habis. Fitur scan dinonaktifkan sementara, silakan gunakan Isi Manual.",
      btnFullscreen: "Lihat layar penuh",
      btnZoomIn: "Perbesar",
      btnZoomOut: "Perkecil",
      btnResetZoom: "Reset zoom",
    },
    billEditor: {
      createTitle: (idx) => `Isi Tagihan ${idx}`,
      editTitle: "Ubah Tagihan",
      subtitle: "Isi detail tagihan, lalu pilih metode bagi rata atau khusus.",
      ctaConfirmBill: "Konfirmasi Tagihan",
      ctaSaveBill: "Simpan Tagihan",
    },
    paymentSetup: {
      title: "Informasi Pembayaran",
      subtitle:
        "Minimal 1 tujuan wajib diisi. Tambahkan tujuan lain jika penerima tiap tagihan berbeda.",
      destinationBadge: (idx) => `Tujuan ${idx}`,
      requiredBadge: "Wajib",
      optionalBadge: "Opsional",
      addDestinationButton: "Tambah Tujuan Pembayaran",
      forBillsLabel: "Untuk Tagihan",
      noteLabel: "Catatan / Untuk Tagihan",
      notePlaceholder: "cth. Tagihan 1 (Makan Siang)",
      errorAtLeastOneRequired:
        "Minimal 1 tujuan pembayaran wajib diisi lengkap.",
      errorIncompleteOptional:
        "Lengkapi tujuan pembayaran ini atau hapus jika tidak diperlukan.",
      errorBillSelectionRequired:
        "Pilih minimal 1 tagihan untuk tujuan pembayaran ini.",
      errorUnassignedBills:
        "Setiap tagihan harus dipilih pada minimal 1 tujuan pembayaran.",
      ctaViewSummary: "Konfirmasi & Lihat Ringkasan",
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
      ctaContinue: "Lanjut ke Daftar Tagihan",
    },
    splitCalculator: {
      title: "Komponen Pembagian",
      subtitle:
        "Pilih bagi langsung ke anggota tertentu atau rincian per item.",
      computedTotalLabel: "Total Terhitung",
      referenceTotalLabel: "Total Referensi",
      modeEqual: "Bagi Langsung",
      modeItemized: "Khusus",
      matchesReceipt: "Sesuai total struk",
      differenceOver: (amount) => `Lebih ${amount} dari struk`,
      differenceUnder: (amount) => `Kurang ${amount} dari struk`,
      equalModeBadge: "Pembagian sama rata ke anggota terpilih",
      equalModeBadgeAll: (count) => `Dibagi rata ke semua (${count} orang)`,
      equalModeBadgeSubset: (selected, total) =>
        `Dibagi ke ${selected} dari ${total} orang`,
      equalModeBadgeNone: "Pilih minimal 1 anggota",
      equalSummaryTitle: "Pilih Anggota Tagihan",
      equalSummaryDesc: (total, count) =>
        `Total ${total} dibagi ke ${count} anggota terpilih dengan presisi penuh.`,
      perPersonLabel: "Per Anggota Terpilih",
      equalShareSub: (count) => `Porsi 1/${count}`,
      notParticipatingLabel: "Tidak ikut tagihan ini",
      validationEqualNoMembers: "Pilih minimal 1 anggota untuk tagihan ini.",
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
      extraComponentsDisabledHint: "Nonaktif - Pajak, layanan, diskon, ongkir",
      extraComponentsEnabledHint: "Aktif - Nilai Rp tetap dibagi proporsional",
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
      ctaNextExtras: "Lanjut: Komponen & Pratinjau",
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
      actionSharePng: "Bagikan",
      actionDownload: "Unduh",
      actionNewBill: "Buat Baru",
      modeEqualLabel: "Bagi Langsung",
      modeItemizedLabel: "Khusus",
      paymentInfoTitle: "Info Pembayaran",
      paymentCopied: "Info pembayaran disalin",
      paymentNumberCopied: "Nomor rekening / HP disalin",
      paymentCopyAll: "Salin semua",
      paymentHolderPrefix: "a.n.",
      paymentNotesSubtitle: "Catatan / Bukti Bayar",
      memberBreakdownTitle: "Rincian Per Anggota",
      equalShareMeta: (count) => `Bagi langsung (1/${count})`,
      itemizedMeta: (itemCount, pct) => `${itemCount} item - ${pct} porsi`,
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
      multiBillTitle: (count) => `${count} Tagihan`,
      billsIncludedTitle: "Daftar Tagihan Termasuk",
      grandTotalLabel: "Total Akhir",
      shareActionsTitle: "Bagikan Ringkasan",
      shareActionsDesc:
        "Kirim teks rincian rapi ke WhatsApp, bagikan gambar, unduh, atau simpan sebagai PDF.",
      btnShareWhatsapp: "Bagikan ke WhatsApp",
      btnCopyText: "Salin Teks",
      btnShareImage: "Bagikan",
      btnDownloadImage: "Unduh",
      btnGeneratePdf: "PDF",
      btnDoneNewBill: "Selesai / Buat Tagihan Baru",
      editBillAria: "Kembali ubah tagihan",
      toastWhatsappCopied: "Teks rincian disalin & membuka WhatsApp",
      toastTextCopied: "Teks rincian berhasil disalin",
      toastImageShared: "Gambar struk siap dibagikan",
      toastImageDownloaded: "Gambar struk berhasil diunduh",
      toastImageFallbackDownload:
        "Browser tidak mendukung berbagi file; gambar diunduh ke perangkat",
      toastPdfDownloaded: "Struk PDF berhasil diunduh",
      toastExportFailed: "Gagal membuat file struk. Silakan coba lagi.",
      resetDialogTitle: "Buat Tagihan Baru?",
      resetDialogDesc:
        "Data tagihan aktif ini akan langsung dihapus dari penyimpanan perangkat dan kembali ke halaman awal.",
      resetDialogConfirm: "Hapus & Buat Baru",
    },
    whatsapp: {
      headerTitle: "RINGKASAN TAGIHAN",
      dateLabel: "Tanggal",
      modeLabel: "Metode",
      modeEqual: "Bagi Langsung",
      modeItemized: "Khusus",
      grandTotalLabel: "Total Tagihan",
      breakdownHeader: "RINCIAN PER ANGGOTA",
      equalShareNote: (count) => `Bagi langsung (${count} orang)`,
      itemsSubtotal: "Subtotal Item",
      globalDiscount: "Diskon Global",
      tax: "Pajak",
      serviceFee: "Biaya Layanan",
      deliveryFee: "Biaya Pengiriman",
      memberTotal: "Total Bayar",
      paymentHeader: "INFO PEMBAYARAN",
      footer: "Dihitung dengan splitz.",
    },
    pwa: {
      installTitle: "Install Aplikasi Splitz",
      installDesc: "Pasang Splitz di layar utama untuk akses lebih cepat.",
      iosInstallDesc:
        "Ketuk ikon Bagikan di Safari, lalu pilih Tambah ke Layar Utama.",
      manualInstallDesc:
        "Buka menu browser lalu pilih Install Aplikasi atau Tambah ke Layar Utama agar lebih cepat diakses.",
      installButton: "Install",
      installedToast: "Aplikasi Splitz berhasil di-install.",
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
      bills: "Bills",
      split: "Split",
      payment: "Payment",
      summary: "Summary",
      stepOf: (current, total) => `Step ${current} of ${total}`,
    },
    home: {
      headline: "Tidy bill, zero drama.",
      subtitle:
        "Set your members, create one or multiple bills, and share itemized totals with payment details in seconds.",
      ctaCreateBill: "Create Bill",
      featureMembersTitle: "1. Add Participants",
      featureMembersDesc: "Add everyone sharing the expenses in this group.",
      featureBillsTitle: "2. Multiple Bills Support",
      featureBillsDesc:
        "Create one or more bills using Equal Split or Custom itemization.",
      featurePaymentTitle: "3. Multi-Recipient Payment",
      featurePaymentDesc:
        "Add one required transfer destination and optional extra recipients.",
      resumeTitle: "Active Bill Session",
      resumeMeta: (memberCount, billCount) =>
        `${memberCount} members - ${billCount} ${billCount === 1 ? "bill" : "bills"}`,
      btnResume: "Resume Session",
      btnStartFresh: "Start Fresh",
    },
    billsList: {
      title: "Bills List",
      subtitle: "Add one or more bills, then proceed to payment destinations.",
      totalBillsLabel: "Combined Total",
      billCountLabel: (count) => `${count} ${count === 1 ? "bill" : "bills"}`,
      emptyTitle: "No bills yet",
      emptyDesc: "Choose how to add the first bill for this group.",
      chooseMethodTitle: "Choose How to Add a Bill",
      scanReceiptTitle: "Scan Receipt",
      scanReceiptDesc:
        "Capture a receipt photo with your camera or upload from gallery.",
      scanLimitBadge: "Limit Reached",
      scanLimitDesc:
        "Receipt scan API limit has been reached. Please use Manual Entry for now or try again later.",
      comingSoonBadge: "Coming Soon",
      manualEntryTitle: "Manual Entry",
      manualEntryDesc:
        "Enter bill name, receipt total, and configure equal or custom split.",
      addBillButton: "Create Bill",
      billBadge: (idx) => `Bill ${idx}`,
      billCreatedAlert: (idx, name) =>
        `Bill ${idx} "${name}" was created and added to your list.`,
      billUpdatedAlert: (name) => `Changes to "${name}" were saved.`,
      billDeletedToast: "Bill removed from list.",
      editBillAria: (name) => `Edit bill ${name}`,
      deleteBillAria: (name) => `Delete bill ${name}`,
      errorNoBills: "Please create at least 1 bill before continuing.",
      ctaContinuePayment: "Continue to Payment",
    },
    scanReceipt: {
      title: "Scan Receipt",
      subtitle: "Take a receipt photo or pick an image from your gallery.",
      cameraLoading: "Starting camera...",
      cameraDeniedTitle: "Camera access denied",
      cameraDeniedDesc:
        "Allow camera permission in your browser or upload a receipt photo from your gallery.",
      cameraUnavailableTitle: "Camera unavailable",
      cameraUnavailableDesc:
        "This device or browser does not support live camera access. You can still upload a photo from your gallery.",
      btnRetryCamera: "Try Again",
      btnCapture: "Take Photo",
      btnSwitchCamera: "Switch Camera",
      btnUploadGallery: "Upload from Gallery",
      btnChangePhoto: "Change Photo",
      btnRetake: "Retake",
      btnUsePhoto: "Use Photo & Fill Bill",
      previewTitle: "Receipt Photo Preview",
      previewHint:
        "Make sure the text and numbers on the receipt are clearly readable before continuing.",
      captureHint: "Align the entire receipt inside the frame.",
      invalidImageError: "Please choose a valid image file (JPG, PNG, WEBP).",
      captureFailedError:
        "Failed to capture image from camera. Please try again.",
      receiptRefTitle: "Reference Receipt Photo",
      receiptRefHint: "Tap to show or hide the receipt photo",
      analyzingLabel: "Analyzing receipt...",
      analyzeError:
        "Failed to analyze receipt photo. Please try taking a clearer photo.",
      notReceiptError:
        "This image is not a receipt. Make sure the photo shows a receipt or transaction bill, then retake or change the photo.",
      quotaExceededToast:
        "Receipt scan API limit reached. Scan is temporarily disabled, please use Manual Entry.",
      btnFullscreen: "View full screen",
      btnZoomIn: "Zoom in",
      btnZoomOut: "Zoom out",
      btnResetZoom: "Reset zoom",
    },
    billEditor: {
      createTitle: (idx) => `Fill Bill ${idx}`,
      editTitle: "Edit Bill",
      subtitle: "Enter bill details and choose equal or custom split.",
      ctaConfirmBill: "Confirm Bill",
      ctaSaveBill: "Save Bill",
    },
    paymentSetup: {
      title: "Payment Information",
      subtitle:
        "At least 1 destination is required. Add more if different bills go to different recipients.",
      destinationBadge: (idx) => `Destination ${idx}`,
      requiredBadge: "Required",
      optionalBadge: "Optional",
      addDestinationButton: "Add Payment Destination",
      forBillsLabel: "For Bills",
      noteLabel: "Note / For Bill",
      notePlaceholder: "e.g. Bill 1 (Lunch)",
      errorAtLeastOneRequired:
        "Please complete at least 1 payment destination.",
      errorIncompleteOptional:
        "Complete this optional destination or remove it.",
      errorBillSelectionRequired:
        "Select at least 1 bill for this payment destination.",
      errorUnassignedBills:
        "Every bill must be assigned to at least 1 payment destination.",
      ctaViewSummary: "Confirm & View Summary",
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
      ctaContinue: "Continue to Bills List",
    },
    splitCalculator: {
      title: "Split Configuration",
      subtitle:
        "Split directly across selected members or assign items individually.",
      computedTotalLabel: "Computed Total",
      referenceTotalLabel: "Receipt Ref",
      modeEqual: "Quick Split",
      modeItemized: "Custom Split",
      matchesReceipt: "Matches receipt total",
      differenceOver: (amount) => `Difference: +${amount}`,
      differenceUnder: (amount) => `Difference: -${amount}`,
      equalModeBadge: "Exact division across selected members",
      equalModeBadgeAll: (count) => `Split across all (${count} people)`,
      equalModeBadgeSubset: (selected, total) =>
        `Split across ${selected} of ${total} people`,
      equalModeBadgeNone: "Select at least 1 member",
      equalSummaryTitle: "Select Bill Participants",
      equalSummaryDesc: (total, count) =>
        `${total} divided across ${count} selected ${
          count === 1 ? "member" : "members"
        } with full precision.`,
      perPersonLabel: "Per Selected Member",
      equalShareSub: (count) => `Share 1/${count}`,
      notParticipatingLabel: "Not included in this bill",
      validationEqualNoMembers: "Select at least 1 member for this bill.",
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
        "Disabled - Tax, service, discount, delivery",
      extraComponentsEnabledHint: "Active - Fixed Rp split proportionally",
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
      ctaNextExtras: "Next: Extras & Preview",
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
      actionSharePng: "Share",
      actionDownload: "Download",
      actionNewBill: "New Bill",
      modeEqualLabel: "Quick Split",
      modeItemizedLabel: "Custom Split",
      paymentInfoTitle: "Payment Info",
      paymentCopied: "Payment info copied",
      paymentNumberCopied: "Account / phone number copied",
      paymentCopyAll: "Copy all",
      paymentHolderPrefix: "a.n.",
      paymentNotesSubtitle: "Notes / Proof of Payment",
      memberBreakdownTitle: "Member Breakdown",
      equalShareMeta: (count) => `Quick split (1/${count})`,
      itemizedMeta: (itemCount, pct) =>
        `${itemCount} ${itemCount === 1 ? "item" : "items"} - ${pct} share`,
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
      multiBillTitle: (count) => `${count} Bills`,
      billsIncludedTitle: "Included Bills",
      grandTotalLabel: "Grand Total",
      shareActionsTitle: "Share Summary",
      shareActionsDesc:
        "Send a clean breakdown on WhatsApp, share or download image, or export as PDF.",
      btnShareWhatsapp: "Share WhatsApp Text",
      btnCopyText: "Copy Text",
      btnShareImage: "Share",
      btnDownloadImage: "Download",
      btnGeneratePdf: "PDF",
      btnDoneNewBill: "Done / Create New Bill",
      editBillAria: "Go back to edit bill",
      toastWhatsappCopied: "Summary copied & opening WhatsApp",
      toastTextCopied: "Summary text copied to clipboard",
      toastImageShared: "Receipt image ready to share",
      toastImageDownloaded: "Receipt image downloaded",
      toastImageFallbackDownload:
        "Browser does not support file sharing; image downloaded instead",
      toastPdfDownloaded: "PDF receipt downloaded",
      toastExportFailed: "Could not generate receipt file. Please try again.",
      resetDialogTitle: "Start a New Bill?",
      resetDialogDesc:
        "This immediately clears the current bill from device storage and returns to the Home screen.",
      resetDialogConfirm: "Clear & New Bill",
    },
    whatsapp: {
      headerTitle: "BILL SUMMARY",
      dateLabel: "Date",
      modeLabel: "Mode",
      modeEqual: "Quick Split",
      modeItemized: "Custom Split",
      grandTotalLabel: "Grand Total",
      breakdownHeader: "MEMBER BREAKDOWN",
      equalShareNote: (count) =>
        `Quick split (${count} ${count === 1 ? "person" : "people"})`,
      itemsSubtotal: "Items Subtotal",
      globalDiscount: "Global Discount",
      tax: "Tax",
      serviceFee: "Service Fee",
      deliveryFee: "Delivery Fee",
      memberTotal: "Total Payable",
      paymentHeader: "PAYMENT INFO",
      footer: "Calculated with splitz.",
    },
    pwa: {
      installTitle: "Install Splitz App",
      installDesc: "Add Splitz to your home screen for faster app-like access.",
      iosInstallDesc:
        "Tap the Share button in Safari, then choose Add to Home Screen.",
      manualInstallDesc:
        "Open your browser menu and select Install App or Add to Home Screen for quicker access.",
      installButton: "Install",
      installedToast: "Splitz app has been installed.",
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
