import { useEffect } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function GapYearUnavailableContent({ isSpanish }: { isSpanish: boolean }) {
  return (
    <main lang={isSpanish ? "es" : "en"} translate="no" className="notranslate min-h-screen bg-[#f8f5ec] px-6 py-24 text-emerald-950">
      <div className="mx-auto max-w-xl">
        <p className="text-xs font-bold uppercase tracking-widest">Universal One International Academy</p>
        <h1 className="mt-8 text-4xl font-black leading-tight">{isSpanish ? "Página temporalmente no disponible" : "Page temporarily unavailable"}</h1>
        <p className="mt-5 text-lg leading-8">{isSpanish ? "Esta página está fuera de línea hasta nuevo aviso." : "This page is offline until further notice."}</p>
        <nav aria-label={isSpanish ? "Enlaces del sitio" : "Website links"} className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">{isSpanish ? "Inicio de la Academia" : "Academy home"}</Link>
          <Link href="/contact" className="rounded-xl border border-emerald-800 bg-white px-5 py-3 font-bold text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">{isSpanish ? "Contacto" : "Contact"}</Link>
        </nav>
      </div>
    </main>
  );
}

export default function GapYearUnavailable() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${isSpanish ? "Página temporalmente no disponible" : "Page temporarily unavailable"} | Universal One`;
    const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousContent = existing?.getAttribute("content");
    const robots = existing ?? document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    if (!existing) document.head.appendChild(robots);
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
      if (!existing) robots.remove();
      else if (previousContent === null || previousContent === undefined) robots.removeAttribute("content");
      else robots.setAttribute("content", previousContent);
    };
  }, [isSpanish]);
  return <GapYearUnavailableContent isSpanish={isSpanish} />;
}
