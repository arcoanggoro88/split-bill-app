"use client";

import React, { createContext, useContext } from "react";
import { AppScreen, WizardStep } from "../types/bill.types";

export interface MainNavContextValue {
  currentScreen: AppScreen;
  maxReachableStep: number;
  onGoHome: () => void;
  onSelectStep: (step: WizardStep) => void;
}

const MainNavContext = createContext<MainNavContextValue | null>(null);

interface MainNavProviderProps {
  value: MainNavContextValue;
  children: React.ReactNode;
}

/**
 * Provides top-level navigation destinations (excluding bill-detail sub-screens)
 * to the compact floating navigation button inside FloatingActionDock.
 */
export const MainNavProvider: React.FC<MainNavProviderProps> = ({
  value,
  children,
}) => {
  return (
    <MainNavContext.Provider value={value}>{children}</MainNavContext.Provider>
  );
};

export function useMainNav(): MainNavContextValue | null {
  return useContext(MainNavContext);
}
