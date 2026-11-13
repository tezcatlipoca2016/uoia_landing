import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { skateboardMedia, skateboardInquiryUrl } from "@/lib/skateboardAcademy";

/** Reusable promotional content; the host page passes its native language. */
export default function SkateboardAcademyFeature({ isSpanish }: { isSpanish: boolean }) {
  const copy = isSpanish ? {
    eyebrow: "Universal One International Academy × NIIK Skate",
    title: "Una tabla. Nuevas posibilidades.",
    body: "Nuestra alianza con NIIK Skate invita a niñas y niños a desarrollar habilidades, confianza, creatividad y espíritu de equipo.",
    public: "Clases públicas de viernes y sábado",
    location: "Conkal / Mérida, Yucatán",
    welcome: "Para quienes empiezan y quienes ya tienen experiencia. No es necesario estar inscrito en UOIA para participar en las clases públicas.",
    academy: "Los estudiantes de la academia también entrenan dos veces por semana durante la jornada escolar.",
    explore: "Conoce la academia de skateboard", inquire: "Pregunta por horarios y requisitos",
    imageAlt: "Grupo practicando equilibrio sobre tablas con un instructor en una clase real de UOIA y NIIK Skate.",
    imageNote: "Aprendiendo juntos. Fotografía original de nuestras clases con NIIK Skate.",
    placeholder: "Fotografía de clase no disponible",
  } : {
    eyebrow: "Universal One International Academy × NIIK Skate",
    title: "One board. New possibilities.",
    body: "Our partnership with NIIK Skate invites kids to build skills, confidence, creativity and team spirit.",
    public: "Friday and Saturday public classes",
    location: "Conkal / Mérida, Yucatán",
    welcome: "For first-timers and more experienced riders. Children do not need to be enrolled at UOIA to join public classes.",
    academy: "Academy students also train twice weekly during the school day.",
    explore: "Explore the Skateboard Academy", inquire: "Ask about hours and requirements",
    imageAlt: "Group balancing on skateboards with an instructor during a real UOIA and NIIK Skate class.",
    imageNote: "Learning together. An original photograph from our classes with NIIK Skate.",
    placeholder: "Class photo unavailable",
  };
  const image = skateboardMedia.miniRamp;
  return (
    <section aria-label={isSpanish ? "Academia de skateboard con NIIK Skate" : "Skateboard Academy with NIIK Skate"} lang={isSpanish ? "es" : "en"} translate="no" className="notranslate border-y border-emerald-900/10 bg-[#fbf8f1] py-14 text-emerald-950 sm:py-20">
      <div className="container grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
        <div>
          <p className="text-xs font-bold uppercase leading-6 tracking-[.12em] text-[#9d3c1e]">{copy.eyebrow}</p>
          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{copy.title}</h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-emerald-950/80">{copy.body}</p>
          <ul className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
            <li className="inline-flex items-center gap-2 rounded-xl bg-[#fff0e5] px-3 py-2 text-[#9d3c1e]"><CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0" />{copy.public}</li>
            <li className="inline-flex items-center gap-2 rounded-xl bg-emerald-100/70 px-3 py-2 text-emerald-900"><MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />{copy.location}</li>
          </ul>
          <p className="mt-5 text-base leading-7 text-emerald-950/80">{copy.welcome}</p>
          <p className="mt-3 text-sm leading-6 text-emerald-950/75">{copy.academy}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="/skateboard-academy" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[.97]">{copy.explore}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
            <a href={skateboardInquiryUrl} className="inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-[#9d3c1e] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b34724] focus-visible:ring-offset-4">{copy.inquire}</a>
          </div>
        </div>
        <figure className="rounded-3xl border border-emerald-900/10 bg-[#eee8dc] p-3 shadow-[0_18px_50px_-30px_rgba(6,78,59,.3)] sm:p-4">
          <div className="overflow-hidden rounded-2xl bg-emerald-100/50">
            {image ? <img src={image} alt={copy.imageAlt} width={1280} height={960} loading="lazy" decoding="async" className="block h-auto w-full object-contain" /> : <div role="img" aria-label={copy.imageAlt} className="flex h-full min-h-52 items-center justify-center p-6 text-center text-sm text-emerald-900">{copy.placeholder}</div>}
          </div>
          <figcaption className="px-2 pb-1 pt-3 text-xs leading-5 text-emerald-950/75">{copy.imageNote}</figcaption>
        </figure>
      </div>
    </section>
  );
}
