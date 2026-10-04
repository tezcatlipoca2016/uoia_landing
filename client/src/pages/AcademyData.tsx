import Footer from "@/components/Footer";
import MonthlyEvidenceVisuals from "@/components/MonthlyEvidenceVisuals";
import NavBar from "@/components/NavBar";
import ParentResourcesCard, { PARENT_RESOURCES } from "@/components/ParentResourcesCard";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight, BarChart3, CalendarDays, CheckCircle2, Download, FileText, LockKeyhole, Sparkles } from "lucide-react";

const reports = [
  {
    month: "September",
    spanishMonth: "Septiembre",
    year: "2026",
    status: "Published",
    spanishStatus: "Publicado",
    en: PARENT_RESOURCES.septemberEvidenceEnglish,
    es: PARENT_RESOURCES.septemberEvidenceSpanish,
  },
  {
    month: "October",
    spanishMonth: "Octubre",
    year: "2026",
    status: "Verifying",
    spanishStatus: "En verificación",
  },
  {
    month: "November",
    spanishMonth: "Noviembre",
    year: "2026",
    status: "Planned",
    spanishStatus: "Planeado",
  },
] as const;

export default function AcademyData() {
  const { language } = useLanguage();
  const spanish = language === "es";
  const copy = spanish
    ? {
        eyebrow: "Evidencia académica UOIA",
        title: "Datos que las familias pueden revisar, con el contexto correcto.",
        lead: "Publicamos resúmenes mensuales agregados una vez que el periodo, las fuentes y las definiciones han sido revisados. Los resultados individuales pertenecen a conversaciones privadas con cada familia.",
        summaryTitle: "Septiembre 2026 · primer informe público",
        summaryBody: "Matemáticas, lectura, idiomas y ciudadanía digital: una referencia compartida para entender la práctica, hacer mejores preguntas y elegir el siguiente paso.",
        metrics: [
          { value: "29", label: "estudiantes activos de matemáticas" },
          { value: "6.506", label: "preguntas de matemáticas intentadas" },
          { value: "82,3%", label: "precisión general en matemáticas" },
          { value: "77", label: "pruebas LIOTA ReadTheory en la ventana del informe" },
        ],
        englishReport: "Informe en inglés",
        spanishReport: "Informe en español",
        download: "Descargar PDF",
        standardTitle: "Nuestro estándar de publicación",
        standard: "Cada informe público identifica su periodo, fuente y alcance. No combinamos ventanas distintas ni usamos actividad de plataforma como una calificación final.",
        privacyTitle: "Privacidad protegida",
        privacy: "No publicamos nombres, alias, filas de matrícula, historiales individuales, calificaciones individuales ni datos que identifiquen a un estudiante.",
        calendarTitle: "Calendario de informes",
        calendarBody: "Los meses posteriores solo aparecen como publicados cuando su información ha sido validada. Así las familias pueden distinguir una actualización confirmada de una que todavía está en revisión.",
        resourceTitle: "Más recursos para tu familia",
        resourceBody: "El media kit, la presentación y la guía de nuevas familias también reúnen los materiales para preparar una visita o una conversación con Admisiones.",
        visit: "Agenda una visita",
        academy: "Conoce la Academia de IA",
        source: "Base de fuentes: Informe Familiar de Progreso de Universal One · Septiembre 2026. La versión pública conserva únicamente cifras agregadas y advertencias de reporte apropiadas para compartir.",
      }
    : {
        eyebrow: "UOIA academic evidence",
        title: "Data families can review—with the right context.",
        lead: "We publish aggregate monthly summaries only after the reporting period, source coverage, and definitions have been reviewed. Individual learner results belong in private conversations with each family.",
        summaryTitle: "September 2026 · first public report",
        summaryBody: "Math, reading, languages, and digital citizenship: a shared reference for understanding practice, asking better questions, and choosing the next step.",
        metrics: [
          { value: "29", label: "active math learners" },
          { value: "6,506", label: "math questions attempted" },
          { value: "82.3%", label: "academy-wide math accuracy" },
          { value: "77", label: "LIOTA ReadTheory quizzes in the report window" },
        ],
        englishReport: "English report",
        spanishReport: "Spanish report",
        download: "Download PDF",
        standardTitle: "Our publishing standard",
        standard: "Each public report identifies its period, source, and scope. We do not combine different reporting windows or treat platform activity as a final grade.",
        privacyTitle: "Privacy protected",
        privacy: "We do not publish names, aliases, roster rows, individual histories, individual grades, or data that could identify a learner.",
        calendarTitle: "Reporting calendar",
        calendarBody: "Later months appear as published only after their information is validated. This helps families distinguish a confirmed update from one still under review.",
        resourceTitle: "More resources for your family",
        resourceBody: "The media kit, presentation, and new family guide also bring together the materials to prepare for a visit or an Admissions conversation.",
        visit: "Schedule a visit",
        academy: "Explore the AI Academy",
        source: "Source basis: Universal One Family Progress Report · September 2026. The public edition retains only aggregate figures and reporting cautions appropriate to share.",
      };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <NavBar />
      <main className="pt-20">
        <section className="relative overflow-hidden bg-slate-950 px-4 py-20 text-white sm:py-24">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_15%,rgba(45,212,191,.25),transparent_28%),radial-gradient(circle_at_90%_20%,rgba(96,165,250,.22),transparent_25%),radial-gradient(circle_at_65%_92%,rgba(250,204,21,.16),transparent_28%)]" />
          <div className="container relative grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-teal-200/30 bg-teal-300/10 px-4 py-2 text-xs font-black uppercase tracking-[.16em] text-teal-100"><BarChart3 className="h-4 w-4" /> {copy.eyebrow}</p>
              <h1 className="mt-6 max-w-4xl text-4xl font-black leading-[1.03] tracking-tight sm:text-5xl lg:text-6xl">{copy.title}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-200">{copy.lead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#september-2026"><Button className="h-12 bg-lime-300 px-6 font-black text-slate-950 hover:bg-lime-200">{copy.summaryTitle}<ArrowRight className="ml-2 h-4 w-4" /></Button></a>
                <a href="/schedule-visit"><Button variant="outline" className="h-12 border-white/35 bg-white/5 px-6 font-black text-white hover:bg-white/15 hover:text-white">{copy.visit}</Button></a>
              </div>
            </div>
            <aside className="rounded-[2rem] border border-white/15 bg-white/[.08] p-7 shadow-2xl backdrop-blur-sm">
              <Sparkles className="h-8 w-8 text-lime-300" />
              <h2 className="mt-4 text-2xl font-black">{spanish ? "Un informe útil no es una promesa." : "A useful report is not a promise."}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-200">{spanish ? "La evidencia sirve para conversar, ajustar la práctica y acompañar al estudiante. No reemplaza una revisión individual con el equipo académico." : "Evidence supports a conversation, adjusts practice, and helps a learner. It does not replace an individual review with the academic team."}</p>
            </aside>
          </div>
        </section>

        <section id="september-2026" className="container scroll-mt-24 py-16 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[.16em] text-teal-700">{copy.summaryTitle}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{spanish ? "La primera señal agregada del año escolar." : "The first aggregate signal of the school year."}</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">{copy.summaryBody}</p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.metrics.map((metric, index) => (
              <article key={metric.label} className={`rounded-3xl border p-6 shadow-sm ${index === 0 ? "border-teal-200 bg-teal-50" : "border-slate-200 bg-white"}`}>
                <p className="text-4xl font-black tracking-tight text-slate-950">{metric.value}</p>
                <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{metric.label}</p>
              </article>
            ))}
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <a href={PARENT_RESOURCES.septemberEvidenceEnglish} target="_blank" rel="noreferrer" className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2">
              <div className="flex items-start justify-between gap-4"><FileText className="h-8 w-8 text-teal-700" /><Download className="h-5 w-5 text-teal-700 transition group-hover:translate-y-0.5" /></div>
              <h3 className="mt-6 text-xl font-black text-slate-950">{copy.englishReport}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{spanish ? "Edición pública agregada de septiembre de 2026." : "Public aggregate edition for September 2026."}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-black text-teal-700">{copy.download}<ArrowRight className="h-4 w-4" /></span>
            </a>
            <a href={PARENT_RESOURCES.septemberEvidenceSpanish} target="_blank" rel="noreferrer" className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2">
              <div className="flex items-start justify-between gap-4"><FileText className="h-8 w-8 text-violet-700" /><Download className="h-5 w-5 text-violet-700 transition group-hover:translate-y-0.5" /></div>
              <h3 className="mt-6 text-xl font-black text-slate-950">{copy.spanishReport}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{spanish ? "Edición pública agregada de septiembre de 2026." : "Public aggregate edition for September 2026."}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-black text-violet-700">{copy.download}<ArrowRight className="h-4 w-4" /></span>
            </a>
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-500">{copy.source}</p>
        </section>

        <MonthlyEvidenceVisuals />

        <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
          <div className="container grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.16em] text-teal-700"><CalendarDays className="h-4 w-4" /> {copy.calendarTitle}</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">{spanish ? "Actualizaciones claras, no números apurados." : "Clear updates, not rushed numbers."}</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{copy.calendarBody}</p>
              <div className="mt-7 space-y-3">
                {reports.map((report, index) => (
                  <div key={report.month} className={`flex items-center justify-between gap-5 rounded-2xl border px-5 py-4 ${index === 0 ? "border-teal-200 bg-teal-50" : "border-slate-200 bg-slate-50"}`}>
                    <div><p className="font-black text-slate-950">{spanish ? report.spanishMonth : report.month} {report.year}</p><p className="mt-1 text-xs text-slate-600">{index === 0 ? (spanish ? "Informe público agregado disponible" : "Public aggregate brief available") : (spanish ? "Se añade al validar el periodo" : "Added after the period is validated")}</p></div>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-black ${index === 0 ? "bg-teal-600 text-white" : "bg-slate-200 text-slate-700"}`}>{spanish ? report.spanishStatus : report.status}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid content-start gap-5">
              <article className="rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-7"><CheckCircle2 className="h-7 w-7 text-teal-700" /><h3 className="mt-4 text-xl font-black text-slate-950">{copy.standardTitle}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{copy.standard}</p></article>
              <article className="rounded-3xl border border-amber-100 bg-amber-50 p-7"><LockKeyhole className="h-7 w-7 text-amber-700" /><h3 className="mt-4 text-xl font-black text-slate-950">{copy.privacyTitle}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{copy.privacy}</p></article>
            </div>
          </div>
        </section>

        <section className="container py-16 sm:py-20">
          <div className="max-w-3xl"><p className="text-xs font-black uppercase tracking-[.16em] text-teal-700">{copy.resourceTitle}</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">{spanish ? "Información clara para una conversación familiar mejor preparada." : "Clear information for a better-prepared family conversation."}</h2><p className="mt-4 text-base leading-7 text-slate-600">{copy.resourceBody}</p></div>
          <ParentResourcesCard className="mt-8" />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><a href="/schedule-visit"><Button className="h-12 bg-teal-700 px-6 font-black hover:bg-teal-800">{copy.visit}<ArrowRight className="ml-2 h-4 w-4" /></Button></a><a href="/ai-academy"><Button variant="outline" className="h-12 border-slate-300 px-6 font-black text-slate-800 hover:bg-slate-100">{copy.academy}</Button></a></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
