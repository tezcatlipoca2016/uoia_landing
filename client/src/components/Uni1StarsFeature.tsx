import { useId } from "react";
import { BookOpen, ExternalLink, Gamepad2, ShieldCheck } from "lucide-react";

type Uni1StarsFeatureProps = {
  isSpanish: boolean;
};

const DESTINATION_URL = "https://uni1stars-e47huwxu.manus.space/";
const ARTWORK_URL =
  "/manus-storage/uni1stars-football-learning_67815250.webp";

export default function Uni1StarsFeature({
  isSpanish,
}: Uni1StarsFeatureProps) {
  const instanceId = useId();
  const headingId = `uni1-stars-heading-${instanceId}`;
  const linkNoteId = `uni1-stars-link-note-${instanceId}`;

  const copy = isSpanish
    ? {
        eyebrow: "Para estudiantes deportistas y las familias que los apoyan",
        headlineFirst: "Aprende el juego.",
        headlineSecond: "Desarrolla tu próxima habilidad.",
        introduction:
          "Una plataforma de aprendizaje de fútbol juvenil con 36 lecciones breves y formas interactivas de explorar los fundamentos del juego.",
        complement:
          "Pensada para complementar el entrenamiento en la cancha, no para sustituirlo: una manera de seguir aprendiendo entre prácticas, al ritmo de cada familia.",
        lessons: "Lecciones breves de fútbol",
        games: "Juegos de entrenamiento interactivos",
        fairPlay: "Táctica y juego limpio",
        open: "Abrir",
        linkNote:
          "Se abre en una pestaña nueva. El acceso para miembros está en el sitio de destino.",
        imageAlt:
          "Ilustración de jugadores de fútbol de la plataforma UNI1 Stars FC.",
        captionStart: "Ilustración de aprendizaje de fútbol de",
      }
    : {
        eyebrow: "For student athletes & the families cheering them on",
        headlineFirst: "Learn the game.",
        headlineSecond: "Build your next skill.",
        introduction:
          "A youth soccer-learning platform with 36 bite-sized lessons and interactive ways to explore the fundamentals of the game.",
        complement:
          "Made to complement on-field training, not replace it: a way to keep learning between practices, at your family's pace.",
        lessons: "Short football lessons",
        games: "Interactive training games",
        fairPlay: "Tactics and fair play",
        open: "Open",
        linkNote:
          "Opens in a new tab. Member sign-in is on the destination site.",
        imageAlt:
          "Football-player artwork from the UNI1 Stars FC learning platform.",
        captionStart: "Football-learning artwork from",
      };

  const features = [
    { Icon: BookOpen, label: copy.lessons },
    { Icon: Gamepad2, label: copy.games },
    { Icon: ShieldCheck, label: copy.fairPlay },
  ];

  return (
    <section
      id="uni1-stars-athletes"
      aria-labelledby={headingId}
      lang={isSpanish ? "es" : "en"}
      translate="no"
      className="notranslate scroll-mt-24 border-y border-emerald-900/10 bg-[#fbfaf4] py-14 text-emerald-950 sm:py-20 lg:py-24"
    >
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 xl:gap-20">
          <div className="min-w-0">
            <p className="mb-5 flex items-start gap-3 text-xs font-semibold leading-relaxed tracking-[0.12em] text-emerald-800 sm:text-sm">
              <span
                aria-hidden="true"
                className="mt-2 h-0.5 w-8 shrink-0 bg-[#ad812d]"
              />
              <span>{copy.eyebrow}</span>
            </p>

            <p className="mb-5 inline-flex rounded-full border border-emerald-800/15 bg-emerald-100/60 px-4 py-1.5 text-sm font-bold tracking-wide text-emerald-900">
              <span translate="no" className="notranslate">
                UNI1 Stars FC
              </span>
            </p>

            <h2
              id={headingId}
              className="max-w-2xl text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl xl:text-5xl"
            >
              <span className="block">{copy.headlineFirst}</span>
              <span className="mt-1 block text-emerald-700">
                {copy.headlineSecond}
              </span>
            </h2>

            <div className="mt-6 max-w-xl space-y-3 text-base leading-relaxed text-emerald-950/80 sm:text-lg">
              <p>{copy.introduction}</p>
              <p>{copy.complement}</p>
            </div>

            <ul className="my-7 flex flex-wrap gap-2.5">
              {features.map(({ Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white px-3 py-2.5 text-sm font-medium leading-snug text-emerald-900"
                >
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-emerald-700"
                    strokeWidth={1.8}
                  />
                  <span>{label}</span>
                </li>
              ))}
            </ul>

            <a
              href={DESTINATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-describedby={linkNoteId}
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-emerald-900 px-6 py-3.5 text-base font-semibold text-white shadow-[0_6px_18px_rgba(6,78,59,0.14)] hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4 focus-visible:ring-offset-[#fbfaf4] motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.97]"
            >
              <span>
                {copy.open}{" "}
                <span translate="no" className="notranslate">
                  UNI1 Stars FC
                </span>
              </span>
              <ExternalLink
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
              />
            </a>
            <p
              id={linkNoteId}
              className="mt-3 max-w-md text-xs leading-relaxed text-emerald-950/75 sm:text-sm"
            >
              {copy.linkNote}
            </p>
          </div>

          <figure className="relative min-w-0 rounded-[1.75rem] border border-emerald-900/10 bg-[#f0f6ed] p-3 shadow-[0_20px_60px_-30px_rgba(6,78,59,0.25)] sm:p-5 lg:rotate-1">
            <div
              aria-hidden="true"
              className="absolute -top-2 right-8 h-1 w-16 rounded-full bg-[#ad812d]"
            />
            <div className="overflow-hidden rounded-[1.1rem] border border-emerald-900/10 bg-emerald-950">
              <img
                src={ARTWORK_URL}
                width={1920}
                height={823}
                alt={copy.imageAlt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full object-contain"
              />
            </div>
            <figcaption className="px-2 pb-1 pt-4 text-center text-xs leading-relaxed text-emerald-950/75 sm:text-sm">
              {copy.captionStart}{" "}
              <span translate="no" className="notranslate">
                UNI1 Stars FC
              </span>
              .
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
