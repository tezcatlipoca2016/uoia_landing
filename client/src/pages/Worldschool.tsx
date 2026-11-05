import { useEffect } from "react";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowLeft, ExternalLink, Leaf, MapPin, Microscope, Sprout, Users } from "lucide-react";
import { Link } from "wouter";

const features = [
  {
    icon: Sprout,
    en: {
      title: "Nature as a starting point",
      body: "The proposed stays connect learning with gardening, observing the natural world, and exploring how everyday choices can care for our environment.",
    },
    es: {
      title: "La naturaleza como punto de partida",
      body: "Las estancias propuestas conectan el aprendizaje con la jardinería, la observación de la naturaleza y la exploración de cómo nuestras decisiones cotidianas pueden cuidar el entorno.",
    },
  },
  {
    icon: Users,
    en: {
      title: "Culture, language & community",
      body: "The vision brings families together through local culture and English and Spanish learning with LIOTA. Yucatec Maya learning with local educators is planned, pending staffing.",
    },
    es: {
      title: "Cultura, idiomas y comunidad",
      body: "La propuesta reúne a familias a través de la cultura local y el aprendizaje de inglés y español con LIOTA. Se planea incluir maya yucateco con educadores locales, sujeto a la contratación del equipo.",
    },
  },
  {
    icon: Microscope,
    en: {
      title: "Hands-on S.T.E.A.M. discovery",
      body: "Proposed projects weave science, technology, engineering, arts, and mathematics into practical exploration, making room for curiosity, creative thinking, and learning by doing.",
    },
    es: {
      title: "Descubrimiento S.T.E.A.M. práctico",
      body: "Los proyectos propuestos combinan ciencia, tecnología, ingeniería, artes y matemáticas en experiencias prácticas, con espacio para la curiosidad, el pensamiento creativo y el aprendizaje haciendo.",
    },
  },
];

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4";

