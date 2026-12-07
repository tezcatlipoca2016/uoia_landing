import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Quote } from "lucide-react";

type ParentRecommendationsCarouselProps = {
  isSpanish: boolean;
};

// Saved source wording, attribution, roles, and reporting dates are preserved verbatim.
// The counterpart-language translations are editorial translations, not new reviews.
const recommendations = [
  {
    quote:
      "Amazing experience for my son. The school feels more like a family than a school. Perfect environment for kids in a new country, or learning a second language.",
    translation:
      "Una experiencia increíble para mi hijo. La escuela se siente más como una familia que como una escuela. Un ambiente perfecto para niños que están en un país nuevo o aprendiendo un segundo idioma.",
    originalLanguage: "en",
    author: "Lindseigh S.",
    roleEn: "UOIA parent",
    roleEs: "Mamá de UOIA",
    date: "February 2022",
    dateEs: "febrero de 2022",
    dateTime: "2022-02",
  },
  {
    quote:
      "Muy recomendable para todos los papás que buscamos que el aprendizaje sea práctico, divertido y de interés para los niños, y que aprendan el inglés de manera cotidiana.",
    translation:
      "Highly recommended for all of us parents who want learning to be practical, fun, and interesting for children, and for them to learn English in everyday life.",
    originalLanguage: "es",
    author: "DamaMolikii D.",
    roleEn: "UOIA parent",
    roleEs: "Mamá de UOIA",
    date: "November 2020",
    dateEs: "noviembre de 2020",
    dateTime: "2020-11",
  },
  {
    quote:
      "Incredible way of learning! The environment for the kids is great, the teachers are awesome, and kids just love their classes!",
    translation:
      "¡Una forma increíble de aprender! El ambiente para los niños es excelente, los maestros son increíbles y ¡a los niños les encantan sus clases!",
    originalLanguage: "en",
    author: "Alexa Q.",
    roleEn: "UOIA family recommendation",
    roleEs: "Recomendación de familia UOIA",
    date: "November 2020",
    dateEs: "noviembre de 2020",
    dateTime: "2020-11",
  },
  {
    quote:
      "Ser maestro en esta academia es de lo mejor. Los chicos siempre tienen energía para aprender nuevas habilidades; el área de tecnología es una cosa maravillosa que les encanta mucho.",
    translation:
      "Being a teacher at this academy is one of the best experiences. The kids always have energy to learn new skills; the technology area is a wonderful thing that they really love.",
    originalLanguage: "es",
    author: "Luis T.",
    roleEn: "UOIA educator",
    roleEs: "Educador de UOIA",
    date: "May 2024",
    dateEs: "mayo de 2024",
    dateTime: "2024-05",
  },
  {
    quote:
      "I love the community and the environment they are cultivating for young adults to become global citizens. Being a former student of the founder, I still use and apply the information I learned as a young person.",
    translation:
      "Me encanta la comunidad y el ambiente que están cultivando para que los jóvenes se conviertan en ciudadanos del mundo. Como exalumno del fundador, sigo usando y aplicando lo que aprendí cuando era joven.",
    originalLanguage: "en",
    author: "Jamar H.-M.",
    roleEn: "Former student & community member",
    roleEs: "Exalumno y miembro de la comunidad",
    date: "February 2021",
    dateEs: "febrero de 2021",
    dateTime: "2021-02",
  },
] as const;

const controlClassName =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#ccd5c5] bg-white px-3 text-sm font-semibold text-[#143d32] hover:bg-[#edf0e4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143d32]";

