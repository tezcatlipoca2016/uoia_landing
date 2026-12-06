import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import EditorialPhotoCarousel, {
  type EditorialPhotoSlide,
} from "./EditorialPhotoCarousel";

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

// The original gallery documents one Summit visit. Keep captions grounded in
// that context rather than assigning unverified people, venues, or outcomes.
const tourSlides: EditorialPhotoSlide[] = tourPhotos.map((src, index) => ({
  src,
  alt: `UOIA university tour photo at the YES Yucatán English Summit — photo ${index + 1}`,
  altEs: `Fotografía de la gira universitaria de UOIA en YES Yucatán English Summit — foto ${index + 1}`,
  en: {
    title: "YES Yucatán English Summit",
    body: "University tour · AI, language acquisition, and English learning.",
  },
  es: {
    title: "YES Yucatán English Summit",
    body: "Gira universitaria · IA, adquisición del lenguaje y aprendizaje del inglés.",
  },
}));

export default function UniversityToursCarousel() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const copy = isSpanish
    ? {
        eyebrow: "Giras universitarias",
        title: "Conversaciones que llevan el aprendizaje más lejos.",
        body: "Durante una gira universitaria de YES Yucatán English Summit, compartimos una conversación sobre el poder de la IA, la adquisición del lenguaje y el aprendizaje del inglés.",
        location: "YES Yucatán English Summit",
        galleryLabel:
          "Galería de la gira universitaria de UOIA en YES Yucatán English Summit",
        galleryNote: "Una mirada a la gira",
        visitLabel: "Conoce UOIA",
        visit: "Agenda una visita a UOIA",
      }
    : {
        eyebrow: "University tours",
        title: "Conversations that take learning further.",
        body: "During a YES Yucatán English Summit university tour, we shared a conversation about the power of AI, language acquisition, and English learning.",
        location: "YES Yucatán English Summit",
        galleryLabel:
          "UOIA university tour gallery at the YES Yucatán English Summit",
        galleryNote: "A look inside the tour",
        visitLabel: "Get to know UOIA",
        visit: "Schedule a visit to UOIA",
      };

  return (
    <section
      id="university-tours"
      aria-labelledby="university-tours-title"
      lang={isSpanish ? "es-MX" : "en"}
      translate="no"
      className="notranslate relative overflow-hidden border-y border-emerald-950/10 bg-[#f8f5ee] py-16 text-emerald-950 sm:py-20 lg:py-28"
    >
      <div className="container">
        <div className="mb-8 flex items-center gap-3 border-b border-emerald-950/15 pb-5 lg:mb-12">
          <GraduationCap
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-emerald-800"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.2em]">
            {copy.eyebrow}
          </p>
          <span
            aria-hidden="true"
            className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-700"
          />
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 xl:gap-20">
          <div className="lg:pt-4">
            <h2
              id="university-tours-title"
              className="max-w-xl font-serif text-4xl font-medium leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-[3.4rem] xl:text-6xl"
            >
              {copy.title}
            </h2>
            <p className="mt-6 max-w-lg text-base leading-8 text-emerald-950/75 sm:text-lg">
              {copy.body}
            </p>
            <p className="mt-7 flex items-start gap-2.5 text-sm font-medium leading-6 text-emerald-800">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              {copy.location}
            </p>

            <div className="mt-10 max-w-lg border-t border-emerald-950/15 pt-6 lg:mt-12">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
                {copy.visitLabel}
              </p>
              <Link
                href="/schedule-visit"
                className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-emerald-950 px-5 py-3 text-sm font-semibold text-[#f8f5ee] transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f8f5ee] motion-safe:active:scale-[0.97]"
              >
                {copy.visit}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
              {copy.galleryNote}
            </p>
            <EditorialPhotoCarousel
              slides={tourSlides}
              isSpanish={isSpanish}
              label={copy.galleryLabel}
              id="university-tour-gallery"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
