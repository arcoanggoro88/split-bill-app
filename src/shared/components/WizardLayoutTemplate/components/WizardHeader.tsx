"use client";

import React from "react";
import { Check, ChevronRight } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { WizardStep } from "@/shared/types/bill.types";
import { Navbar } from "../../Navbar";

interface WizardHeaderProps {
  currentStep: WizardStep;
  title: string;
  subtitle: string;
  onSelectStep?: (step: WizardStep) => void;
  maxReachableStep: number;
  compactTotal?: string;
}

/**
 * Static solid flat fintech rounded-bottom header organism for Wizard Steps 1-3.
 */
export const WizardHeader: React.FC<WizardHeaderProps> = React.memo(
  ({
    currentStep,
    title,
    subtitle,
    onSelectStep,
    maxReachableStep,
    compactTotal,
  }) => {
    const { t } = useLanguage();

    const steps: ReadonlyArray<{ step: WizardStep; label: string }> = [
      { step: 1, label: t.steps.members },
      { step: 2, label: t.steps.bills },
      { step: 3, label: t.steps.payment },
    ];

    const handleStepClick = (target: WizardStep) => {
      if (!onSelectStep) return;
      if (target <= maxReachableStep && target !== currentStep) {
        onSelectStep(target);
      }
    };

    return (
      <div className="bg-orange-600 text-white rounded-b-[24px] px-4 pt-2.5 pb-4 shrink-0">
        <Navbar variant="onBrand" />

        <nav
          aria-label="Progress"
          className="mt-2.5 flex items-center gap-0.5 sm:gap-1"
        >
          {steps.map(({ step, label }, index) => {
            const isActive = step === currentStep;
            const isCompleted = step < currentStep;
            const isClickable =
              step <= maxReachableStep && step !== currentStep;

            return (
              <React.Fragment key={step}>
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => handleStepClick(step)}
                  aria-current={isActive ? "step" : undefined}
                  className={`flex-1 min-w-0 min-h-[38px] px-1.5 sm:px-2.5 rounded-2xl flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? "bg-white text-orange-700"
                      : isCompleted
                        ? "bg-white/20 text-white hover:bg-white/25 cursor-pointer"
                        : isClickable
                          ? "bg-white/10 text-orange-100 hover:bg-white/20 cursor-pointer"
                          : "bg-white/10 text-orange-100/80 cursor-default"
                  }`}
                >
                  <span
                    className={`size-4 sm:size-5 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-orange-100 text-orange-700"
                        : isCompleted
                          ? "bg-white text-orange-700"
                          : "bg-white/15 text-orange-100"
                    }`}
                  >
                    {isCompleted ? (
                      <Check
                        className="size-2.5 sm:size-3"
                        strokeWidth={2.5}
                      />
                    ) : (
                      step
                    )}
                  </span>
                  <span>{label}</span>
                </button>

                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`flex items-center shrink-0 ${
                      step < currentStep ? "text-white" : "text-orange-200/75"
                    }`}
                  >
                    <span className="w-1.5 sm:w-2.5 border-b-2 border-dotted border-current" />
                    <ChevronRight
                      className="size-3 sm:size-3.5 -ml-1"
                      strokeWidth={2.5}
                    />
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="mt-3 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-orange-100">
              {t.steps.stepOf(currentStep, 3)}
            </p>
            {compactTotal && (
              <div className="px-2.5 py-0.5 rounded-full bg-white/15 inline-flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-100">
                  {t.splitCalculator.computedTotalLabel}
                </span>
                <span className="text-xs font-bold tabular-nums text-white">
                  {compactTotal}
                </span>
              </div>
            )}
          </div>

          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white leading-snug">
            {title}
          </h1>
          <p className="text-xs text-orange-100 leading-relaxed">{subtitle}</p>
        </div>
      </div>
    );
  },
);

WizardHeader.displayName = "WizardHeader";
