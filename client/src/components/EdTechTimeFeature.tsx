import { ArrowUpRight, BookOpen, CalendarCheck, ChartNoAxesCombined, Clock3, LockKeyhole, NotebookPen } from "lucide-react";

export const EDTECH_TIME_TRACKER_URL = "https://uni1track-lvxubkon.manus.space";

const copy = {
  en: {
    eyebrow: "Featured for 2027",
    title: "UniversalOne EdTech Time — 2027",
    tagline: "Make every learning minute count.",
    description: "Students organize their 90-minute daily EdTech block across Science, Math, Reading, Typing, Coding, and Languages. They record minutes and learning notes each day, submit a weekly activity card, and view their progress with a bilingual English–Spanish weekly time-allocation chart.",
    action: "Open Student Tracker",
    newTab: "Opens in a new tab",
    account: "Sign in with your student tracker account. This separate portal manages its own accounts and activity records.",
    block: "Your daily EdTech block",
    minutes: "90 minutes",
    subjectsLabel: "Six learning subjects",
    subjects: ["Science", "Math", "Reading", "Typing", "Coding", "Languages"],
    steps: [
      { title: "Record your day", description: "Log minutes and learning notes for each subject." },
      { title: "Submit your week", description: "Send a weekly activity card and revisit submission history." },
      { title: "See your allocation", description: "Review a weekly time-allocation chart in English or Spanish." },
    ],
  },
  es: {
    eyebrow: "Destacado para 2027",
    title: "UniversalOne EdTech Time — 2027",
    tagline: "Cada minuto de aprendizaje cuenta.",
    description: "Los estudiantes organizan su bloque diario de tecnología educativa de 90 minutos entre Ciencias, Matemáticas, Lectura, Mecanografía, Programación e Idiomas. Registran minutos y notas cada día, envían una tarjeta semanal y visualizan su progreso con un gráfico semanal bilingüe en inglés y español.",
    action: "Abrir el registro del estudiante",
    newTab: "Se abre en una pestaña nueva",
    account: "Inicia sesión con tu cuenta del registro del estudiante. Este portal independiente gestiona sus propias cuentas y registros de actividad.",
    block: "Tu bloque diario de tecnología educativa",
    minutes: "90 minutos",
    subjectsLabel: "Seis materias de aprendizaje",
    subjects: ["Ciencias", "Matemáticas", "Lectura", "Mecanografía", "Programación", "Idiomas"],
    steps: [
      { title: "Registra tu día", description: "Anota minutos y notas de aprendizaje por materia." },
      { title: "Envía tu semana", description: "Entrega una tarjeta semanal y consulta el historial de envíos." },
      { title: "Visualiza la distribución", description: "Consulta un gráfico semanal del tiempo en inglés o español." },
    ],
  },
} as const;

const stepIcons = [NotebookPen, CalendarCheck, ChartNoAxesCombined];

export default function EdTechTimeFeature({ isSpanish }: { isSpanish: boolean }) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];

  return (
    <section id="edtech-time-2027" data-edtech-time-feature aria-labelledby="edtech-time-title" lang={language} translate="no" className="notranslate mx-auto mt-8 max-w-7xl scroll-mt-28 px-4 sm:px-6">
      <div className="grid min-w-0 overflow-hidden rounded-3xl border border-emerald-900/15 bg-white shadow-sm lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="min-w-0 p-6 sm:p-8 lg:p-10">
          <p className="inline-flex min-h-8 items-center gap-2 rounded-full bg-[#eaf1df] px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-emerald-900"><BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />{text.eyebrow}</p>
          <h2 id="edtech-time-title" className="mt-5 break-words text-3xl font-black leading-tight tracking-tight text-emerald-950 sm:text-4xl">{text.title}</h2>
          <p className="mt-4 text-xl font-bold leading-snug text-emerald-800">{text.tagline}</p>
          <p className="mt-4 text-base leading-7 text-emerald-950/80">{text.description}</p>
          <a href={EDTECH_TIME_TRACKER_URL} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-emerald-800 px-5 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 motion-reduce:transition-none sm:w-auto">
            <span>{text.action}</span><ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" /><span className="sr-only"> ({text.newTab})</span>
          </a>
          <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-emerald-950/75"><LockKeyhole className="mt-1 h-4 w-4 shrink-0 text-emerald-800" aria-hidden="true" /><span>{text.account}</span></p>
        </div>
        <div className="min-w-0 border-t border-emerald-900/10 bg-[#eaf1df] p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
          <div className="flex items-start gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-emerald-800"><Clock3 className="h-6 w-6" aria-hidden="true" /></span><div><p className="text-xs font-bold uppercase leading-5 tracking-[.1em] text-emerald-800">{text.block}</p><p className="mt-1 text-3xl font-black leading-tight text-emerald-950">{text.minutes}</p></div></div>
          <ul aria-label={text.subjectsLabel} className="mt-5 flex flex-wrap gap-2">{text.subjects.map(subject => <li key={subject} className="max-w-full rounded-xl border border-emerald-900/10 bg-white/80 px-3 py-2.5 text-sm font-semibold leading-5 text-emerald-950">{subject}</li>)}</ul>
          <ol className="mt-6 space-y-5">{text.steps.map((step, index) => {
            const Icon = stepIcons[index];
            return <li key={step.title} className="flex items-start gap-3"><Icon className="mt-1 h-5 w-5 shrink-0 text-emerald-800" aria-hidden="true" /><div><h3 className="text-sm font-bold text-emerald-950">{step.title}</h3><p className="mt-1 text-sm leading-6 text-emerald-950/75">{step.description}</p></div></li>;
          })}</ol>
        </div>
      </div>
    </section>
  );
}
