"use client";

import React from "react";
import {
  AlertCircle,
  ImagePlus,
  Maximize2,
  Receipt,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { ReceiptFullscreenModal } from "@/shared/components";

interface CapturedReceiptPreviewPanelProps {
  imageSrc: string;
  isAnalyzing: boolean;
  errorMessage: string | null;
  isFullscreenOpen: boolean;
  onOpenFullscreen: () => void;
  onCloseFullscreen: () => void;
  onRetake: () => void;
  onChangePhoto: () => void;
}

/**
 * Preview card organism for captured/uploaded receipt photos before AI extraction.
 */
export const CapturedReceiptPreviewPanel: React.FC<CapturedReceiptPreviewPanelProps> =
  React.memo(
    ({
      imageSrc,
      isAnalyzing,
      errorMessage,
      isFullscreenOpen,
      onOpenFullscreen,
      onCloseFullscreen,
      onRetake,
      onChangePhoto,
    }) => {
      const { t } = useLanguage();

      return (
        <section className="anim-fade-up bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
          <div className="flex items-start gap-2.5">
            <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
              <Receipt className="size-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-zinc-900">
                {t.scanReceipt.previewTitle}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                {t.scanReceipt.previewHint}
              </p>
            </div>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-zinc-950 border border-zinc-200">
            <img
              src={imageSrc}
              alt={t.scanReceipt.previewTitle}
              className="w-full max-h-[380px] object-contain"
            />
            <button
              type="button"
              onClick={onOpenFullscreen}
              aria-label={t.scanReceipt.btnFullscreen}
              className="anim-press absolute top-2.5 right-2.5 size-9 rounded-xl bg-zinc-900/80 text-white border border-white/15 flex items-center justify-center hover:bg-zinc-900 cursor-pointer"
            >
              <Maximize2 className="size-4" strokeWidth={2} />
            </button>
          </div>

          {isFullscreenOpen && (
            <ReceiptFullscreenModal
              open={isFullscreenOpen}
              imageSrc={imageSrc}
              title={t.scanReceipt.previewTitle}
              onClose={onCloseFullscreen}
            />
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-red-700 leading-relaxed"
            >
              <AlertCircle
                className="size-4 shrink-0 mt-0.5"
                strokeWidth={2}
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRetake}
              disabled={isAnalyzing}
              className="anim-press min-h-[44px] px-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className="size-3.5" strokeWidth={2} />
              <span>{t.scanReceipt.btnRetake}</span>
            </button>
            <button
              type="button"
              onClick={onChangePhoto}
              disabled={isAnalyzing}
              className="anim-press min-h-[44px] px-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ImagePlus
                className="size-3.5 text-orange-600"
                strokeWidth={2}
              />
              <span>{t.scanReceipt.btnChangePhoto}</span>
            </button>
          </div>
        </section>
      );
    },
  );

CapturedReceiptPreviewPanel.displayName = "CapturedReceiptPreviewPanel";
