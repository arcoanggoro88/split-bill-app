"use client";

import React from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { formatRupiah } from "@/shared/utils/formatCurrency";

interface ResumeSessionCardProps {
  memberCount: number;
  billCount: number;
  combinedTotal: number;
  onResume: () => void;
  onReset: () => void;
}

/**
 * Saved-session recovery card organism allowing instant resume or fresh restart.
 */
export const ResumeSessionCard: React.FC<ResumeSessionCardProps> = React.memo(
  ({ memberCount, billCount, combinedTotal, onResume, onReset }) => {
    const { t } = useLanguage();

    return (
      <section className="anim-fade-up bg-white rounded-2xl p-4 border border-orange-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-block px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 text-[10px] font-semibold uppercase tracking-wide">
              {t.home.resumeTitle}
            </span>
            <p className="text-sm font-semibold text-zinc-900 mt-1.5">
              {t.home.resumeMeta(memberCount, billCount)}
            </p>
          </div>
          {combinedTotal > 0 && (
            <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">
              {formatRupiah(combinedTotal)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResume}
            className="anim-press flex-1 min-h-[40px] px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{t.home.btnResume}</span>
            <ArrowRight className="size-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={onReset}
            className="anim-press min-h-[40px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.75} />
            <span>{t.home.btnStartFresh}</span>
          </button>
        </div>
      </section>
    );
  },
);

ResumeSessionCard.displayName = "ResumeSessionCard";
