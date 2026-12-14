"use client";

import React from "react";
import { Download, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";

interface PwaInstallBannerProps {
  onInstall: () => void | Promise<void>;
  onDismiss: () => void;
}

/**
 * Flat solid alert banner on Home prompting users to install Splitz as a PWA.
 */
export const PwaInstallBanner: React.FC<PwaInstallBannerProps> = React.memo(
  ({ onInstall, onDismiss }) => {
    const { t } = useLanguage();

    return (
      <div
        role="status"
        aria-label={t.pwa.installTitle}
        className="anim-fade-up bg-white rounded-2xl p-3.5 border border-orange-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-start gap-3"
      >
        <div className="size-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
          <Download className="size-4" strokeWidth={2} />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="pr-1">
            <p className="text-xs font-bold text-zinc-900">
              {t.pwa.installTitle}
            </p>
            <p className="text-xs text-zinc-600 leading-relaxed mt-0.5">
              {t.pwa.installDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void onInstall()}
            className="anim-press min-h-[34px] px-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="size-3.5" strokeWidth={2} />
            <span>{t.pwa.installButton}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.common.close}
          className="text-zinc-400 hover:text-zinc-700 p-1 rounded-lg cursor-pointer shrink-0 -mr-1 -mt-0.5"
        >
          <X className="size-4" strokeWidth={2} />
        </button>
      </div>
    );
  },
);

PwaInstallBanner.displayName = "PwaInstallBanner";
