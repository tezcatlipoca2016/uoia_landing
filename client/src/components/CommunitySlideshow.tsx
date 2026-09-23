import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

type CommunitySlideshowProps = {
  isSpanish: boolean;
};

const slides = [
  {
    src: "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg",
    alt: "UOIA educator with students on the Mérida campus",
    en: { title: "A school community that knows each learner", body: "Real people. Real mentoring. A place to grow." },
    es: { title: "Una comunidad escolar que conoce a cada estudiante", body: "Personas reales. Acompañamiento real. Un lugar para crecer." },
  },
  {
    src: "/manus-storage/WhatsAppImage2026-06-22at2.58.23PM(1)_1d27fb78.jpeg",
    alt: "UOIA students working together with a hands-on classroom project",
    en: { title: "Learning by making", body: "Curiosity, creativity, and hands-on work belong in every week." },
    es: { title: "Aprender creando", body: "La curiosidad, la creatividad y el trabajo práctico forman parte de cada semana." },
  },
  {
    src: "/manus-storage/WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg",
    alt: "UOIA students together in front of campus art",
    en: { title: "International friendships, everyday", body: "A welcoming campus culture where students belong." },
    es: { title: "Amistades internacionales todos los días", body: "Una cultura de campus acogedora donde los estudiantes pertenecen." },
  },
  {
    src: "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg",
    alt: "UOIA community gathering at the Yucatán coast",
    en: { title: "Learning connected to life", body: "Community, culture, and the Yucatán are part of the experience." },
    es: { title: "Aprendizaje conectado con la vida", body: "La comunidad, la cultura y Yucatán forman parte de la experiencia." },
  },
  {
    src: "/manus-storage/740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg",
    alt: "UOIA students playing football together",
    en: { title: "Teamwork beyond the classroom", body: "Movement, confidence, and connection matter too." },
    es: { title: "Trabajo en equipo más allá del aula", body: "El movimiento, la confianza y la conexión también importan." },
  },
  {
    src: "/manus-storage/uni1vday_4dbc8069.jpg",
    alt: "UOIA students and educator at a community gathering",
    en: { title: "A vibrant global community", body: "Families choose UOIA for learning with heart, purpose, and possibility." },
    es: { title: "Una comunidad global vibrante", body: "Las familias eligen UOIA por un aprendizaje con corazón, propósito y posibilidades." },
  },
  {
    src: "/manus-storage/student-community-moment_5afc1231.jpg",
    alt: "UOIA students spending time together on campus",
    en: { title: "Belonging is part of learning", body: "A warm school day includes friendships, conversation, and time to reset." },
    es: { title: "Pertenecer también es aprender", body: "Un día escolar cálido incluye amistades, conversación y tiempo para recargar energía." },
  },
  {
    src: "/manus-storage/welcome-back-family_e54aead4.jpg",
    alt: "UOIA family at a welcome back to school celebration",
    en: { title: "Families are part of the journey", body: "Every return to school starts with a community ready to welcome each learner." },
    es: { title: "Las familias son parte del camino", body: "Cada regreso a clases comienza con una comunidad lista para recibir a cada estudiante." },
  },
  {
    src: "/manus-storage/welcome-back-student_a382c349.jpg",
    alt: "UOIA student at a welcome back to school celebration",
    en: { title: "A confident start", body: "Students arrive ready to learn, connect, and build the next chapter together." },
    es: { title: "Un inicio con confianza", body: "Los estudiantes llegan listos para aprender, conectar y construir juntos el siguiente capítulo." },
  },
  {
    src: "/manus-storage/mindfulness-mural_ca80e055.jpg",
    alt: "UOIA students practicing mindfulness in front of a colorful campus mural",
    en: { title: "Mind, body, and attention", body: "Well-being practices help students arrive present for learning and community." },
    es: { title: "Mente, cuerpo y atención", body: "Las prácticas de bienestar ayudan a los estudiantes a estar presentes para aprender y convivir." },
  },
  {
    src: "/manus-storage/investigate-experiment-learn_0d7d80b9.jpg",
    alt: "UOIA educator in front of a colorful campus learning mural",
    en: { title: "Investigate, experiment, and learn", body: "The campus reinforces curiosity as a daily learning habit." },
    es: { title: "Investiga, experimenta y aprende", body: "El campus refuerza la curiosidad como un hábito diario de aprendizaje." },
  },
];

export default function CommunitySlideshow({ isSpanish }: CommunitySlideshowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const activeSlide = slides[activeIndex];
  const copy = isSpanish ? activeSlide.es : activeSlide.en;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => setActiveIndex(current => (current + 1) % slides.length), 6200);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goToSlide = (index: number) => setActiveIndex((index + slides.length) % slides.length);

  return (
    <div
      className="relative aspect-[4/3] touch-pan-y select-none overflow-hidden rounded-3xl border-4 border-white bg-slate-950 shadow-2xl"
      role="region"
      aria-roledescription="carousel"
      aria-label={isSpanish ? "Momentos de la comunidad UOIA" : "UOIA community moments"}
      aria-describedby="community-swipe-instructions"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        if (touchStartX === null) return;
        const touchEndX = event.changedTouches[0]?.clientX ?? touchStartX;
        const horizontalDistance = touchEndX - touchStartX;
        if (Math.abs(horizontalDistance) >= 48) goToSlide(activeIndex + (horizontalDistance > 0 ? -1 : 1));
        setTouchStartX(null);
      }}
      onTouchCancel={() => setTouchStartX(null)}
    >
      <p id="community-swipe-instructions" className="sr-only">{isSpanish ? "Desliza hacia la izquierda o la derecha para cambiar de foto." : "Swipe left or right to change photos."}</p>
      <img
        key={activeSlide.src}
        src={activeSlide.src}
        alt={activeSlide.alt}
        className="h-full w-full bg-slate-950 object-contain object-center animate-in fade-in duration-500"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent px-6 pb-6 pt-20">
        <p className="max-w-md text-lg font-black leading-tight text-white sm:text-xl">{copy.title}</p>
        <p className="mt-1 max-w-md text-sm leading-relaxed text-white/80">{copy.body}</p>
      </div>
      <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3">
        <div className="rounded-full border border-white/30 bg-slate-950/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
          {activeIndex + 1} / {slides.length}
        </div>
        <button
          type="button"
          onClick={() => setIsPaused(value => !value)}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/55 text-white backdrop-blur-sm transition hover:bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-white"
          aria-label={isPaused ? (isSpanish ? "Reanudar presentación" : "Resume slideshow") : (isSpanish ? "Pausar presentación" : "Pause slideshow")}
        >
          {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>
      <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => goToSlide(activeIndex - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/55 text-white backdrop-blur-sm transition hover:bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-white" aria-label={isSpanish ? "Foto anterior" : "Previous photo"}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-1.5" aria-label={isSpanish ? "Seleccionar foto" : "Select photo"}>
          {slides.map((slide, index) => <button key={slide.src} type="button" onClick={() => goToSlide(index)} aria-label={`${isSpanish ? "Ir a foto" : "Go to photo"} ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} className={`h-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white ${index === activeIndex ? "w-6 bg-white" : "w-2.5 bg-white/55 hover:bg-white/80"}`} />)}
        </div>
        <button type="button" onClick={() => goToSlide(activeIndex + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/55 text-white backdrop-blur-sm transition hover:bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-white" aria-label={isSpanish ? "Siguiente foto" : "Next photo"}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
