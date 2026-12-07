import { Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import NavigationLanguageToggle from "./NavigationLanguageToggle";

export default function LanguageSwitcher({ className = "", variant = "standalone" }: { className?: string; variant?: "standalone" | "navigation" }) {
  const { language, switchLanguage } = useLanguage();
  if (variant === "navigation") return <NavigationLanguageToggle className={className} />;
  return (
    <div data-language-selector="native" role="group" aria-label={language === "es" ? "Idioma del sitio" : "Website language"} translate="no" className={`notranslate inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/20 bg-white/5 p-1 ${className}`}>
      <Globe className="mx-1 h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
      {([{ value: "en", label: "English" }, { value: "es", label: "Español" }] as const).map(option => (
        <button key={option.value} type="button" lang={option.value} aria-pressed={language === option.value} onClick={() => switchLanguage(option.value)} className={`min-h-9 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${language === option.value ? "bg-teal-400 text-slate-950 shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
