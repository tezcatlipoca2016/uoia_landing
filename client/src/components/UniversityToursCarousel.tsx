import { useState } from "react";
import { ChevronLeft, ChevronRight, GraduationCap, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const tourPhotos = [
  "/manus-storage/IMG-20230622-WA0088_f47315d5.jpg",
  "/manus-storage/IMG-20230622-WA0090_cdd52ece.jpg",
  "/manus-storage/IMG-20230622-WA0091_342675a9.jpg",
  "/manus-storage/IMG-20230622-WA0124_74ef7f77.jpg",
  "/manus-storage/IMG-20230622-WA0125_2e64f1d5.jpg",
  "/manus-storage/IMG-20230622-WA0126_67a54097.jpg",
  "/manus-storage/IMG-20230622-WA0128-Copy_43c038bd.jpg",
  "/manus-storage/IMG-20230622-WA0143-Copy_b6512dcf.jpg",
  "/manus-storage/IMG-20230622-WA0144-Copy_aa699939.jpg",
  "/manus-storage/IMG-20230622-WA0148_24a3f0c8.jpg",
  "/manus-storage/IMG-20230626-WA0050_bd0aeba6.jpg",
  "/manus-storage/IMG-20230626-WA0051_1b8e965f.jpg",
  "/manus-storage/IMG-20230626-WA0053_2dc26da2.jpg",
];

export default function UniversityToursCarousel() {
  const { language } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const isSpanish = language === "es";
  const copy = isSpanish
    ? {
        eyebrow: "Giras universitarias",
        title: "Conversaciones que llevan el aprendizaje más lejos.",
        body: "Durante una gira universitaria de YES Yucatán English Summit, compartimos una conversación sobre el poder de la IA, la adquisición del lenguaje y el aprendizaje del inglés.",
        location: "YES Yucatán English Summit",
        previous: "Foto anterior",
        next: "Foto siguiente",
        select: "Seleccionar foto",
        photo: "Ir a la foto",
        counter: "foto",
        alt: "Fotografía de la gira universitaria de UOIA en YES Yucatán English Summit",
      }
    : {
        eyebrow: "University tours",
        title: "Conversations that take learning further.",
        body: "During a YES Yucatán English Summit university tour, we shared a conversation about the power of AI, language acquisition, and English learning.",
        location: "YES Yucatán English Summit",
        previous: "Previous photo",
        next: "Next photo",
        select: "Select photo",
        photo: "Go to photo",
        counter: "photo",
        alt: "UOIA university tour photo at the YES Yucatán English Summit",
      };

  const move = (direction: number) => setActiveIndex((current) => (current + direction + tourPhotos.length) % tourPhotos.length);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-teal-50 py-20 lg:py-28">
      <div className="absolute -left-28 top-8 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl" />
      <div className="absolute -right-28 bottom-0 h-80 w-80 rounded-full bg-teal-200/50 blur-3xl" />
      <div className="container relative grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-amber-900"><GraduationCap className="h-4 w-4" /> {copy.eyebrow}</div>
          <h2 className="mt-5 max-w-xl text-4xl font-black leading-[0.98] text-slate-950 lg:text-5xl">{copy.title}</h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 lg:text-lg">{copy.body}</p>
          <p className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-teal-800"><MapPin className="h-4 w-4" /> {copy.location}</p>
        </div>

        <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-3 shadow-[0_22px_70px_rgba(15,23,42,0.14)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.45rem] bg-slate-100" role="region" aria-roledescription="carousel" aria-label={copy.eyebrow}>
            <img key={tourPhotos[activeIndex]} src={tourPhotos[activeIndex]} alt={copy.alt} className="h-full w-full animate-in fade-in object-contain duration-500" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent px-5 pb-5 pt-20"><p className="text-sm font-bold text-white">{copy.location}</p><p className="mt-0.5 text-xs text-white/75">{activeIndex + 1} / {tourPhotos.length}</p></div>
            <button type="button" onClick={() => move(-1)} aria-label={copy.previous} className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-slate-950/55 text-white backdrop-blur transition hover:bg-slate-950/90 focus:outline-none focus:ring-2 focus:ring-white"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => move(1)} aria-label={copy.next} className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-slate-950/55 text-white backdrop-blur transition hover:bg-slate-950/90 focus:outline-none focus:ring-2 focus:ring-white"><ChevronRight className="h-5 w-5" /></button>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5" aria-label={copy.select}>{tourPhotos.map((photo, index) => <button key={photo} type="button" onClick={() => setActiveIndex(index)} aria-label={`${copy.photo} ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} className={`h-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-teal-700 ${index === activeIndex ? "w-6 bg-teal-700" : "w-2 bg-slate-300 hover:bg-slate-500"}`} />)}</div>
        </div>
      </div>
    </section>
  );
}