export default function Worldschool() {
  const { language } = useLanguage();
  const spanish = language === "es";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const copy = spanish
    ? {
        back: "Volver a Universal One",
        community: "Parte de la eco-comunidad Universal One",
        status: "Hub en desarrollo",
        title: "Worldschool Yucatán",
        subtitle: "Aprender en familia. Conectar con el mundo.",
        lead: "Universal One Worldschool Hub es un proyecto en desarrollo en Conkal, cerca de Mérida. Su propuesta de estancias de aprendizaje para familias reúne naturaleza, cultura y exploración práctica dentro de nuestra eco-comunidad.",
        location: "Conkal, Yucatán · cerca de Mérida",
        explore: "Visita Worldschool Yucatán",
        external: "Se abre en una pestaña nueva",
        imageAlt: "Integrantes de la comunidad Universal One conviven en la costa de Yucatán",
        caption: "Un momento de nuestra comunidad en Yucatán; no confirma las instalaciones propuestas del Hub.",
        featureLabel: "La propuesta de aprendizaje",
        featureTitle: "Raíces locales. Una mirada al mundo.",
        featureIntro: "Tres ejes que orientan las estancias propuestas; los detalles del programa aún requieren confirmación.",
        nextLabel: "Antes de planear tu estancia",
        nextTitle: "Una conversación primero. Los detalles, por escrito.",
        distinction: "Las admisiones de la Academia existente son un proceso separado de las estancias propuestas del Worldschool Hub. Una consulta no constituye una reservación.",
        confirmation: "Las fechas, el alojamiento, los precios, las instalaciones y los términos requieren confirmación por escrito antes de hacer planes o asumir compromisos.",
        guideTitle: "Tu siguiente paso",
        guideBody: "Revisa la guía para familias y prepara tus preguntas sobre el proyecto y su estado de desarrollo.",
        guide: "Lee la guía para familias",
      }
    : {
        back: "Back to Universal One",
        community: "Part of the Universal One eco-community",
        status: "Hub in development",
        title: "Worldschool Yucatán",
        subtitle: "Learn as a family. Connect with the world.",
        lead: "Universal One Worldschool Hub is in development in Conkal, near Mérida. Its proposed family learning stays bring nature, culture, and hands-on exploration together within our eco-community.",
        location: "Conkal, Yucatán · near Mérida",
        explore: "Visit Worldschool Yucatán",
        external: "Opens in a new tab",
        imageAlt: "Members of the Universal One community sharing a moment together on the Yucatán coast",
        caption: "A moment from our Yucatán community; not confirmation of the Hub’s proposed facilities.",
        featureLabel: "The learning vision",
        featureTitle: "Local roots. A wider world.",
        featureIntro: "Three themes guide the proposed stays; program details still require confirmation.",
        nextLabel: "Before planning a stay",
        nextTitle: "A conversation first. Details in writing.",
        distinction: "Existing Academy admissions are separate from the Worldschool Hub’s proposed stays. An inquiry is not a reservation.",
        confirmation: "Dates, housing, pricing, facilities, and terms require written confirmation before making plans or commitments.",
        guideTitle: "Your next step",
        guideBody: "Read the parent guide and prepare your questions about the project and its development status.",
        guide: "Read the parent guide",
      };

  return (
    <div className="min-h-screen min-w-0 bg-[#f8f5ec] text-emerald-950">
      <NavBar />
      <main lang={language} translate="no" className="notranslate min-w-0 pt-20">
        <section aria-labelledby="worldschool-title" className="border-b border-emerald-900/10 bg-[radial-gradient(ellipse_at_95%_25%,rgba(167,199,150,.23),transparent_55%)]">
          <div className="mx-auto max-w-7xl px-5 pb-12 pt-7 sm:px-8 sm:pb-16">
            <Link
              href="/"
              className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-emerald-800 hover:text-emerald-950 ${focusRing}`}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              {copy.back}
            </Link>

            <div className="mt-7 grid min-w-0 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs font-bold uppercase leading-5 tracking-[.13em] text-emerald-800">
                  <Leaf aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {copy.community}
                </p>
                <p className="mt-5 inline-flex rounded-full border border-emerald-800/20 bg-emerald-100/70 px-3 py-1.5 text-xs font-bold text-emerald-900">
                  {copy.status}
                </p>
                <h1 id="worldschool-title" className="mt-4 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                  {copy.title}
                </h1>
                <p className="mt-4 max-w-xl text-xl font-semibold leading-8 text-emerald-900 sm:text-2xl">
                  {copy.subtitle}
                </p>
                <p className="mt-5 max-w-2xl text-base leading-7 text-emerald-950/75">
                  {copy.lead}
                </p>
                <p className="mt-5 flex items-center gap-2 text-sm font-medium text-emerald-800">
                  <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {copy.location}
                </p>
                <div className="mt-7">
                  <a
                    href="https://worldschoolyucatan.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-12 max-w-full items-center justify-center gap-3 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[.98] ${focusRing}`}
                  >
                    <span>{copy.explore}</span>
                    <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span className="sr-only">({copy.external})</span>
                  </a>
                  <p className="mt-3 text-xs text-emerald-950/65">worldschoolyucatan.com · {copy.external}</p>
                </div>
              </div>

              <figure className="mx-auto w-full min-w-0 max-w-xl lg:justify-self-end">
                <div className="overflow-hidden rounded-2xl border border-emerald-900/15 bg-[#eef1e4] p-2 shadow-[0_12px_35px_-20px_rgba(6,78,59,.4)]">
                  <img
                    src="/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg"
                    alt={copy.imageAlt}
                    width={1600}
                    height={1200}
                    decoding="async"
                    className="block h-auto w-full rounded-xl object-contain"
                  />
                </div>
                <figcaption className="mt-3 px-1 text-xs leading-5 text-emerald-950/65">
                  {copy.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section aria-labelledby="worldschool-features" className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-800">{copy.featureLabel}</p>
            <h2 id="worldschool-features" className="mt-3 text-3xl font-black tracking-tight">{copy.featureTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-emerald-950/70">{copy.featureIntro}</p>
          </div>
          <div className="mt-7 grid min-w-0 gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const item = spanish ? feature.es : feature.en;
              const Icon = feature.icon;
              return (
                <article key={feature.en.title} className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white/75 p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold leading-6">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-emerald-950/75">{item.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="worldschool-next" className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 sm:pb-16">
          <div className="grid min-w-0 gap-7 rounded-3xl border border-emerald-900/15 bg-[#e9eee1] p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-800">{copy.nextLabel}</p>
              <h2 id="worldschool-next" className="mt-3 max-w-xl text-2xl font-black leading-tight sm:text-3xl">{copy.nextTitle}</h2>
              <p className="mt-4 text-sm leading-6 text-emerald-950/80">{copy.distinction}</p>
              <p className="mt-3 text-sm font-semibold leading-6 text-emerald-950">{copy.confirmation}</p>
            </div>
            <div className="min-w-0 border-t border-emerald-900/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <h3 className="text-lg font-bold">{copy.guideTitle}</h3>
              <p className="mt-3 text-sm leading-6 text-emerald-950/75">{copy.guideBody}</p>
              <a
                href="https://worldschoolyucatan.com/parent-guide"
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-4 inline-flex min-h-11 max-w-full items-center gap-2 rounded-md text-sm font-bold text-emerald-900 underline decoration-emerald-900/40 underline-offset-4 hover:decoration-emerald-900 ${focusRing}`}
              >
                <span>{copy.guide}</span>
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="sr-only">({copy.external})</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
