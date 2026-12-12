'use client';

import React from 'react';
import { ArrowRight, Receipt, RotateCcw, Users, Wallet } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { Navbar } from '../../../shared/components/Navbar';
import { formatRupiah } from '../../../shared/utils/formatCurrency';

interface HomeScreenProps {
  hasActiveSession: boolean;
  memberCount: number;
  billCount: number;
  combinedTotal: number;
  installBanner?: React.ReactNode;
  onStartNewOrContinue: () => void;
  onResumeSession: () => void;
  onResetSession: () => void;
}

/**
 * Landing screen featuring a prominent "Buat Tagihan" CTA, optional saved-session
 * resume card, and a clean 3-step overview in Splitz flat fintech styling.
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({
  hasActiveSession,
  memberCount,
  billCount,
  combinedTotal,
  installBanner,
  onStartNewOrContinue,
  onResumeSession,
  onResetSession,
}) => {
  const { t } = useLanguage();

  const features = [
    {
      icon: <Users className="size-4.5" strokeWidth={1.75} />,
      title: t.home.featureMembersTitle,
      desc: t.home.featureMembersDesc,
    },
    {
      icon: <Receipt className="size-4.5" strokeWidth={1.75} />,
      title: t.home.featureBillsTitle,
      desc: t.home.featureBillsDesc,
    },
    {
      icon: <Wallet className="size-4.5" strokeWidth={1.75} />,
      title: t.home.featurePaymentTitle,
      desc: t.home.featurePaymentDesc,
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#FAF8F6]">
      {/* Solid Brand Hero Banner */}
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

        {!hasActiveSession && (
          <button
            type="button"
            onClick={onStartNewOrContinue}
            className="anim-press mt-5 w-full min-h-[48px] px-5 rounded-full bg-white text-orange-700 hover:bg-orange-50 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.home.ctaCreateBill}</span>
            <ArrowRight className="size-4" strokeWidth={2.25} />
          </button>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 px-4 py-5 space-y-4">
        {installBanner}

        {hasActiveSession ? (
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
                onClick={onResumeSession}
                className="anim-press flex-1 min-h-[40px] px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{t.home.btnResume}</span>
                <ArrowRight className="size-3.5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={onResetSession}
                className="anim-press min-h-[40px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="size-3.5" strokeWidth={1.75} />
                <span>{t.home.btnStartFresh}</span>
              </button>
            </div>
          </section>
        ) : (
          <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5">
            {features.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="size-9 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-semibold text-zinc-900">{item.title}</h2>
                  <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};
