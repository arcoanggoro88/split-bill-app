"use client";

import React from "react";
import {
  FeatureStepsCard,
  HomeHeroBanner,
  ResumeSessionCard,
} from "./components";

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
 * Landing screen composed of HomeHeroBanner, PWA install prompt,
 * and either ResumeSessionCard or FeatureStepsCard.
 */
export const HomeScreen: React.FC<HomeScreenProps> = React.memo(
  ({
    hasActiveSession,
    memberCount,
    billCount,
    combinedTotal,
    installBanner,
    onStartNewOrContinue,
    onResumeSession,
    onResetSession,
  }) => {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF8F6]">
        <HomeHeroBanner
          showPrimaryCta={!hasActiveSession}
          onStart={onStartNewOrContinue}
        />

        <main className="flex-1 px-4 py-5 space-y-4">
          {installBanner}

          {hasActiveSession ? (
            <ResumeSessionCard
              memberCount={memberCount}
              billCount={billCount}
              combinedTotal={combinedTotal}
              onResume={onResumeSession}
              onReset={onResetSession}
            />
          ) : (
            <FeatureStepsCard />
          )}
        </main>
      </div>
    );
  },
);

HomeScreen.displayName = "HomeScreen";
