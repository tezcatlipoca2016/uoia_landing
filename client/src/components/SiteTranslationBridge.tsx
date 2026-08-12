import { useLanguage } from "@/contexts/LanguageContext";
import { useEffect, useRef } from "react";

const SCRIPT_ID = "uoia-google-translate";
const SOURCE_LANGUAGE = "en";

function setTranslateCookie(targetLanguage: string) {
  const value = `/${SOURCE_LANGUAGE}/${targetLanguage}`;
  document.cookie = `googtrans=${value}; path=/; SameSite=Lax`;
}

function setGoogleTranslateLanguage(targetLanguage: "en" | "es") {
  setTranslateCookie(targetLanguage);
  const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
  if (!select) return false;

  select.value = targetLanguage === "en" ? "" : targetLanguage;
  select.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

/**
 * Bridges the existing UOIA language setting to a page-level translator for
 * public content that has not yet been moved into native translation keys.
 * Private admin/CMS routes intentionally do not mount this component.
 */
export default function SiteTranslationBridge() {
  const { language } = useLanguage();
  const retryTimer = useRef<number | undefined>(undefined);
  const languageRef = useRef(language);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    (window as typeof window & { googleTranslateElementInit?: () => void }).googleTranslateElementInit = () => {
      const google = (window as typeof window & { google?: any }).google;
      if (!google?.translate?.TranslateElement) return;
      new google.translate.TranslateElement(
        {
          pageLanguage: SOURCE_LANGUAGE,
          includedLanguages: "en,es",
          autoDisplay: false,
          layout: google.translate.TranslateElement.InlineLayout.HORIZONTAL,
        },
        "uoia-google-translate-element",
      );
      window.setTimeout(() => setGoogleTranslateLanguage(languageRef.current), 0);
    };

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;

    let attempts = 0;
    const applyLanguage = () => {
      attempts += 1;
      if (setGoogleTranslateLanguage(language) || attempts >= 25) return;
      retryTimer.current = window.setTimeout(applyLanguage, 120);
    };
    applyLanguage();

    return () => {
      if (retryTimer.current) window.clearTimeout(retryTimer.current);
    };
  }, [language]);

  return <div id="uoia-google-translate-element" className="sr-only" aria-hidden="true" />;
}
