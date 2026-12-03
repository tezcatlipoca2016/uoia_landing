import { BookOpenCheck, Download, FileText, Presentation, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export const PARENT_RESOURCES = {
  mediaKitEnglish: "/manus-storage/UOIA-Parent-Media-Kit-English-Updated-Locations_2c0e7627.pdf",
  mediaKitSpanish: "/manus-storage/UOIA-Parent-Media-Kit-Spanish-Updated-Locations_96995502.pdf",
  pitchDeckSpanish: "/manus-storage/UOIA-Parent-Pitch-Deck-Spanish-Light_420311b8.pdf",
  pitchDeckSpanishEditable: "/manus-storage/UOIA-Parent-Pitch-Deck-Spanish_8f0e3c9b.pptx",
  septemberEvidenceEnglish: "/manus-storage/UOIA-September-2026-Academy-Evidence-EN_dd8c9deb.pdf",
  septemberEvidenceSpanish: "/manus-storage/UOIA-September-2026-Resumen-Evidencia-ES_03a08758.pdf",
} as const;

type ParentResourcesCardProps = {
  compact?: boolean;
  className?: string;
};

export default function ParentResourcesCard({ compact = false, className = "" }: ParentResourcesCardProps) {
  const { language } = useLanguage();
  const spanish = language === "es";

  const cards = [
    {
      icon: BookOpenCheck,
      title: spanish ? "Guía familiar en español" : "Spanish family guide",
      body: spanish ? "Conoce el modelo, el día escolar y las rutas de tu familia." : "Explore the model, school day, and family pathways.",
      href: PARENT_RESOURCES.mediaKitSpanish,
      action: spanish ? "Descargar PDF" : "Download PDF",
    },
    {
      icon: FileText,
      title: spanish ? "Media kit para familias" : "Parent media kit",
      body: spanish ? "Una versión en inglés para compartir con familiares internacionales." : "An English edition to share with international family members.",
      href: PARENT_RESOURCES.mediaKitEnglish,
      action: spanish ? "Descargar PDF" : "Download PDF",
    },
    {
      icon: Presentation,
      title: spanish ? "Presentación de la Academia" : "Academy presentation",
      body: spanish ? "Mira el resumen visual de la propuesta académica y el acompañamiento." : "View the visual overview of academics and family support.",
      href: PARENT_RESOURCES.pitchDeckSpanish,
      action: spanish ? "Ver presentación" : "View presentation",
    },
    {
      icon: FileText,
      title: spanish ? "Datos académicos · septiembre 2026" : "September 2026 academy data",
      body: spanish ? "Revisa el resumen público con métricas agregadas, contexto y privacidad protegida." : "Review the public summary with aggregate metrics, context, and protected learner privacy.",
      href: spanish ? PARENT_RESOURCES.septemberEvidenceSpanish : PARENT_RESOURCES.septemberEvidenceEnglish,
      action: spanish ? "Descargar informe" : "Download report",
    },
  ];

  return (
    <section className={`rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-emerald-50 ${compact ? "p-5" : "p-6 sm:p-8"} ${className}`} aria-labelledby="parent-resources-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[.16em] text-teal-700"><Sparkles className="h-3.5 w-3.5" /> {spanish ? "Recursos para tu familia" : "Resources for your family"}</p>
          <h2 id="parent-resources-heading" className={`mt-2 font-black text-slate-950 ${compact ? "text-xl" : "text-2xl"}`}>{spanish ? "Lleva información clara a tu conversación familiar." : "Bring clear information into your family conversation."}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{spanish ? "Puedes descargar estos materiales ahora; también se incluyen automáticamente por correo después de solicitar admisión o una visita." : "Download these materials now; they are also automatically emailed after an admissions or visit inquiry."}</p>
        </div>
      </div>

      <div className={`mt-5 grid gap-3 ${compact ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 xl:grid-cols-4"}`}>
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <a key={card.title} href={card.href} target="_blank" rel="noreferrer" className="group rounded-2xl border border-white bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2">
              <Icon className="h-6 w-6 text-teal-700" />
              <h3 className="mt-3 text-sm font-extrabold text-slate-950">{card.title}</h3>
              <p className="mt-1 min-h-10 text-xs leading-5 text-slate-600">{card.body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-teal-700">{card.action} <Download className="h-3.5 w-3.5 transition group-hover:translate-y-0.5" /></span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
