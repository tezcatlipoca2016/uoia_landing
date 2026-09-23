import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const slides = [
  {
    src: "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg",
    alt: "UOIA educator with students on the Mérida campus",
    en: { title: "Meet a learning community", text: "See the spaces, educators, and daily rhythm behind our approach." },
    es: { title: "Conoce una comunidad de aprendizaje", text: "Descubre los espacios, educadores y ritmo diario de nuestro enfoque." },
  },
  {
    src: "/manus-storage/WhatsAppImage2026-06-22at2.58.23PM(1)_1d27fb78.jpeg",
    alt: "UOIA students collaborating on a hands-on project",
    en: { title: "See learning in action", text: "Ask about projects, daily languages, S.T.E.A.M. and student support." },
    es: { title: "Mira el aprendizaje en acción", text: "Pregunta por proyectos, idiomas diarios, S.T.E.A.M. y apoyo estudiantil." },
  },
  {
    src: "/manus-storage/WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg",
    alt: "UOIA students together in front of campus art",
    en: { title: "Picture your child here", text: "A visit helps your family decide whether the environment feels right." },
    es: { title: "Imagina a tu estudiante aquí", text: "Una visita ayuda a tu familia a decidir si este ambiente es el adecuado." },
  },
  {
    src: "/manus-storage/740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg",
    alt: "UOIA students playing football together",
    en: { title: "Growth beyond academics", text: "Community, movement, confidence, and belonging are part of the conversation." },
    es: { title: "Crecimiento más allá de lo académico", text: "Comunidad, movimiento, confianza y pertenencia también son parte de la conversación." },
  },
];

export default function VisitExperienceSlideshow() {
  const { language } = useLanguage();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[active];
  const copy = language === "es" ? slide.es : slide.en;

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive(current => (current + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const move = (amount: number) => setActive(current => (current + amount + slides.length) % slides.length);

  return (
    <section className="overflow-hidden rounded-3xl bg-slate-950 shadow-xl" aria-roledescription="carousel" aria-label={language === "es" ? "Momentos que conocerás durante tu visita" : "Moments to explore during your visit"}>
      <div className="relative aspect-[16/10] sm:aspect-[16/9]">
        <img src={slide.src} alt={slide.alt} className="h-full w-full object-cover animate-in fade-in duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[.16em] text-teal-200">{language === "es" ? "Tu visita, en perspectiva" : "Your visit, in perspective"}</p>
          <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">{copy.title}</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-white/85">{copy.text}</p>
        </div>
        <div className="absolute left-5 top-5 rounded-full bg-slate-950/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">{active + 1} / {slides.length}</div>
        <button type="button" onClick={() => setPaused(value => !value)} className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white" aria-label={paused ? (language === "es" ? "Reanudar presentación" : "Resume slideshow") : (language === "es" ? "Pausar presentación" : "Pause slideshow")}>{paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</button>
        <button type="button" onClick={() => move(-1)} className="absolute bottom-5 left-5 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white" aria-label={language === "es" ? "Foto anterior" : "Previous photo"}><ChevronLeft className="h-5 w-5" /></button>
        <button type="button" onClick={() => move(1)} className="absolute bottom-5 right-5 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white" aria-label={language === "es" ? "Siguiente foto" : "Next photo"}><ChevronRight className="h-5 w-5" /></button>
      </div>
    </section>
  );
}
