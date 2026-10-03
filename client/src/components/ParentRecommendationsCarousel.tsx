import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Quote } from "lucide-react";

type ParentRecommendationsCarouselProps = {
  isSpanish: boolean;
};

const recommendations = [
  {
    quote:
      "Ser maestro en esta academia es de lo mejor. Los chicos siempre tienen energía para aprender nuevas habilidades; el área de tecnología es una cosa maravillosa que les encanta mucho.",
    author: "Luis T.",
    roleEn: "UOIA educator",
    roleEs: "Educador de UOIA",
    date: "May 2024",
  },
  {
    quote:
      "Amazing experience for my son. The school feels more like a family than a school. Perfect environment for kids in a new country, or learning a second language.",
    author: "Lindseigh S.",
    roleEn: "UOIA parent",
    roleEs: "Mamá de UOIA",
    date: "February 2022",
  },
  {
    quote:
      "I love the community and the environment they are cultivating for young adults to become global citizens. Being a former student of the founder, I still use and apply the information I learned as a young person.",
    author: "Jamar H.-M.",
    roleEn: "Former student & community member",
    roleEs: "Exalumno y miembro de la comunidad",
    date: "February 2021",
  },
  {
    quote:
      "Incredible way of learning! The environment for the kids is great, the teachers are awesome, and kids just love their classes!",
    author: "Alexa Q.",
    roleEn: "UOIA family recommendation",
    roleEs: "Recomendación de familia UOIA",
    date: "November 2020",
  },
  {
    quote:
      "Muy recomendable para todos los papás que buscamos que el aprendizaje sea práctico, divertido y de interés para los niños, y que aprendan el inglés de manera cotidiana.",
    author: "DamaMolikii D.",
    roleEn: "UOIA parent",
    roleEs: "Mamá de UOIA",
    date: "November 2020",
  },
] as const;

export default function ParentRecommendationsCarousel({ isSpanish }: ParentRecommendationsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const copy = isSpanish
    ? {
        eyebrow: "Voces de familias y comunidad",
        title: "Lo que comparten quienes conocen UOIA.",
        body: "Recomendaciones públicas de familias, educadores y miembros de nuestra comunidad. Las mostramos con atribución mínima y enlazamos a la fuente original.",
        original: "Recomendación pública en Facebook",
        source: "Leer las recomendaciones originales",
        previous: "Ver recomendación anterior",
        next: "Ver siguiente recomendación",
        pause: "Pausar carrusel de recomendaciones",
        play: "Reanudar carrusel de recomendaciones",
        item: "Recomendación",
      }
    : {
        eyebrow: "Family & community voices",
        title: "What people who know UOIA share.",
        body: "Public recommendations from families, educators, and community members. We use minimal attribution and link to the original source.",
        original: "Public Facebook recommendation",
        source: "Read the original recommendations",
        previous: "View previous recommendation",
        next: "View next recommendation",
        pause: "Pause recommendation carousel",
        play: "Resume recommendation carousel",
        item: "Recommendation",
      };

  const move = useCallback((direction: number) => {
    setActiveIndex((current) => (current + direction + recommendations.length) % recommendations.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => move(1), 7000);
    return () => window.clearInterval(timer);
  }, [isPaused, move]);

  const recommendation = recommendations[activeIndex];

  return (
    <section id="family-recommendations" className="relative overflow-hidden bg-slate-950 py-20 text-white lg:py-28">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(45,212,191,0.22),transparent_30%),radial-gradient(circle_at_88%_78%,rgba(168,85,247,0.2),transparent_30%)]" />
      <div className="container relative z-10">
        <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-teal-200">
              <Quote className="h-4 w-4" /> {copy.eyebrow}
            </div>
            <h2 className="mt-5 max-w-lg text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">{copy.title}</h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300">{copy.body}</p>
            <a
              href="https://www.facebook.com/universaloneacademy/reviews"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black text-white transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-300/15 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-950 motion-reduce:transform-none motion-reduce:transition-none"
            >
              {copy.source} <ExternalLink className="h-4 w-4" />
            </a>
          </motion.div>

          <motion.div
            className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-black/25 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.08 }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsPaused(false);
            }}
            role="region"
            aria-roledescription="carousel"
            aria-label={copy.eyebrow}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-teal-100">
                {copy.item} {activeIndex + 1} / {recommendations.length}
              </span>
              <span className="text-xs font-semibold text-slate-400">{recommendation.date}</span>
            </div>

            <div className="relative mt-7 min-h-[255px] sm:min-h-[230px]">
              <AnimatePresence mode="wait">
                <motion.figure
                  key={recommendation.author}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="m-0"
                >
                  <Quote className="h-10 w-10 text-teal-300/70" aria-hidden="true" />
                  <blockquote className="mt-5 text-xl font-semibold leading-relaxed text-white sm:text-2xl">“{recommendation.quote}”</blockquote>
                  <figcaption className="mt-7 border-t border-white/10 pt-5">
                    <p className="font-black text-teal-200">{recommendation.author}</p>
                    <p className="mt-1 text-sm text-slate-300">{isSpanish ? recommendation.roleEs : recommendation.roleEn}</p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.13em] text-slate-500">{copy.original}</p>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => move(-1)} aria-label={copy.previous} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-teal-300 motion-reduce:transform-none motion-reduce:transition-none">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(1)} aria-label={copy.next} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-teal-300 motion-reduce:transform-none motion-reduce:transition-none">
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setIsPaused((paused) => !paused)} aria-label={isPaused ? copy.play : copy.pause} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-teal-300 motion-reduce:transform-none motion-reduce:transition-none">
                  {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex items-center gap-2" aria-label={`${copy.item} navigation`}>
                {recommendations.map((item, index) => (
                  <button
                    key={item.author}
                    type="button"
                    aria-label={`${copy.item} ${index + 1}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    onClick={() => setActiveIndex(index)}
                    className={`h-2.5 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-950 ${index === activeIndex ? "w-7 bg-teal-300" : "w-2.5 bg-white/30 hover:bg-white/60"}`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
