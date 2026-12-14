import { Language } from "../../shared/types/bill.types";
import { EN_TRANSLATIONS } from "./en";
import { ID_TRANSLATIONS } from "./id";
import { Translations } from "./types";

export type { Translations } from "./types";

export const DICTIONARY: Record<Language, Translations> = {
  id: ID_TRANSLATIONS,
  en: EN_TRANSLATIONS,
};

export function parseLanguage(value?: string | null): Language {
  return value === "en" ? "en" : "id";
}
