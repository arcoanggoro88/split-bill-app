"use client";

import React from "react";
import { Receipt, Users, Wallet } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  HOME_FEATURE_ITEMS,
  HomeFeatureIconKey,
} from "../../../../constants/homeFeatures";
import { FeatureStepItem } from "./components";

const FEATURE_ICONS: Record<HomeFeatureIconKey, React.ReactNode> = {
  members: <Users className="size-4.5" strokeWidth={1.75} />,
  bills: <Receipt className="size-4.5" strokeWidth={1.75} />,
  payment: <Wallet className="size-4.5" strokeWidth={1.75} />,
};

/**
 * Three-step overview card organism rendered on HomeScreen when no session is saved.
 */
export const FeatureStepsCard: React.FC = React.memo(() => {
  const { t } = useLanguage();

  return (
    <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5">
      {HOME_FEATURE_ITEMS.map((item) => (
        <FeatureStepItem
          key={item.id}
          icon={FEATURE_ICONS[item.id]}
          title={t.home[item.titleKey]}
          description={t.home[item.descKey]}
        />
      ))}
    </section>
  );
});

FeatureStepsCard.displayName = "FeatureStepsCard";
