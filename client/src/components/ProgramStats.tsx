import { ArrowRight, BarChart3, BookOpen, BrainCircuit, Calculator, Clock3, Languages, MessageSquareText, Target, Users } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

type ProgramStatsProps = {
  compact?: boolean;
};

const subjectAreasEnglish = [
  "Mathematics", "Science", "Reading", "Writing", "Languages", "Computer Science", "Arts", "Athletics",
];
const subjectAreasSpanish = [
  "Matemáticas", "Ciencias", "Lectura", "Escritura", "Idiomas", "Ciencias de la Computación", "Artes", "Atletismo",
];

export default function ProgramStats({ compact = false }: ProgramStatsProps) {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const subjectAreas = isSpanish ? subjectAreasSpanish : subjectAreasEnglish;
  const copy = isSpanish
    ? {
        eyebrow: "EVIDENCIA ACADÉMICA 2025–2026 · DATOS REVISABLES",
        title: "Un núcleo académico de 2 horas. Un año completo de trabajo que puedes revisar.",
        body: "La Academia de IA convierte un bloque académico concentrado en práctica adaptativa, retroalimentación y trabajo medible. Esta es una instantánea agregada y verificada del volumen registrado por el programa UOIA.",
        students: "Estudiantes en el programa", questions: "Preguntas de matemáticas", accuracy: "Precisión matemática", minutes: "Minutos de aprendizaje", lessons: "Lecciones completadas", score: "Puntaje de inglés alcanzado",
        upTo: "Hasta", subjects: "Áreas de aprendizaje integradas", snapshot: "Instantánea agregada y verificada del programa UOIA 2025–2026; los resultados individuales varían.",
        periodContext: "Estas cifras corresponden al periodo 2025–2026 de todo el grupo; no son el trabajo de un estudiante en una sesión de dos horas.",
        whyLabel: "Por qué somos diferentes",
        whyTitle: "¿Por qué pueden marcar la diferencia dos horas de enfoque?",
        whyBody: "La diferencia no consiste en apresurar al grupo. Cada estudiante trabaja desde su nivel, recibe retroalimentación y cuenta con docentes que revisan su progreso. La IA apoya la práctica; el acompañamiento humano orienta el aprendizaje.",
        method: [
          { title: "Empezar en el nivel adecuado", body: "Revisamos el punto de partida para enfocar la práctica en lo que cada estudiante necesita reforzar o ampliar.", icon: Target },
          { title: "Practicar y recibir retroalimentación", body: "Las herramientas adaptativas ajustan los ejercicios y ofrecen retroalimentación para trabajar las habilidades, no solo acumular tiempo frente a una pantalla.", icon: BrainCircuit },
          { title: "Concentrarse, hacer una pausa y volver", body: "Cinco sesiones de 20 minutos y cuatro pausas de 5 minutos organizan el bloque. Las materias y el apoyo se adaptan al plan de aprendizaje.", icon: Clock3 },
          { title: "Revisar el avance con docentes", body: "El equipo docente revisa práctica, precisión y lecciones para decidir cuándo reforzar, avanzar o dar apoyo individual.", icon: MessageSquareText },
        ],
        rhythmTitle: "Así organizamos las 2 horas",
        focusTime: "100 minutos de práctica enfocada", breaks: "20 minutos de pausas",
        formula: "5 sesiones de 20 minutos + 4 pausas de 5 minutos = 2 horas.",
        restTitle: "Dos horas de núcleo académico. Mucho más que aprender durante el día.",
        restBody: "El bloque no es toda la jornada escolar. El resto del día permite profundizar en idiomas, proyectos STEAM, creatividad, movimiento y deporte.",
        outcomes: "Estos datos muestran trabajo registrado, no una garantía de aceleración ni una comparación con otras escuelas. El avance depende del punto de partida, la asistencia, la práctica y el apoyo de cada estudiante.",
        modelCta: "Conoce el modelo de la Academia de IA", dataCta: "Explora los reportes académicos",
      }
    : {
        eyebrow: "2025–2026 ACADEMIC EVIDENCE · DATA YOU CAN REVIEW",
        title: "A 2-hour academic core. A full year of work you can review.",
        body: "The AI Academy turns a concentrated academic block into adaptive practice, feedback, and measurable work. This is a verified aggregate snapshot of learning volume recorded by the UOIA program.",
        students: "Students in the program", questions: "Math questions completed", accuracy: "Math accuracy", minutes: "Learning minutes", lessons: "Lessons completed", score: "English score reached",
        upTo: "Up to", subjects: "Integrated learning areas", snapshot: "Verified UOIA 2025–2026 aggregate program snapshot; individual outcomes vary.",
        periodContext: "These are whole-group figures for the 2025–2026 period—not one student's work in a single two-hour session.",
        whyLabel: "Why we are different",
        whyTitle: "Why can two focused hours make a difference?",
        whyBody: "The difference is not rushing a whole class. Students work from their own starting point, receive feedback, and have teachers reviewing their progress. AI supports practice; people guide the learning.",
        method: [
          { title: "Start at the right level", body: "We review each student's starting point so practice focuses on the skills they need to strengthen or extend.", icon: Target },
          { title: "Practice with feedback", body: "Adaptive tools adjust exercises and provide feedback to work on skills, rather than simply accumulate screen time.", icon: BrainCircuit },
          { title: "Focus, pause, and return", body: "Five 20-minute sessions and four 5-minute breaks structure the block. Subjects and support follow the learning plan.", icon: Clock3 },
          { title: "Review progress with teachers", body: "Teachers review practice, accuracy, and completed lessons to decide when to reinforce, move forward, or offer individual support.", icon: MessageSquareText },
        ],
        rhythmTitle: "How we organize the two hours",
        focusTime: "100 minutes of focused practice", breaks: "20 minutes of breaks",
        formula: "5 × 20-minute sessions + 4 × 5-minute breaks = 2 hours.",
        restTitle: "Two hours of academic core. Much more to learn across the day.",
        restBody: "The block is not the whole school day. The rest of the day makes room for languages, STEAM projects, creativity, movement, and sport.",
        outcomes: "These figures show recorded work, not guaranteed acceleration or a comparison with other schools. Progress depends on each student's starting point, attendance, practice, and support.",
        modelCta: "Explore the AI Academy model", dataCta: "Explore the academic reports",
      };

  const stats = [
    { value: "40", label: copy.students, icon: Users, color: "text-teal-700 bg-teal-100" },
    { value: "73,496", label: copy.questions, icon: Calculator, color: "text-blue-700 bg-blue-100" },
    { value: "75.54%", label: copy.accuracy, icon: BarChart3, color: "text-violet-700 bg-violet-100" },
    { value: "40,538", label: copy.minutes, icon: Clock3, color: "text-orange-700 bg-orange-100" },
    { value: "3,843", label: copy.lessons, icon: BookOpen, color: "text-emerald-700 bg-emerald-100" },
  ];
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";

  return (
    <section id="annual-academic-evidence" aria-labelledby="annual-academic-title" lang={language} translate="no" className={compact ? "notranslate py-14 text-emerald-950" : "notranslate scroll-mt-24 border-y border-emerald-900/10 bg-[#edf0e4] py-12 text-emerald-950 sm:py-16"}>
      <div className="container">
        <div className="max-w-4xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase leading-6 tracking-[.12em] text-emerald-800"><BrainCircuit className="h-4 w-4 shrink-0" aria-hidden="true" />{copy.eyebrow}</p>
          <h2 id="annual-academic-title" className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">{copy.title}</h2>
          <p className="mt-5 text-base leading-7 text-emerald-950/80 sm:text-lg sm:leading-8">{copy.body}</p>
        </div>
        <div data-annual-metrics className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {stats.map(stat => <article key={stat.label} className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}><stat.icon className="h-5 w-5" aria-hidden="true" /></span>
            <p className="mt-4 text-2xl font-black tracking-tight text-emerald-950 sm:text-3xl xl:text-4xl">{stat.value}</p>
            <p className="mt-2 text-xs font-semibold leading-5 text-emerald-950/75">{stat.label}</p>
          </article>)}
          <article className="min-w-0 rounded-2xl border border-emerald-900 bg-emerald-950 p-4 text-white shadow-sm sm:p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-emerald-200"><Languages className="h-5 w-5" aria-hidden="true" /></span>
            <p className="mt-4 text-xl font-black tracking-tight sm:text-2xl">{copy.upTo} 110</p>
            <p className="mt-2 text-xs font-semibold leading-5 text-emerald-50/85">{copy.score}</p>
          </article>
        </div>
        <p className="mt-4 text-xs leading-6 text-emerald-950/70">{copy.snapshot}</p>
        {!compact && <>
          <p className="mt-1 max-w-3xl text-xs leading-6 text-emerald-950/70">{copy.periodContext}</p>
          <section id="two-hour-method" aria-labelledby="two-hour-method-title" className="mt-10 scroll-mt-24 rounded-3xl border border-emerald-900/15 bg-white p-5 sm:p-8">
            <div className="max-w-3xl"><p className="text-xs font-bold uppercase tracking-[.12em] text-emerald-800">{copy.whyLabel}</p><h3 id="two-hour-method-title" className="mt-3 text-2xl font-black leading-tight tracking-tight sm:text-3xl">{copy.whyTitle}</h3><p className="mt-4 text-base leading-7 text-emerald-950/80">{copy.whyBody}</p></div>
            <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{copy.method.map((step, index) => <li key={step.title} className="min-w-0 border-t border-emerald-900/15 pt-4"><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-emerald-800">0{index + 1}</span><step.icon className="h-5 w-5 text-emerald-800" aria-hidden="true" /></div><h4 className="mt-3 text-base font-bold leading-6">{step.title}</h4><p className="mt-2 text-sm leading-6 text-emerald-950/75">{step.body}</p></li>)}</ol>
            <div className="mt-7 grid gap-4 lg:grid-cols-2">
              <div className="min-w-0 rounded-2xl bg-[#eaf1df] p-5 sm:p-6">
                <p className="text-sm font-bold">{copy.rhythmTitle}</p>
                <p className="mt-2 text-sm leading-6 text-emerald-950/80">{copy.formula}</p>
                <div data-focus-schedule role="img" aria-label={copy.formula} className="mt-4 grid h-12 overflow-hidden rounded-lg border border-emerald-950/10" style={{ gridTemplateColumns: "4fr 1fr 4fr 1fr 4fr 1fr 4fr 1fr 4fr" }}>
                  {Array.from({ length: 9 }, (_, index) => <span key={index} aria-hidden="true" data-kind={index % 2 === 0 ? "focus" : "break"} data-minutes={index % 2 === 0 ? 20 : 5} className={index % 2 === 0 ? "flex items-center justify-center bg-emerald-900 text-xs font-bold text-white" : "bg-amber-300"}>{index % 2 === 0 ? "20" : null}</span>)}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold leading-6 text-emerald-800"><span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-sm bg-emerald-900" />{copy.focusTime}</span><span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-sm border border-amber-500 bg-amber-300" />{copy.breaks}</span></div>
              </div>
              <div className="flex flex-col justify-center rounded-2xl bg-emerald-950 p-5 text-white sm:p-6"><h4 className="text-xl font-bold leading-7">{copy.restTitle}</h4><p className="mt-3 text-sm leading-6 text-emerald-50/90">{copy.restBody}</p></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2" aria-label={copy.subjects}>{subjectAreas.map(subject => <span key={subject} className="rounded-full border border-emerald-900/10 px-3 py-1.5 text-xs font-semibold">{subject}</span>)}</div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6"><a href="/ai-academy" className={`inline-flex min-h-12 items-center gap-2 rounded-lg text-sm font-bold text-emerald-800 underline underline-offset-4 ${focus}`}>{copy.modelCta}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a><a href="/academy-data" className={`inline-flex min-h-12 items-center gap-2 rounded-lg text-sm font-bold text-emerald-800 underline underline-offset-4 ${focus}`}>{copy.dataCta}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a></div>
            <p className="mt-4 max-w-4xl text-xs leading-6 text-emerald-950/70">{copy.outcomes}</p>
          </section>
        </>}
      </div>
    </section>
  );
}
