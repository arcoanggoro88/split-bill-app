"use client";

import React from "react";
import { Download, FileText, MessageSquare, Share2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";

interface ShareActionBarProps {
  isExporting: boolean;
  onShareWhatsapp: () => void;
  onSharePng: () => void;
  onDownloadPng: () => void;
  onDownloadPdf: () => void;
}

/**
 * Full-width share & export action card organism on the Summary screen.
 */
export const ShareActionBar: React.FC<ShareActionBarProps> = React.memo(
  ({
    isExporting,
    onShareWhatsapp,
    onSharePng,
    onDownloadPng,
    onDownloadPdf,
  }) => {
    const { t } = useLanguage();

    return (
      <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div>
          <h2 className="text-[15px] font-semibold text-zinc-900">
            {t.summary.shareActionsTitle}
          </h2>
          <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
            {t.summary.shareActionsDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={onShareWhatsapp}
            className="anim-press w-full min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageSquare className="size-4" strokeWidth={2} />
            <span>{t.summary.btnShareWhatsapp}</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={isExporting}
              onClick={onSharePng}
              className="min-h-[44px] px-2.5 rounded-xl bg-orange-50 hover:bg-orange-100/80 text-orange-700 border border-orange-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Share2 className="size-4 shrink-0" strokeWidth={2} />
              <span className="truncate">{t.summary.btnShareImage}</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={onDownloadPng}
              className="min-h-[44px] px-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="size-4 shrink-0" strokeWidth={2} />
              <span className="truncate">{t.summary.btnDownloadImage}</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={onDownloadPdf}
              className="min-h-[44px] px-2.5 rounded-xl bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <FileText
                className="size-4 shrink-0 text-orange-600"
                strokeWidth={2}
              />
              <span className="truncate">{t.summary.btnGeneratePdf}</span>
            </button>
          </div>
        </div>
      </section>
    );
  },
);

ShareActionBar.displayName = "ShareActionBar";
