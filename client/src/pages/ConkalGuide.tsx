import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONKAL_GUIDE_URL } from "@shared/conkalGuide";

export default function ConkalGuide() {
  const { language } = useLanguage();
  const isSpanish = language === "es";

  useEffect(() => {
    window.location.replace(CONKAL_GUIDE_URL);
  }, []);

  return <main className="container flex min-h-[50vh] flex-col items-center justify-center gap-4 py-12 text-center" lang={language}>
    <h1 className="text-2xl font-bold">{isSpanish ? "Conkal · Guía para familias" : "Conkal · Family Guide"}</h1>
    <p role="status">{isSpanish ? "Abriendo la guía en español…" : "Opening the Spanish-language guide…"}</p>
    <a href={CONKAL_GUIDE_URL} referrerPolicy="no-referrer" className="inline-flex min-h-11 items-center underline underline-offset-4">{isSpanish ? "Abrir la guía en español" : "Open the guide in Spanish"}</a>
    <a href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">{isSpanish ? "Volver al sitio de la academia" : "Return to the academy website"}</a>
  </main>;
}
