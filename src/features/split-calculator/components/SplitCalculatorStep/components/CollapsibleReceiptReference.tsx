"use client";

import React, { useCallback, useState } from "react";
import { ChevronDown, Maximize2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  CollapseTransition,
  ReceiptFullscreenModal,
} from "@/shared/components";
import { formatRupiah } from "@/shared/utils/formatCurrency";

interface CollapsibleReceiptReferenceProps {
  receiptImage: string;
  referenceTotal: number;
}

/**
 * Collapsible reference receipt photo organism with on-demand fullscreen viewer.
 */
export const CollapsibleReceiptReference: React.FC<CollapsibleReceiptReferenceProps> =
  React.memo(({ receiptImage, referenceTotal }) => {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

    const toggleOpen = useCallback(() => setIsOpen((prev) => !prev), []);
    const openFullscreen = useCallback(() => setIsFullscreenOpen(true), []);
    const closeFullscreen = useCallback(() => setIsFullscreenOpen(false), []);

    return (
      <section className="bg-white rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <button
          type="button"
          onClick={toggleOpen}
          aria-expanded={isOpen}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-zinc-50/60 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={receiptImage}
              alt={t.scanReceipt.receiptRefTitle}
              className="size-9 rounded-lg object-cover border border-zinc-200 shrink-0 bg-zinc-950"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zinc-900 truncate">
                {t.scanReceipt.receiptRefTitle}
              </p>
              <p className="text-[11px] text-zinc-500 truncate">
                {t.scanReceipt.receiptRefHint}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`size-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            strokeWidth={2}
          />
        </button>

        <CollapseTransition open={isOpen}>
          <div className="px-3.5 pb-3.5 pt-1 border-t border-zinc-100">
            <div className="relative rounded-xl overflow-hidden bg-zinc-950">
              <img
                src={receiptImage}
                alt={t.scanReceipt.receiptRefTitle}
                className="w-full max-h-[360px] object-contain"
              />
              <button
                type="button"
                onClick={openFullscreen}
                aria-label={t.scanReceipt.btnFullscreen}
                className="anim-press absolute top-2.5 right-2.5 size-9 rounded-xl bg-zinc-900/80 hover:bg-zinc-900 text-white border border-white/15 flex items-center justify-center cursor-pointer"
              >
                <Maximize2 className="size-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        </CollapseTransition>

        {isFullscreenOpen && (
          <ReceiptFullscreenModal
            open={isFullscreenOpen}
            imageSrc={receiptImage}
            title={t.scanReceipt.receiptRefTitle}
            subtitle={
              referenceTotal > 0
                ? `${t.splitCalculator.referenceTotalLabel}: ${formatRupiah(referenceTotal)}`
                : undefined
            }
            onClose={closeFullscreen}
          />
        )}
      </section>
    );
  });

CollapsibleReceiptReference.displayName = "CollapsibleReceiptReference";
