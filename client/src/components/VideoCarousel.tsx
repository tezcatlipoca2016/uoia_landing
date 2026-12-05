import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface VideoItem {
  id: string;
  title: string;
  titleEs: string;
  subtitle: string;
  subtitleEs: string;
  tag: string;
  tagEs: string;
  tagColor: string;
}

// These are editorial captions; the original recordings remain unchanged.
const videos: VideoItem[] = [
  {
    id: "5lDWygBbjsc",
    title: "Student Voices",
    titleEs: "Voces de nuestros estudiantes",
    subtitle: "Hear directly from our students about their UOIA experience",
    subtitleEs: "Conoce la experiencia en UOIA de viva voz de nuestros estudiantes",
    tag: "Student Story",
    tagEs: "Historia estudiantil",
    tagColor: "bg-teal-100 text-teal-700 border-teal-200",
  },
  {
    id: "hrv1l3ztU-w",
    title: "Life at UOIA",
    titleEs: "La vida en UOIA",
    subtitle: "A day in the life — what makes our academy truly different",
    subtitleEs: "Un día en nuestra academia — lo que realmente nos hace diferentes",
    tag: "Student Story",
    tagEs: "Historia estudiantil",
    tagColor: "bg-purple-100 text-purple-700 border-purple-200",
  },
  {
    id: "2hT2TiZ3B-4",
    title: "Why UOIA?",
    titleEs: "¿Por qué UOIA?",
    subtitle: "Students share what they love most about learning here",
    subtitleEs: "Nuestros estudiantes comparten lo que más disfrutan de aprender aquí",
    tag: "Student Story",
    tagEs: "Historia estudiantil",
    tagColor: "bg-orange-100 text-orange-700 border-orange-200",
  },
  {
    id: "80K9XKw1y0M",
    title: "From the Director",
    titleEs: "Mensaje del director",
    subtitle: "Our vision for global education and what sets UOIA apart",
    subtitleEs: "Nuestra visión de la educación global y lo que distingue a UOIA",
    tag: "Director",
    tagEs: "Director",
    tagColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  {
    id: "tHz2b2gUvhA",
    title: "Student Council Speaks",
    titleEs: "El consejo estudiantil toma la palabra",
    subtitle: "Student council members share their honest take on the 2-hour Ed Tech block",
    subtitleEs: "Integrantes del consejo estudiantil comparten su opinión sincera sobre el bloque de 2 horas de Ed Tech",
    tag: "Student Council",
    tagEs: "Consejo estudiantil",
    tagColor: "bg-blue-100 text-blue-700 border-blue-200",
  },
];

export default function VideoCarousel() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);

  const prev = () => {
    setPlaying(null);
    setCurrent((c) => (c - 1 + videos.length) % videos.length);
  };
  const next = () => {
    setPlaying(null);
    setCurrent((c) => (c + 1) % videos.length);
  };
  const goTo = (idx: number) => {
    setPlaying(null);
    setCurrent(idx);
  };

  // Visible window: show 3 cards centered on `current`
  const getVisible = () => {
    const indices = [];
    for (let i = -1; i <= 1; i++) {
      indices.push((current + i + videos.length) % videos.length);
    }
    return indices;
  };

  const visible = getVisible();

  return (
    <section className="relative py-24 lg:py-36 bg-gradient-to-b from-white to-teal-50 overflow-hidden">
      {/* Subtle background blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-teal-100 to-transparent rounded-full opacity-50 blur-3xl -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-100 to-transparent rounded-full opacity-50 blur-3xl -ml-48 -mb-48" />

      <div className="container relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-100 border border-teal-200 text-teal-700 text-sm font-semibold mb-6">
            <Play className="w-4 h-4 fill-teal-600" />
            {isSpanish ? "Historias reales de nuestros estudiantes" : "Real Stories from Real Students"}
          </div>
          <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
            {isSpanish ? "Escucha a " : "Hear It From "}
            <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
              {isSpanish ? "nuestra comunidad" : "Our Community"}
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {isSpanish
              ? "Sin guiones publicitarios — solo nuestros estudiantes y nuestro director hablando de corazón sobre lo que hace especial a UOIA."
              : "No marketing scripts — just students and our director speaking from the heart about what makes UOIA special."}
          </p>
        </motion.div>

        {/* Carousel */}
        <div className="relative flex items-center justify-center gap-4 lg:gap-8">
          {/* Prev button */}
          <button
            onClick={prev}
            className="flex-shrink-0 w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-700 transition-all z-10"
            aria-label={isSpanish ? "Video anterior" : "Previous video"}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Video cards */}
          <div className="flex items-center gap-4 lg:gap-6 overflow-visible">
            {visible.map((vidIdx, pos) => {
              const video = videos[vidIdx];
              const title = isSpanish ? video.titleEs : video.title;
              const subtitle = isSpanish ? video.subtitleEs : video.subtitle;
              const tag = isSpanish ? video.tagEs : video.tag;
              const isCenter = pos === 1;
              const isPlaying = playing === vidIdx;

              return (
                <motion.div
                  key={vidIdx}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: isCenter ? 1 : 0.55,
                    scale: isCenter ? 1 : 0.82,
                    y: isCenter ? 0 : 20,
                  }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className={`relative flex-shrink-0 ${
                    isCenter
                      ? "w-[280px] sm:w-[320px] lg:w-[360px]"
                      : "w-[200px] sm:w-[240px] lg:w-[280px] hidden sm:block"
                  }`}
                  onClick={() => !isCenter && goTo(vidIdx)}
                  style={{ cursor: isCenter ? "default" : "pointer" }}
                >
                  {/* Portrait video frame */}
                  <div
                    className={`relative rounded-2xl overflow-hidden shadow-xl ${
                      isCenter
                        ? "ring-4 ring-teal-400/50 shadow-teal-200/50"
                        : "ring-1 ring-gray-200"
                    }`}
                    style={{ aspectRatio: "9/16" }}
                  >
                    {isCenter && isPlaying ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full"
                        style={{ border: "none" }}
                      />
                    ) : (
                      <>
                        {/* YouTube thumbnail */}
                        <img
                          src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                          alt={title}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        {/* Dark overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                        {/* Play button (center card only) */}
                        {isCenter && (
                          <button
                            onClick={() => setPlaying(vidIdx)}
                            className="absolute inset-0 flex items-center justify-center group"
                            aria-label={isSpanish ? "Reproducir video" : "Play video"}
                          >
                            <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:bg-white transition-all duration-200">
                              <Play className="w-7 h-7 text-teal-600 fill-teal-600 ml-1" />
                            </div>
                          </button>
                        )}

                        {/* Tag + title overlay at bottom */}
                        <div className="absolute bottom-0 inset-x-0 p-4">
                          <span
                            className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full border mb-2 ${video.tagColor}`}
                          >
                            {tag}
                          </span>
                          <p className="text-white font-bold text-sm leading-tight">
                            {title}
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Caption below center card */}
                  {isCenter && (
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-center text-sm text-gray-600 mt-3 px-2 leading-relaxed"
                    >
                      {subtitle}
                    </motion.p>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Next button */}
          <button
            onClick={next}
            className="flex-shrink-0 w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-700 transition-all z-10"
            aria-label={isSpanish ? "Siguiente video" : "Next video"}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-8">
          {videos.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              className={`rounded-full transition-all duration-300 ${
                idx === current
                  ? "w-8 h-3 bg-teal-500"
                  : "w-3 h-3 bg-gray-300 hover:bg-teal-300"
              }`}
              aria-label={isSpanish ? `Ir al video ${idx + 1}` : `Go to video ${idx + 1}`}
            />
          ))}
        </div>

        {/* View all CTA */}
        <div className="text-center mt-10">
          <a
            href="https://www.youtube.com/@universalonemerida"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700 underline-offset-4 hover:underline transition-colors"
          >
            <Play className="w-4 h-4 fill-teal-600" />
            {isSpanish ? "Ver todos los videos en nuestro canal de YouTube" : "See all videos on our YouTube channel"}
          </a>
        </div>
      </div>
    </section>
  );
}
