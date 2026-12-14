"use client";

import React from "react";
import { AppScreen, WizardStep } from "@/shared/types/bill.types";
import { PageTransition } from "../PageTransition";
import { WizardHeader } from "./components";

interface WizardLayoutTemplateProps {
  screen: AppScreen;
  direction: 1 | -1;
  currentStep: WizardStep;
  title: string;
  subtitle: string;
  maxReachableStep: number;
  compactTotal?: string;
  onSelectStep: (step: WizardStep) => void;
  children: React.ReactNode;
}

/**
 * Shared wizard page template combining sticky header navigation and animated step body.
 */
export const WizardLayoutTemplate: React.FC<WizardLayoutTemplateProps> =
  React.memo(
    ({
      screen,
      direction,
      currentStep,
      title,
      subtitle,
      maxReachableStep,
      compactTotal,
      onSelectStep,
      children,
    }) => {
      return (
        <div className="flex-1 flex flex-col">
          <WizardHeader
            currentStep={currentStep}
            title={title}
            subtitle={subtitle}
            onSelectStep={onSelectStep}
            maxReachableStep={maxReachableStep}
            compactTotal={compactTotal}
          />
          <main className="flex-1 flex flex-col overflow-x-clip">
            <PageTransition
              key={screen}
              stepKey={screen}
              direction={direction}
            >
              {children}
            </PageTransition>
          </main>
        </div>
      );
    },
  );

WizardLayoutTemplate.displayName = "WizardLayoutTemplate";
