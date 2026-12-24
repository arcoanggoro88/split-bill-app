"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { Navbar } from "@/shared/components";
import { formatBillDate } from "@/shared/utils/date";
import { formatRupiah } from "@/shared/utils/formatCurrency";

interface SummaryHeroHeaderProps {
  billName: string;
  confirmedAt: number | null;
  grandTotal: number;
}

/**
 * Flat fintech rounded-bottom hero header organism for the Summary screen
 * with a sticky floating top navigation bar while scrolling.
 */
export const SummaryHeroHeader: React.FC<SummaryHeroHeaderProps> = React.memo(
  ({ billName, confirmedAt, grandTotal }) => {
    const { language, t } = useLanguage();
    const formattedDate = formatBillDate(confirmedAt, language);
    const heroRef = useRef<HTMLDivElement | null>(null);
    const [isFloating, setIsFloating] = useState(false);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const onScroll = () => {
        const bottom = heroRef.current?.getBoundingClientRect().bottom ?? 999;
        setIsFloating(bottom <= 56);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
      <>
        <div
          className={`sticky top-0 z-30 bg-orange-600 text-white px-4 pt-3 pb-2 shrink-0 transition-[border-radius,box-shadow] duration-200 ${
            isFloating ? "rounded-b-2xl shadow-[0_6px_18px_rgba(24,24,27,0.14)]" : ""
          }`}
        >
          <Navbar variant="onBrand" />
        </div>

        <div
          ref={heroRef}
          className="bg-orange-600 text-white rounded-b-[28px] px-4 pt-2 pb-6 shrink-0"
        >
          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold tracking-wide text-orange-50 max-w-full">
              <span className="truncate">{billName.trim()}</span>
              <span aria-hidden="true" className="opacity-60">
                -
              </span>
              <span className="shrink-0 opacity-90">{formattedDate}</span>
            </div>

            <p className="pt-2 text-xs text-orange-100 font-medium">
              {t.summary.totalBillLabel}
            </p>

            <div className="flex items-baseline justify-center gap-2">
              <h1 className="text-[32px] leading-tight font-bold tracking-tight tabular-nums text-white">
                {formatRupiah(grandTotal)}
              </h1>
              <span className="text-xl font-semibold opacity-70">
                {t.common.idr}
              </span>
            </div>
          </div>
        </div>
      </>
    );
  },
);

SummaryHeroHeader.displayName = "SummaryHeroHeader";
