import { useState } from "react";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import "./NavigationLanguageToggle.css";

export default function NavigationLanguageToggle({ className = "" }: { className?: string }) {
  const { language, switchLanguage } = useLanguage();
  const [pointerSelection, setPointerSelection] = useState<Language | null>(null);

  return (
    <div
      data-language-selector="native"
      data-language-toggle="navigation"
      data-language={language}
      data-motion={pointerSelection === language ? "pointer" : "instant"}
      role="group"
      aria-label={language === "es" ? "Idioma del sitio" : "Website language"}
      lang={language}
      translate="no"
      className={`notranslate navigation-language-toggle ${className}`}
      onKeyDownCapture={() => setPointerSelection(null)}
      onBlurCapture={() => setPointerSelection(null)}
    >
      <span
        data-language-thumb=""
        aria-hidden="true"
        onTransitionEnd={() => setPointerSelection(null)}
      />
      {([{ value: "en", label: "English" }, { value: "es", label: "Español" }] as const).map(option => (
        <button
          key={option.value}
          type="button"
          lang={option.value}
          aria-pressed={language === option.value}
          onClick={event => {
            // Keyboard and assistive-technology clicks have detail 0: update instantly.
            setPointerSelection(event.detail > 0 ? option.value : null);
            switchLanguage(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
