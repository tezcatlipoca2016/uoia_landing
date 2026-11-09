import { useId } from "react";
import { BookOpen, Globe, ShieldCheck } from "lucide-react";

type UniForexCourseCardProps = {
  isSpanish: boolean;
};

// Source: Universal One Forex Curriculum, https://uniforex-gwqvmkys.manus.space/
const COURSE_URL = "https://uniforex-gwqvmkys.manus.space/";
const RISK_DISCLOSURE_URL =
  "https://uniforex-gwqvmkys.manus.space/risk-disclosure";

export default function UniForexCourseCard({
  isSpanish,
}: UniForexCourseCardProps) {
  const instanceId = useId();
  const headingId = `uni-forex-heading-${instanceId}`;
  const copy = isSpanish
    ? {
        eyebrow: "Educación financiera con orientación docente",
        introduction:
          "Un curso de educación financiera para estudiantes: explora los pares de divisas, la lectura de gráficos, el riesgo y la disciplina en la toma de decisiones.",
        guidance:
          "El docente selecciona el nivel adecuado según la edad, los conocimientos previos y la preparación de cada estudiante.",
        levels: "Niveles de aprendizaje",
        lessons: "Lecciones enfocadas",
        checks: "Evaluaciones de conocimientos",
        languages: "Disponible en inglés y español",
        openPrefix: "Abrir el curso",
        openSuffix: "",
        riskLink: "Información sobre los riesgos",
        newTab: "Se abre en una pestaña nueva",
        note:
          "Con fines educativos, no constituye asesoramiento de inversión. El mercado de divisas y el apalancamiento conllevan un riesgo significativo. Las actividades estudiantiles usan ejemplos, no operaciones con dinero real.",
      }
    : {
        eyebrow: "Financial literacy with educator guidance",
        introduction:
          "A financial-literacy course for students: explore currency pairs, chart reading, risk and decision discipline.",
        guidance:
          "The teacher selects an appropriate level for each student's age, prior knowledge and readiness.",
        levels: "Learning levels",
        lessons: "Focused lessons",
        checks: "Knowledge checks",
        languages: "Available in English and Spanish",
        openPrefix: "Open",
        openSuffix: " course",
        riskLink: "Risk disclosure",
        newTab: "Opens in a new tab",
        note:
          "For education, not investment advice. Forex and leverage carry significant risk. Student activities use examples, not real-money trading.",
      };

  const courseFacts = [
    { value: "4", label: copy.levels },
    { value: "16", label: copy.lessons },
    { value: "4", label: copy.checks },
  ];

  return (
    <article
      aria-labelledby={headingId}
      lang={isSpanish ? "es" : "en"}
      translate="no"
      data-course="uni-forex"
      className="uni-forex-course-card notranslate min-w-0 rounded-2xl border border-emerald-900/15 border-l-4 border-l-[#ad812d] bg-[#fbfaf4] p-5 text-emerald-950 shadow-sm sm:p-6"
    >
      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <p className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-emerald-800 sm:text-sm">
            <BookOpen
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={1.8}
            />
            <span>{copy.eyebrow}</span>
          </p>
          <h3
            id={headingId}
            className="mt-2 text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
          >
            <span translate="no" className="notranslate">
              UNI Forex
            </span>
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-950/85 sm:text-base">
            {copy.introduction}
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-950/75">
            {copy.guidance}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={COURSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 max-w-full items-center justify-center rounded-xl bg-emerald-900 px-4 py-2.5 text-center text-sm font-semibold leading-relaxed text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4 focus-visible:ring-offset-[#fbfaf4] motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.97]"
            >
              <span>
                {copy.openPrefix}{" "}
                <span translate="no" className="notranslate">
                  UNI Forex
                </span>
                {copy.openSuffix}
                <span className="sr-only"> — {copy.newTab}</span>
              </span>
            </a>
            <a
              href={RISK_DISCLOSURE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 max-w-full items-center rounded-sm text-sm font-medium leading-relaxed text-emerald-900 underline decoration-emerald-800/50 underline-offset-4 hover:decoration-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4 focus-visible:ring-offset-[#fbfaf4]"
            >
              <span>
                {copy.riskLink}
                <span className="sr-only"> — {copy.newTab}</span>
              </span>
            </a>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-emerald-900/10 bg-emerald-50/80 p-4">
          <dl className="grid grid-cols-3 gap-3">
            {courseFacts.map(({ value, label }) => (
              <div key={label} className="flex min-w-0 flex-col">
                <dt className="order-2 mt-1 text-xs font-medium leading-relaxed text-emerald-900">
                  {label}
                </dt>
                <dd className="order-1 text-3xl font-bold leading-none tabular-nums text-emerald-950">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 flex items-start gap-2 border-t border-emerald-900/10 pt-3 text-xs font-medium leading-relaxed text-emerald-900">
            <Globe
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={1.8}
            />
            <span>{copy.languages}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-2.5 border-t border-emerald-900/10 pt-4">
        <ShieldCheck
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800"
          strokeWidth={1.8}
        />
        <p className="text-xs leading-relaxed text-emerald-950/80 sm:text-sm">
          {copy.note}
        </p>
      </div>
    </article>
  );
}
