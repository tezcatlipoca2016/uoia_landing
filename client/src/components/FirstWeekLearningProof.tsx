import { ArrowRight, BarChart3, BookOpenCheck, BrainCircuit, LockKeyhole, Sparkles } from "lucide-react";
import { Link } from "wouter";

type FirstWeekLearningProofProps = {
  isSpanish: boolean;
};

export default function FirstWeekLearningProof({ isSpanish }: FirstWeekLearningProofProps) {
  const copy = isSpanish
    ? {
        eyebrow: "PRIMERA SEMANA DE CLASES · DATOS REALES",
        title: "Así se ve la educación individualizada.",
        body: "Durante la primera semana, dos grupos activos de lectura ya mostraron señales concretas que los educadores pueden usar para planear el siguiente bloque de aprendizaje.",
        metrics: [
          { value: "8", label: "estudiantes activos", icon: BrainCircuit },
          { value: "824", label: "puntos de conocimiento", icon: Sparkles },
          { value: "56", label: "quizzes completados", icon: BookOpenCheck },
          { value: "113L–277L", label: "indicadores promedio de Lexile por grupo", icon: BarChart3 },
        ],
        spotlight: "Dos grupos de lectura · 2 promedios de grupo · una conversación más clara sobre el siguiente paso de cada estudiante.",
        panelTitle: "No esperamos hasta el final del trimestre para entender el aprendizaje.",
        panelBody: "La práctica adaptativa, las evaluaciones breves y el acompañamiento humano crean una señal temprana. Esa señal ayuda a los educadores a decidir qué reforzar, qué acelerar y dónde profundizar con cada estudiante.",
        privacyTitle: "Datos de primera semana, con privacidad protegida",
        privacy: "Este resumen reúne métricas de plataforma por grupo. No publicamos nombres, filas de roster, calificaciones individuales ni resultados identificables de estudiantes.",
        cta: "Explora la experiencia UOIA",
        source: "Resumen agregado de las dos capturas de lectura proporcionadas por la academia; primera semana de clases.",
      }
    : {
        eyebrow: "FIRST WEEK OF SCHOOL · REAL DATA",
        title: "This is what individualized education looks like.",
        body: "In the first week, two active reading groups already generated concrete learning signals that educators can use to plan each student’s next learning block.",
        metrics: [
          { value: "8", label: "active learners", icon: BrainCircuit },
          { value: "824", label: "knowledge points", icon: Sparkles },
          { value: "56", label: "completed quizzes", icon: BookOpenCheck },
          { value: "113L–277L", label: "current group-average Lexile indicators", icon: BarChart3 },
        ],
        spotlight: "Two reading groups · two group averages · one clearer conversation about each learner’s next step.",
        panelTitle: "We do not wait until the end of a term to understand learning.",
        panelBody: "Adaptive practice, short assessments, and human coaching create an early signal. That signal helps educators decide what to reinforce, what to accelerate, and where to go deeper with each learner.",
        privacyTitle: "First-week evidence, privacy protected",
        privacy: "This summary combines platform metrics by group. We do not publish names, roster rows, individual grades, or identifiable student results.",
        cta: "Explore the UOIA experience",
        source: "Aggregate summary of the two reading snapshots supplied by the academy; first week of school.",
      };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-950 to-teal-950 py-20 text-white sm:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_30%,rgba(250,204,21,0.20),transparent_28%),radial-gradient(circle_at_85%_65%,rgba(20,184,166,0.22),transparent_32%)]" />
      <div className="container relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-300/10 px-4 py-2 text-xs font-black tracking-[0.16em] text-amber-100"><Sparkles className="h-4 w-4" />{copy.eyebrow}</p>
          <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">{copy.title}</h2>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">{copy.body}</p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.metrics.map(({ value, label, icon: Icon }) => <article key={label} className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-xl backdrop-blur-sm"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950"><Icon className="h-5 w-5" /></span><p className="mt-5 text-3xl font-black tracking-tight text-white">{value}</p><p className="mt-1 text-sm font-bold leading-snug text-slate-200">{label}</p></article>)}
        </div>

        <div className="mt-6 rounded-3xl border border-teal-300/25 bg-teal-300/10 px-6 py-5 text-center text-base font-black leading-relaxed text-teal-50 shadow-lg sm:px-10">{copy.spotlight}</div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
          <article className="rounded-3xl border border-white/15 bg-slate-900/45 p-7 sm:p-8"><h3 className="text-2xl font-black">{copy.panelTitle}</h3><p className="mt-4 max-w-2xl leading-relaxed text-slate-200">{copy.panelBody}</p><Link href="/apply" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-black text-slate-950 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-amber-50 active:scale-[0.98]">{copy.cta}<ArrowRight className="h-4 w-4" /></Link></article>
          <aside className="rounded-3xl border border-amber-200/25 bg-amber-300/10 p-7 sm:p-8"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-300 text-slate-950"><LockKeyhole className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-black text-amber-100">{copy.privacyTitle}</h3><p className="mt-3 text-sm leading-relaxed text-amber-50">{copy.privacy}</p><p className="mt-6 border-t border-white/15 pt-4 text-xs font-semibold leading-relaxed text-slate-300">{copy.source}</p></aside>
        </div>
      </div>
    </section>
  );
}
