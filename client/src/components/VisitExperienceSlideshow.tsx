import { ChevronLeft, ChevronRight, Download, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const slides = [
  {
    src: "/manus-storage/spanish-presentation-cover-01_9415a8cd.jpg",
    href: "/manus-storage/UOIA-Parent-Pitch-Deck-Spanish-Light_420311b8.pdf",
    alt: "Cover of Universal One's Spanish light-background academy presentation",
    en: { eyebrow: "Spanish presentation", title: "See the Academy at a glance", text: "A polished 16-page presentation for families who want the big picture before a visit." },
    es: { eyebrow: "Presentación en español", title: "Conoce la Academia de un vistazo", text: "Una presentación clara de 16 páginas para las familias que desean conocer el panorama antes de una visita." },
  },
  {
    src: "/manus-storage/spanish-media-kit-cover-1_b956c70b.jpg",
    href: "/manus-storage/UOIA-Parent-Media-Kit-Spanish-Updated-Locations_96995502.pdf",
    alt: "Cover of the Spanish Universal One parent media kit",
    en: { eyebrow: "Spanish family media kit", title: "A family guide made to take home", text: "A print-ready explanation of the academy, learning approach, and family conversation starters." },
    es: { eyebrow: "Media kit para familias", title: "Una guía para llevar a casa", text: "Una explicación lista para imprimir sobre la Academia, el enfoque de aprendizaje y preguntas para conversar en familia." },
  },
  {
    src: "/manus-storage/spanish-media-kit-proof-3_aa5fb5fb.jpg",
    href: "/manus-storage/UOIA-Parent-Media-Kit-Spanish-Updated-Locations_96995502.pdf",
    alt: "Spanish Universal One parent media kit page highlighting learning evidence",
    en: { eyebrow: "Spanish family media kit", title: "Review the learning story", text: "Browse key program context and aggregate-only learning evidence before you meet with Admissions." },
    es: { eyebrow: "Media kit para familias", title: "Revisa la historia del aprendizaje", text: "Explora el contexto del programa y la evidencia de aprendizaje agregada antes de reunirte con Admisiones." },
  },
  {
    src: "/manus-storage/english-media-kit-cover-1_d7e38143.jpg",
    href: "/manus-storage/UOIA-Parent-Media-Kit-English-Updated-Locations_2c0e7627.pdf",
    alt: "Cover of the English Universal One parent media kit",
    en: { eyebrow: "English parent media kit", title: "Share it with your whole family", text: "An English edition to share with international family members and anyone joining the admissions conversation." },
    es: { eyebrow: "Media kit en inglés", title: "Compártelo con toda tu familia", text: "Una edición en inglés para familiares internacionales y para quienes acompañan tu conversación de admisiones." },
  },
  {
    src: "/manus-storage/english-media-kit-proof-3_6d265c99.jpg",
    href: "/manus-storage/UOIA-Parent-Media-Kit-English-Updated-Locations_2c0e7627.pdf",
    alt: "English Universal One parent media kit page highlighting learning evidence",
    en: { eyebrow: "English parent media kit", title: "Read, save, and bring questions", text: "Use the guide as a reference, then bring the questions that matter most to your student." },
    es: { eyebrow: "Media kit en inglés", title: "Lee, guarda y trae tus preguntas", text: "Usa la guía como referencia y después trae las preguntas que más importan para tu estudiante." },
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
    const timer = window.setInterval(() => setActive(current => (current + 1) % slides.length), 7200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const move = (amount: number) => setActive(current => (current + amount + slides.length) % slides.length);
  const isSpanish = language === "es";

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl" aria-roledescription="carousel" aria-label={isSpanish ? "Vista previa de los materiales para familias" : "Family resource page previews"}>
      <div className="relative aspect-[4/3] bg-slate-100 sm:aspect-[16/10]">
        <img src={slide.src} alt={slide.alt} className="h-full w-full object-contain animate-in fade-in duration-500" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent px-6 pb-5 pt-24 sm:px-8">
          <p className="text-xs font-black uppercase tracking-[.16em] text-lime-200">{copy.eyebrow}</p>
          <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">{copy.title}</h2>
          <p className="mt-1 max-w-lg text-xs leading-5 text-white/85 sm:text-sm">{copy.text}</p>
          <a href={slide.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-black text-slate-950 transition hover:bg-lime-200"><Download className="h-3.5 w-3.5" /> {isSpanish ? "Abrir PDF" : "Open PDF"}</a>
        </div>
        <div className="absolute left-4 top-4 rounded-full bg-slate-950/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">{active + 1} / {slides.length}</div>
        <button type="button" onClick={() => setPaused(value => !value)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white" aria-label={paused ? (isSpanish ? "Reanudar presentación" : "Resume slideshow") : (isSpanish ? "Pausar presentación" : "Pause slideshow")}>{paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</button>
        <button type="button" onClick={() => move(-1)} className="absolute bottom-4 left-4 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white" aria-label={isSpanish ? "Página anterior" : "Previous page"}><ChevronLeft className="h-5 w-5" /></button>
        <button type="button" onClick={() => move(1)} className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white" aria-label={isSpanish ? "Siguiente página" : "Next page"}><ChevronRight className="h-5 w-5" /></button>
      </div>
    </section>
  );
}
