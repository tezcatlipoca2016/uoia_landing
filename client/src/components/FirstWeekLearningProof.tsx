import { ArrowRight, BarChart3, BookOpenCheck, BrainCircuit, CalendarDays, CheckCircle2, LockKeyhole, Sparkles, Target } from "lucide-react";
import { Link } from "wouter";

type FirstWeekLearningProofProps = {
  isSpanish: boolean;
  compact?: boolean;
};

/**
 * Public evidence is deliberately aggregated. The component communicates the
 * family-facing reporting model without publishing a student roster, grades,
 * or any identifiable learner-level data.
 */
export default function FirstWeekLearningProof({ isSpanish, compact = false }: FirstWeekLearningProofProps) {
  const copy = isSpanish
    ? {
        eyebrow: "SEPTIEMBRE 2026 · TABLERO DE EVIDENCIA",
        title: "El aprendizaje de septiembre, con el contexto que las familias merecen.",
        body: "Las familias merecen más que una promesa general. UOIA reúne práctica completada y señales de desempeño por grupo para que educadores y familias puedan conversar con claridad sobre el siguiente paso.",
        metrics: [
          { value: "29", label: "estudiantes activos de matemáticas", icon: BrainCircuit },
          { value: "6,506", label: "preguntas de matemáticas intentadas", icon: Sparkles },
          { value: "82.3%", label: "precisión total de matemáticas", icon: BarChart3 },
          { value: "77", label: "cuestionarios ReadTheory completados", icon: BookOpenCheck },
        ],
        accuracyTitle: "La señal de precisión de matemáticas de septiembre",
        accuracySubtitle: "82.3% de precisión total en 6,506 preguntas de matemáticas intentadas.",
        accuracyContext: "Una lectura agregada de la academia para conversar sobre práctica y próximos pasos; no representa calificaciones ni resultados individuales.",
        accuracyAria: "Precisión total de matemáticas de septiembre: 82.3 por ciento",
        aggregateLabel: "Medida agregada · septiembre de 2026",
        signalTitle: "Septiembre ofrece evidencia útil, no un ranking.",
        signalBody: "Las cifras se explican por grupo y contexto para orientar qué reforzar, qué acelerar y dónde profundizar. Así se vuelve práctico el aprendizaje individualizado.",
        reviewTitle: "Lo que una familia puede revisar con nosotros",
        reviewItems: ["Práctica completada y habilidades trabajadas", "Patrones de precisión y comprensión a nivel de grupo", "El siguiente foco de aprendizaje, explicado con claridad"],
        reportingTitle: "Un lugar para cada reporte mensual",
        reportingBody: "Publicamos solo resúmenes agregados después de verificar los datos. Septiembre abre el tablero; las siguientes actualizaciones se añaden cuando cada periodo queda validado.",
        months: [
          { month: "Septiembre", status: "Publicado", note: "Primera señal agregada" },
          { month: "Octubre", status: "En verificación", note: "Se agrega al cerrar el periodo" },
          { month: "Noviembre", status: "Próximo", note: "Se agrega al cerrar el periodo" },
        ],
        privacyTitle: "Prueba pública, privacidad protegida",
        privacy: "Este tablero reúne métricas de plataforma por grupo. No publicamos nombres, filas de roster, calificaciones individuales ni resultados identificables de estudiantes.",
        cta: "Conoce el modelo académico",
        dataCta: "Ver informe público de septiembre",
        source: "Resumen público agregado de los reportes académicos de septiembre de 2026 de la academia. Las métricas reflejan trabajo de plataforma durante el periodo, no calificaciones individuales.",
      }
    : {
        eyebrow: "SEPTEMBER 2026 · EVIDENCE BOARD",
        title: "September learning, with the context families deserve.",
        body: "Families deserve more than a broad promise. UOIA brings together completed practice and group-level performance signals so educators and families can have a clearer conversation about the next step.",
        metrics: [
          { value: "29", label: "active math learners", icon: BrainCircuit },
          { value: "6,506", label: "math questions attempted", icon: Sparkles },
          { value: "82.3%", label: "overall math accuracy", icon: BarChart3 },
          { value: "77", label: "completed ReadTheory quizzes", icon: BookOpenCheck },
        ],
        accuracyTitle: "September’s math accuracy signal",
        accuracySubtitle: "82.3% overall accuracy across 6,506 math questions attempted.",
        accuracyContext: "An academy-wide aggregate reading to discuss practice and next steps; it does not represent individual grades or student outcomes.",
        accuracyAria: "September overall math accuracy: 82.3 percent",
        aggregateLabel: "Aggregate measure · September 2026",
        signalTitle: "September offers useful evidence—not a ranking.",
        signalBody: "The numbers are explained by group and context to guide what to reinforce, what to accelerate, and where to go deeper. This is how individualized learning becomes practical.",
        reviewTitle: "What a family can review with us",
        reviewItems: ["Completed practice and skills worked", "Group-level accuracy and comprehension patterns", "The next learning focus, explained clearly"],
        reportingTitle: "A place for every monthly report",
        reportingBody: "We publish aggregate summaries only after the data is verified. September opens the board; later updates are added when each reporting period is validated.",
        months: [
          { month: "September", status: "Published", note: "First aggregate signal" },
          { month: "October", status: "Verifying", note: "Added after the period closes" },
          { month: "November", status: "Next", note: "Added after the period closes" },
        ],
        privacyTitle: "Public evidence, privacy protected",
        privacy: "This board combines platform metrics by group. We do not publish names, roster rows, individual grades, or identifiable student results.",
        cta: "Explore the academic model",
        dataCta: "View the September public report",
        source: "Public aggregate summary of the academy’s September 2026 academic reports. Metrics reflect platform work during the period, not individual grades.",
      };

  if (compact) {
    const highlights = isSpanish
      ? {
          eyebrow: "EVIDENCIA ACADÉMICA",
          title: "Septiembre de 2026: el aprendizaje en cifras.",
          period: "Solo septiembre de 2026; estos datos son independientes de los resultados anuales de 2025–2026.",
          modelCta: "Conoce el modelo académico de dos horas",
        }
      : {
          eyebrow: "ACADEMIC HIGHLIGHTS",
          title: "September 2026: learning in numbers.",
          period: "September 2026 only; separate from the 2025–2026 annual results.",
          modelCta: "Explore the two-hour academic model",
        };

    return (
      <section id="september-learning-highlights" aria-labelledby="september-learning-highlights-title" lang={isSpanish ? "es-MX" : "en"} className="bg-[#faf7ef] py-8 text-emerald-950 sm:py-10">
        <div className="container">
          <p className="text-xs font-black tracking-[0.14em] text-emerald-800">{highlights.eyebrow}</p>
          <h2 id="september-learning-highlights-title" className="mt-2 text-2xl font-black leading-tight tracking-tight sm:text-3xl">{highlights.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-emerald-900">{highlights.period}</p>

          <div className="mt-5 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-4">
            {copy.metrics.map(({ value, label, icon: Icon }, index) => (
              <article key={label} className="min-w-0 rounded-2xl border border-emerald-900/15 bg-white/80 p-4">
                <Icon aria-hidden="true" className="h-5 w-5 text-emerald-700" />
                <p className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{value}</p>
                <h3 className="mt-1 text-sm font-semibold leading-snug text-emerald-900">{label}</h3>
                {index === 2 && (
                  <div className="mt-3">
                    <div role="meter" aria-label={copy.accuracyAria} aria-describedby="september-learning-highlights-context" aria-valuemin={0} aria-valuemax={100} aria-valuenow={82.3} aria-valuetext="82.3%" className="h-2 overflow-hidden rounded-full bg-emerald-100">
                      <div aria-hidden="true" className="h-full rounded-full bg-emerald-700" style={{ width: "82.3%" }} />
                    </div>
                    <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-emerald-800"><span>0%</span><span>100%</span></div>
                  </div>
                )}
              </article>
            ))}
          </div>

          <p id="september-learning-highlights-context" className="mt-4 max-w-4xl text-sm leading-relaxed text-emerald-900">{copy.accuracyContext}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/academy-data" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">{copy.dataCta}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></Link>
            <Link href="/ai-academy" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-900/25 px-4 py-2 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">{highlights.modelCta}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="monthly-learning-evidence" className="relative overflow-hidden bg-slate-950 py-20 text-white sm:py-28">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_25%,rgba(45,212,191,0.22),transparent_30%),radial-gradient(circle_at_92%_15%,rgba(250,204,21,0.18),transparent_22%),radial-gradient(circle_at_72%_88%,rgba(99,102,241,0.20),transparent_28%)]" />
      <div className="container relative z-10">
        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-300/35 bg-teal-300/10 px-4 py-2 text-xs font-black tracking-[0.16em] text-teal-100"><CalendarDays className="h-4 w-4" />{copy.eyebrow}</p>
            <h2 className="mt-6 text-4xl font-black leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl">{copy.title}</h2>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{copy.body}</p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {copy.metrics.map(({ value, label, icon: Icon }, index) => (
            <article key={label} className={`relative overflow-hidden rounded-3xl border p-6 shadow-2xl ${index === 0 ? "border-teal-300/35 bg-gradient-to-br from-teal-400 to-cyan-300 text-slate-950" : "border-white/15 bg-white/[0.08] text-white backdrop-blur-sm"}`}>
              <Icon className={`h-6 w-6 ${index === 0 ? "text-slate-950" : "text-teal-200"}`} />
              <p className="mt-9 text-4xl font-black tracking-tight sm:text-5xl">{value}</p>
              <p className={`mt-3 text-sm font-bold leading-snug ${index === 0 ? "text-slate-900" : "text-slate-100"}`}>{label}</p>
            </article>
          ))}
        </div>

        <article className="mt-6 overflow-hidden rounded-[2rem] border border-amber-200/25 bg-gradient-to-r from-amber-300/10 via-slate-900 to-teal-300/10 p-6 shadow-xl shadow-black/15 sm:p-8" aria-labelledby="math-accuracy-title">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-amber-200">{copy.aggregateLabel}</p>
              <h3 id="math-accuracy-title" className="mt-2 text-2xl font-black text-white sm:text-3xl">{copy.accuracyTitle}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">{copy.accuracySubtitle}</p>
            </div>
            <div className="rounded-2xl border border-teal-200/25 bg-slate-950/55 px-4 py-3 text-left sm:text-right">
              <p className="text-3xl font-black tracking-tight text-teal-200 sm:text-4xl">82.3%</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-300">{isSpanish ? "precisión total" : "overall accuracy"}</p>
            </div>
          </div>
          <div className="mt-7" role="progressbar" aria-label={copy.accuracyAria} aria-valuemin={0} aria-valuemax={100} aria-valuenow={82.3} aria-valuetext="82.3%">
            <div className="relative h-5 overflow-hidden rounded-full border border-white/10 bg-slate-950/75 p-1 shadow-inner">
              <div aria-hidden="true" className="h-full rounded-full bg-gradient-to-r from-teal-400 via-cyan-300 to-amber-200 shadow-[0_0_24px_rgba(45,212,191,0.55)] transition-transform duration-700 motion-reduce:transition-none" style={{ transform: "scaleX(0.823)", transformOrigin: "left center" }} />
              <span aria-hidden="true" className="absolute left-1/2 top-0 h-full w-px bg-slate-950/35" />
              <span aria-hidden="true" className="absolute left-[82.3%] top-0 h-full w-px bg-white/70" />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-300"><span>0%</span><span className="text-teal-100">82.3%</span><span>100%</span></div>
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-300">{copy.accuracyContext}</p>
        </article>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-[2rem] border border-teal-300/25 bg-gradient-to-br from-teal-400/15 via-slate-900 to-indigo-500/15 p-7 shadow-2xl shadow-black/20 sm:p-9">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-teal-300 text-slate-950"><Target className="h-6 w-6" /></span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-200">{isSpanish ? "LO QUE CAMBIA LA CONVERSACIÓN" : "WHAT CHANGES THE CONVERSATION"}</p>
                <h3 className="mt-3 text-2xl font-black text-white">{copy.signalTitle}</h3>
                <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">{copy.signalBody}</p>
              </div>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {copy.reviewItems.map(item => <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm font-semibold leading-relaxed text-white"><CheckCircle2 className="mb-3 h-4 w-4 text-teal-300" />{item}</div>)}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/ai-academy" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-black text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50">{copy.cta}<ArrowRight className="h-4 w-4" /></Link>
              <Link href="/academy-data" className="inline-flex items-center gap-2 rounded-xl border border-teal-200/50 bg-teal-300/10 px-5 py-3 font-black text-teal-100 transition hover:-translate-y-0.5 hover:bg-teal-300/20">{copy.dataCta}<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </article>

          <aside className="rounded-[2rem] border border-white/15 bg-white/[0.06] p-7 shadow-xl backdrop-blur-sm sm:p-9">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-amber-200">{copy.reportingTitle}</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">{copy.reportingBody}</p>
            <div className="mt-6 space-y-3">
              {copy.months.map((item, index) => <div key={item.month} className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-4 ${index === 0 ? "border-teal-300/40 bg-teal-300/10" : "border-white/10 bg-slate-950/35"}`}><div><p className="font-black text-white">{item.month}</p><p className="mt-1 text-xs text-slate-300">{item.note}</p></div><span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-black ${index === 0 ? "bg-teal-300 text-slate-950" : "bg-white/10 text-slate-200"}`}>{item.status}</span></div>)}
            </div>
            <div className="mt-7 border-t border-white/10 pt-6">
              <div className="flex items-start gap-3"><LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" /><div><h3 className="font-black text-amber-100">{copy.privacyTitle}</h3><p className="mt-2 text-sm leading-relaxed text-amber-50/90">{copy.privacy}</p></div></div>
              <p className="mt-5 text-xs font-semibold leading-relaxed text-slate-400">{copy.source}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
