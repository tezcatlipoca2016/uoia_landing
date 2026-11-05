import { ArrowRight, ExternalLink, Leaf, MapPin } from "lucide-react";
import { Link } from "wouter";

export default function WorldschoolCommunityFeature({ isSpanish }: { isSpanish: boolean }) {
  const copy = isSpanish ? {
    eyebrow: "PARTE DE NUESTRA ECO-COMUNIDAD",
    title: "Worldschool Yucatán",
    headline: "Aprender. Explorar. Echar raíces.",
    body: "Una nueva ruta de Universal One para familias que imaginan una estancia en Yucatán: naturaleza, idiomas, cultura local y descubrimientos S.T.E.A.M. en comunidad.",
    place: "Conkal, cerca de Mérida, México",
    status: "Hub en desarrollo",
    pillars: ["Naturaleza y huerto", "Idiomas y cultura", "Conexión entre familias"],
    explore: "Conoce nuestra eco-comunidad",
    website: "Visita Worldschool Yucatán",
    note: "Las estancias del Hub son una propuesta en desarrollo, separada de la admisión escolar. Fechas, alojamiento, precios y condiciones requieren confirmación por escrito.",
    caption: "Un momento de nuestra comunidad en Yucatán; no confirma las instalaciones propuestas del Hub.",
    alt: "Integrantes de la comunidad Universal One conviven en la costa de Yucatán",
  } : {
    eyebrow: "PART OF OUR ECO-COMMUNITY",
    title: "Worldschool Yucatán",
    headline: "Learn. Explore. Put down roots.",
    body: "A new Universal One pathway for families imagining a stay in Yucatán: nature, languages, local culture, and hands-on S.T.E.A.M. discoveries in community.",
    place: "Conkal, near Mérida, Mexico",
    status: "Hub in development",
    pillars: ["Nature & gardening", "Languages & culture", "Family connections"],
    explore: "See our eco-community overview",
    website: "Visit Worldschool Yucatán",
    note: "Hub stays are a proposal in development, separate from school admissions. Dates, housing, pricing, and terms require written confirmation.",
    caption: "A moment from our Yucatán community; not confirmation of the Hub’s proposed facilities.",
    alt: "Members of the Universal One community sharing a moment together on the Yucatán coast",
  };

  return (
    <section id="worldschool-community" lang={isSpanish ? "es" : "en"} translate="no" aria-labelledby="worldschool-community-title" className="notranslate scroll-mt-24 overflow-hidden border-y border-emerald-100 bg-[#f5f7ed] py-16 text-slate-950 sm:py-20">
      <div className="container">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-emerald-800"><Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />{copy.eyebrow}</p>
            <h2 id="worldschool-community-title" className="mt-5 text-4xl font-black tracking-tight text-[#173d2e] sm:text-5xl">{copy.title}</h2>
            <p className="mt-3 text-2xl font-bold leading-tight text-emerald-900 sm:text-3xl">{copy.headline}</p>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg">{copy.body}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold">
              <span className="inline-flex items-center gap-1.5 text-emerald-900"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{copy.place}</span>
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">{copy.status}</span>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {copy.pillars.map(item => <li key={item} className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-sm font-semibold text-emerald-900">{item}</li>)}
            </ul>
            <div className="mt-8 flex flex-col items-start gap-3">
              <a href="https://worldschoolyucatan.com/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-xl bg-[#1b5b3f] px-5 py-3.5 text-sm font-black text-white shadow-sm transition-colors duration-150 hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 motion-safe:active:scale-[0.98]">{copy.website}<ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only">{isSpanish ? "(abre en una pestaña nueva)" : "(opens in a new tab)"}</span></a>
              <p className="text-xs font-medium text-emerald-800">worldschoolyucatan.com</p>
              <Link href="/worldschool" className="inline-flex min-h-11 max-w-full items-center gap-2 rounded text-sm font-bold text-emerald-900 underline underline-offset-4 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">{copy.explore}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
            </div>
            <p className="mt-6 max-w-2xl text-xs leading-5 text-slate-600">{copy.note}</p>
          </div>
          <figure className="mx-auto w-full max-w-xl min-w-0">
            <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white p-2 shadow-xl shadow-emerald-950/10">
              <img src="/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg" width={1600} height={1200} alt={copy.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl object-contain" />
            </div>
            <figcaption className="mt-3 px-2 text-xs leading-5 text-slate-600">{copy.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
