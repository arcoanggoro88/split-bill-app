import { Language } from "../types/bill.types";

export const SUPPORTED_LANGUAGES: ReadonlyArray<{
  code: Language;
  label: string;
}> = [
  { code: "id", label: "ID" },
  { code: "en", label: "EN" },
] as const;
