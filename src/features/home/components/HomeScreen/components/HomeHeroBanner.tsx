"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { Navbar } from "@/shared/components";

interface HomeHeroBannerProps {
  showPrimaryCta: boolean;
  onStart: () => void;
}

/**
 * Solid flat orange hero organism for HomeScreen containing Navbar, headline, and CTA.
 */
export const HomeHeroBanner: React.FC<HomeHeroBannerProps> = React.memo(
  ({ showPrimaryCta, onStart }) => {
    const { t } = useLanguage();

    return (
      <div className="bg-orange-600 text-white rounded-b-[28px] px-4 pt-3 pb-7 shrink-0">
        <Navbar variant="onBrand" />

        <div className="mt-5 space-y-2">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-white">
            {t.home.headline}
          </h1>
          <p className="text-xs text-orange-100 leading-relaxed max-w-[360px]">
            {t.home.subtitle}
          </p>
        </div>

        {showPrimaryCta && (
          <button
            type="button"
            onClick={onStart}
            className="anim-press mt-5 w-full min-h-[48px] px-5 rounded-full bg-white text-orange-700 hover:bg-orange-50 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.home.ctaCreateBill}</span>
            <ArrowRight className="size-4" strokeWidth={2.25} />
          </button>
        )}
      </div>
    );
  },
);

HomeHeroBanner.displayName = "HomeHeroBanner";
