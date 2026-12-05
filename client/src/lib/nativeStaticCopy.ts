import { useLanguage, type Language } from "@/contexts/LanguageContext";
import spanishCopy from "./nativeSpanishCopy.json";

/** Fixed editorial UI copy only. Never translate or transmit user-entered data. */
export const nativeSpanishCopy: Readonly<Record<string, string>> = spanishCopy;

export function localizeStaticCopy(source: string | undefined, language: Language): string {
  if (!source) return "";
  if (language !== "es") return source;
  const trimmed = source.trim();
  if (!Object.prototype.hasOwnProperty.call(nativeSpanishCopy, trimmed)) return source;
  const leading = source.match(/^\s*/)?.[0] ?? "";
  const trailing = source.match(/\s*$/)?.[0] ?? "";
  return `${leading}${nativeSpanishCopy[trimmed]}${trailing}`;
}

export function useNativeStaticCopy() {
  const { language } = useLanguage();
  return (source: string | undefined) => localizeStaticCopy(source, language);
}
