"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { Navbar } from "@/shared/components";

interface HomeHeroBannerProps {
  showPrimaryCta: boolean;
  onStart: () => void;
}

/**
 * Solid flat orange hero organism for HomeScreen containing a sticky floating
 * Navbar, headline, and CTA.
 */
export const HomeHeroBanner: React.FC<HomeHeroBannerProps> = React.memo(
  ({ showPrimaryCta, onStart }) => {
    const { t } = useLanguage();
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
          className="bg-orange-600 text-white rounded-b-[28px] px-4 pt-3 pb-7 shrink-0"
        >
          <div className="space-y-2">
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
      </>
    );
  },
);

HomeHeroBanner.displayName = "HomeHeroBanner";