export default function ParentRecommendationsCarousel({
  isSpanish,
}: ParentRecommendationsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const copy = isSpanish
    ? {
        eyebrow: "Recomendaciones seleccionadas de Facebook",
        title: "Pertenecer, en sus propias palabras.",
        body: "Una selección guardada de cinco recomendaciones públicas de familias, un educador y un exalumno. No es un feed de Facebook en tiempo real.",
        original: "Recomendación pública en Facebook",
        source: "Ver las recomendaciones en Facebook",
        newTab: "se abre en una pestaña nueva",
        previous: "Ver recomendación anterior",
        next: "Ver siguiente recomendación",
        previousShort: "Anterior",
        nextShort: "Siguiente",
        item: "Recomendación",
        of: "de",
        select: "Ver recomendación",
        navigation: "Elegir una recomendación",
        instructions:
          "Usa las flechas izquierda y derecha para cambiar de recomendación; Inicio y Fin para ir a la primera o la última. También puedes deslizar el dedo.",
        translation: "Traducción al español · original en inglés",
        originalLabel: "Original en español",
        readOriginal: "Leer el original en inglés",
      }
    : {
        eyebrow: "Selected Facebook recommendations",
        title: "A sense of belonging, in their words.",
        body: "A saved selection of five public recommendations from families, an educator, and a former student. Not a live Facebook feed.",
        original: "Public Facebook recommendation",
        source: "View the recommendations on Facebook",
        newTab: "opens in a new tab",
        previous: "View previous recommendation",
        next: "View next recommendation",
        previousShort: "Previous",
        nextShort: "Next",
        item: "Recommendation",
        of: "of",
        select: "View recommendation",
        navigation: "Choose a recommendation",
        instructions:
          "Use Left and Right arrow keys to change recommendations; Home and End to go to the first or last. You can also swipe.",
        translation: "English translation · original in Spanish",
        originalLabel: "Original in English",
        readOriginal: "Read the original Spanish wording",
      };

  const recommendation = recommendations[activeIndex];
  const isTranslation =
    recommendation.originalLanguage !== (isSpanish ? "es" : "en");
  const slideLabel = `${copy.item} ${activeIndex + 1} ${copy.of} ${recommendations.length}: ${recommendation.author}`;
  const move = (direction: number) => {
    setActiveIndex(
      current =>
        (current + direction + recommendations.length) % recommendations.length
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    // Keep native links, disclosures, and any editable content independent of carousel keys.
    if (
      (event.target as HTMLElement).closest(
        "a, details, input, textarea, select, [contenteditable='true']"
      )
    )
      return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") setActiveIndex(0);
    else if (event.key === "End") setActiveIndex(recommendations.length - 1);
    else move(event.key === "ArrowLeft" ? -1 : 1);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStart.current = null;
    if (
      event.touches.length !== 1 ||
      (event.target as HTMLElement).closest("a, button, details")
    )
      return;
    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    // A deliberate horizontal gesture only; ordinary page scrolling remains native.
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
      move(dx < 0 ? 1 : -1);
  };

  return (
    <section
      id="family-recommendations"
      aria-labelledby="family-recommendations-title"
      lang={isSpanish ? "es-MX" : "en"}
      translate="no"
      className="public-home-section notranslate border-y border-[#ccd5c5] bg-[#f5f4ea] text-[#143d32]"
    >
      <div className="container">
        <div className="facebook-recommendation-layout grid gap-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-12">
          <header>
            <p className="public-eyebrow">
              <Quote className="h-4 w-4 shrink-0" aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h2 id="family-recommendations-title">{copy.title}</h2>
            <p className="max-w-lg text-base leading-relaxed text-[#516158]">
              {copy.body}
            </p>
            <a
              href="https://www.facebook.com/universaloneacademy/reviews"
              target="_blank"
              rel="noopener noreferrer"
              data-facebook-source
              className="facebook-recommendation-source public-text-link rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143d32]"
            >
              {copy.source}
              <ExternalLink
                className="ml-2 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span className="sr-only"> ({copy.newTab})</span>
            </a>
          </header>

          <div
            role="region"
            aria-roledescription={isSpanish ? "carrusel" : "carousel"}
            aria-labelledby="family-recommendations-title"
            aria-describedby="family-recommendations-instructions"
            aria-keyshortcuts="ArrowLeft ArrowRight Home End"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => {
              touchStart.current = null;
            }}
            data-facebook-card
            className="facebook-recommendation-card min-w-0 touch-pan-y rounded-2xl border border-[#ccd5c5] bg-[#fffef9] p-5 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143d32] sm:p-8"
          >
            <p id="family-recommendations-instructions" className="sr-only">
              {copy.instructions}
            </p>
            <div
              className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#516158]"
              aria-hidden="true"
            >
              <span>
                {copy.item} {activeIndex + 1} {copy.of} {recommendations.length}
              </span>
              <time dateTime={recommendation.dateTime}>
                {isSpanish ? recommendation.dateEs : recommendation.date}
              </time>
            </div>

            <figure
              id="family-recommendation-slide"
              key={recommendation.author}
              role="group"
              aria-roledescription={isSpanish ? "diapositiva" : "slide"}
              aria-label={slideLabel}
              className="m-0 mt-6"
            >
              <p className="text-xs font-semibold text-[#416643]">
                {isTranslation ? copy.translation : copy.originalLabel}
              </p>
              <blockquote className="mt-3 break-words font-serif text-2xl font-medium leading-relaxed text-[#143d32] sm:text-[1.75rem]">
                “
                {isTranslation
                  ? recommendation.translation
                  : recommendation.quote}
                ”
              </blockquote>
              <figcaption className="mt-6 border-t border-[#ccd5c5] pt-4">
                <p className="font-bold">{recommendation.author}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#516158]">
                  {isSpanish ? recommendation.roleEs : recommendation.roleEn}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#516158]">
                  {copy.original} ·{" "}
                  <time dateTime={recommendation.dateTime}>
                    {isSpanish ? recommendation.dateEs : recommendation.date}
                  </time>
                </p>
              </figcaption>
              {isTranslation && (
                <details className="mt-4 border-t border-[#ccd5c5] text-sm text-[#516158]">
                  <summary className="min-h-11 cursor-pointer rounded-sm py-3 font-semibold text-[#143d32] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143d32]">
                    {copy.readOriginal}
                  </summary>
                  <blockquote
                    lang={recommendation.originalLanguage}
                    className="break-words pb-2 leading-relaxed"
                  >
                    “{recommendation.quote}”
                  </blockquote>
                </details>
              )}
            </figure>

            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="sr-only"
            >
              {slideLabel}
            </p>
            <div className="mt-6 border-t border-[#ccd5c5] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => move(-1)}
                  aria-label={copy.previous}
                  aria-controls="family-recommendation-slide"
                  className={controlClassName}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.previousShort}</span>
                </button>
                <button
                  type="button"
                  onClick={() => move(1)}
                  aria-label={copy.next}
                  aria-controls="family-recommendation-slide"
                  className={controlClassName}
                >
                  <span>{copy.nextShort}</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div
                className="mt-3 flex flex-wrap justify-center gap-1"
                role="group"
                aria-label={copy.navigation}
              >
                {recommendations.map((item, index) => (
                  <button
                    key={item.author}
                    type="button"
                    aria-label={`${copy.select} ${index + 1} ${copy.of} ${recommendations.length}: ${item.author}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    aria-controls="family-recommendation-slide"
                    onClick={() => setActiveIndex(index)}
                    className={`grid min-h-11 min-w-11 place-items-center rounded-full border text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143d32] ${index === activeIndex ? "border-[#143d32] bg-[#143d32] text-white" : "border-[#ccd5c5] bg-white text-[#143d32] hover:bg-[#edf0e4]"}`}
                  >
                    <span aria-hidden="true">{index + 1}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
