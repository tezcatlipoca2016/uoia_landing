import { ExternalLink, ImageIcon, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const visualReports = [
  {
    id: "khan",
    image: "/manus-storage/khan-academy-september-2026_66e7df32.jpg",
    source: "Khan Academy",
    englishTitle: "Math course map · 2026–2027",
    spanishTitle: "Mapa del curso de matemáticas · 2026–2027",
    englishBody: "A visual snapshot of the four course units and 44 catalogued skills in the current math map. Scope shown on screen is not a final mastery record.",
    spanishBody: "Una vista visual de las cuatro unidades y 44 habilidades catalogadas en el mapa actual de matemáticas. El alcance mostrado no es un registro final de dominio.",
  },
  {
    id: "prodigy",
    image: "/manus-storage/prodigy-math-september-2026_5797a143.png",
    source: "Prodigy Math",
    englishTitle: "Math practice by learning group",
    spanishTitle: "Práctica de matemáticas por grupo",
    englishBody: "September aggregate snapshot: 6,506 questions attempted, 5,357 correct, and 82.3% academy-wide accuracy. Group labels represent learning communities, never individual profiles.",
    spanishBody: "Resumen agregado de septiembre: 6.506 preguntas intentadas, 5.357 correctas y 82,3% de precisión en toda la academia. Los nombres de grupo representan comunidades de aprendizaje, nunca perfiles individuales.",
  },
  {
    id: "readtheory",
    image: "/manus-storage/readtheory-september-2026_8b2f1650.png",
    source: "LIOTA ReadTheory",
    englishTitle: "Reading pathways in context",
    spanishTitle: "Rutas de lectura con contexto",
    englishBody: "Group-level reading indicators help families discuss practice and next steps. Individual reading histories remain private to each learner and family.",
    spanishBody: "Los indicadores de lectura por grupo ayudan a las familias a conversar sobre la práctica y los siguientes pasos. Los historiales individuales permanecen privados para cada estudiante y familia.",
  },
  {
    id: "language",
    image: "/manus-storage/language-achievement-september-2026_8c08e5a6.png",
    source: "LIOTA language pathways",
    englishTitle: "Languages, digital citizenship & financial literacy",
    spanishTitle: "Idiomas, ciudadanía digital y educación financiera",
    englishBody: "A program overview of group learning pathways in languages and real-world skills. It is an instructional snapshot, not a learner scorecard.",
    spanishBody: "Una visión general de las rutas de aprendizaje grupal en idiomas y habilidades para la vida. Es una instantánea instructiva, no una tarjeta de calificaciones individual.",
  },
] as const;

export default function MonthlyEvidenceVisuals() {
  const { language } = useLanguage();
  const spanish = language === "es";

  return (
    <section aria-labelledby="september-visual-reports" className="border-y border-cyan-100 bg-gradient-to-b from-sky-50 via-white to-teal-50 py-16 sm:py-20">
      <div className="container">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.16em] text-cyan-800"><ImageIcon className="h-4 w-4" /> {spanish ? "Informe visual · septiembre 2026" : "Visual report · September 2026"}</p>
          <h2 id="september-visual-reports" className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{spanish ? "Los datos del mes, explicados con claridad." : "This month’s evidence, explained clearly."}</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">{spanish ? "Estas tarjetas visuales acompañan el informe público agregado. Muestran contexto de práctica y rutas de aprendizaje; no sustituyen una conversación individual ni muestran resultados identificables." : "These visual cards accompany the public aggregate brief. They show practice context and learning pathways; they do not replace an individual conversation or display identifiable results."}</p>
        </div>

        <div className="mt-9 grid gap-6 sm:grid-cols-2">
          {visualReports.map((report) => (
            <article key={report.id} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl">
              <a href={report.image} target="_blank" rel="noreferrer" className="group relative block aspect-[4/5] overflow-hidden bg-slate-950 focus:outline-none focus:ring-4 focus:ring-cyan-500 focus:ring-offset-2">
                <img src={report.image} alt={spanish ? `${report.spanishTitle}: gráfica de evidencia mensual` : `${report.englishTitle}: monthly evidence graphic`} className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.015]" loading="lazy" />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-slate-950/90 px-3 py-2 text-xs font-black text-white opacity-0 transition group-hover:opacity-100 group-focus:opacity-100"><ExternalLink className="h-3.5 w-3.5" /> {spanish ? "Ver gráfica" : "View graphic"}</span>
              </a>
              <div className="p-6 sm:p-7">
                <p className="text-xs font-black uppercase tracking-[.14em] text-cyan-800">{report.source}</p>
                <h3 className="mt-2 text-xl font-black text-slate-950">{spanish ? report.spanishTitle : report.englishTitle}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{spanish ? report.spanishBody : report.englishBody}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm leading-6 text-teal-950">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
          <p>{spanish ? "Protección de privacidad: estas gráficas se seleccionaron para compartir únicamente datos de grupo o de academia. Los nombres de plataforma se usan solo para identificar el contexto de aprendizaje y no implican respaldo o afiliación." : "Privacy protection: these graphics were selected to share only group- or academy-level data. Platform names identify learning context only and do not imply endorsement or affiliation."}</p>
        </div>
      </div>
    </section>
  );
}
