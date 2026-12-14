"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  LANG_COOKIE_KEY,
  LANG_STORAGE_KEY,
} from "../../shared/constants/storage";
import { Language } from "../../shared/types/bill.types";
import { DICTIONARY, parseLanguage, Translations } from "../i18n";

export type { Translations } from "../i18n";
export { DICTIONARY } from "../i18n";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(fallback: Language): Language {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "id" || saved === "en") {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return fallback;
}

function persistLanguageCookie(lang: Language): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${LANG_COOKIE_KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie errors in restricted environments
  }
}

export const LanguageProvider: React.FC<{
  initialLanguage?: Language;
  children: React.ReactNode;
}> = ({ initialLanguage = "id", children }) => {
  const [language, setLanguageState] = useState<Language>(() =>
    parseLanguage(initialLanguage),
  );

  useEffect(() => {
    const saved = readInitialLanguage(initialLanguage);
    if (saved !== language) {
      setLanguageState(saved);
      persistLanguageCookie(saved);
    }
    // Synchronize localStorage preference on mount without re-running on toggles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    const normalized = parseLanguage(lang);
    setLanguageState(normalized);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    }
    persistLanguageCookie(normalized);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: DICTIONARY[language],
    }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
