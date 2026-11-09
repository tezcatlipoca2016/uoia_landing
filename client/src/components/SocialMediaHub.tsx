import { useState } from "react";
import { Facebook, Instagram, ExternalLink, HeartHandshake, ChevronLeft, ChevronRight } from "lucide-react";
import { recentInstagramHighlights } from "@/lib/recentInstagramHighlights";

type SocialMediaHubProps = {
  isSpanish: boolean;
};

const instagramMoments: { src: string; alt: string; source?: string; en: string; es: string }[] = [
  ...recentInstagramHighlights.map(item => ({ ...item, en: item.en.title, es: item.es.title })),
  {
    src: "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg",
    alt: "UOIA student community activity",
    en: "Learning, friendship, and campus life",
    es: "Aprendizaje, amistad y vida en el campus",
  },
  {
    src: "/manus-storage/uni1vday_4dbc8069.jpg",
    alt: "UOIA students celebrating a community event",
    en: "Everyday moments worth sharing",
    es: "Momentos cotidianos que vale la pena compartir",
  },
  {
    src: "/manus-storage/WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg",
    alt: "UOIA students and educators enjoying campus life",
    en: "A campus where every learner belongs",
    es: "Un campus donde cada estudiante pertenece",
  },
];

function InstagramCommunitySlider({ isSpanish }: SocialMediaHubProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeMoment = instagramMoments[activeIndex];
  const copy = isSpanish
    ? { title: "Momentos de Instagram", follow: "Seguir en Instagram", previous: "Foto anterior", next: "Foto siguiente" }
    : { title: "Instagram moments", follow: "Follow on Instagram", previous: "Previous photo", next: "Next photo" };
  const move = (direction: number) => setActiveIndex((current) => (current + direction + instagramMoments.length) % instagramMoments.length);

  return (
    <div id="instagram-community-highlights" className="scroll-mt-24 overflow-hidden rounded-3xl border border-white/15 bg-white p-2 shadow-2xl">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-3">
        <p className="flex items-center gap-1.5 text-sm font-black text-slate-900"><Instagram className="h-4 w-4 text-fuchsia-600" /> {copy.title}</p>
        <a href="https://www.instagram.com/uone.international.academy/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-black text-fuchsia-700 hover:text-fuchsia-900">{copy.follow} <ExternalLink className="h-3 w-3" /></a>
      </div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-b-2xl bg-slate-100" role="region" aria-roledescription="carousel" aria-label={copy.title}>
        <img key={activeMoment.src} src={activeMoment.src} alt={activeMoment.alt} className="h-full w-full object-contain animate-in fade-in duration-500" />
        <button type="button" onClick={() => move(-1)} aria-label={copy.previous} className="absolute left-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-slate-950/60 text-white backdrop-blur-sm transition hover:bg-slate-950/90 focus:outline-none focus:ring-2 focus:ring-white"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" onClick={() => move(1)} aria-label={copy.next} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-slate-950/60 text-white backdrop-blur-sm transition hover:bg-slate-950/90 focus:outline-none focus:ring-2 focus:ring-white"><ChevronRight className="h-4 w-4" /></button>
        <div className="absolute inset-x-0 top-3 flex justify-center gap-1.5" aria-label={isSpanish ? "Seleccionar foto" : "Select photo"}>
          {instagramMoments.map((moment, index) => <button key={moment.src} type="button" onClick={() => setActiveIndex(index)} aria-label={`${isSpanish ? "Ir a foto" : "Go to photo"} ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} className={`h-1.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white ${index === activeIndex ? "w-5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"}`} />)}
        </div>
      </div>
      <div lang={isSpanish ? "es" : "en"} translate="no" className="notranslate px-3 py-4 text-slate-900">
        <p className="text-sm font-black leading-tight">{isSpanish ? activeMoment.es : activeMoment.en}</p>
        <p className="mt-1 text-xs text-slate-600">@uone.international.academy</p>
        <a href={activeMoment.source || "https://www.instagram.com/uone.international.academy/"} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-9 items-center gap-1 rounded text-xs font-bold text-fuchsia-800 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600">{activeMoment.source ? (isSpanish ? "Gráfico reciente · Ver publicación original" : "Recent graphic · View original post") : (isSpanish ? "Ver más en Instagram" : "View more on Instagram")}<ExternalLink aria-hidden="true" className="h-3 w-3" /><span className="sr-only">{isSpanish ? "(abre en una pestaña nueva)" : "(opens in a new tab)"}</span></a>
        <p className="mt-2 text-[11px] leading-4 text-slate-500">{isSpanish ? "Selección de publicaciones; no es un feed automático." : "Selected posts; not an automatically updating feed."}</p>
      </div>
    </div>
  );
}

export default function SocialMediaHub({ isSpanish }: SocialMediaHubProps) {
  const copy = isSpanish ? {
    eyebrow: "La comunidad UOIA en vivo",
    title: "Sigue las historias reales de nuestra comunidad.",
    body: "Visita nuestras cuentas oficiales para ver momentos del campus, proyectos de estudiantes y recomendaciones públicas en su contexto original.",
    facebook: "Facebook oficial", instagram: "Instagram oficial", recommendations: "Ver recomendaciones actuales", live: "Publicaciones actuales de Facebook", source: "Los comentarios y recomendaciones permanecen en Facebook para conservar su contexto y atribución originales.",
  } : {
    eyebrow: "The UOIA community, live",
    title: "Follow the real stories of our community.",
    body: "Visit our official channels for campus moments, student projects, and public recommendations in their original context.",
    facebook: "Official Facebook", instagram: "Official Instagram", recommendations: "View current recommendations", live: "Current Facebook posts", source: "Comments and recommendations remain on Facebook to preserve their original context and attribution.",
  };

  return (
    <section className="relative overflow-hidden bg-slate-950 py-24 lg:py-32">
      <div className="absolute -right-28 top-0 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="container relative z-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-teal-200"><HeartHandshake className="h-4 w-4" /> {copy.eyebrow}</div>
          <h2 className="mt-5 max-w-xl text-4xl font-black leading-[0.98] text-white lg:text-5xl">{copy.title}</h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 lg:text-lg">{copy.body}</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a href="https://www.facebook.com/universaloneacademy" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-left transition hover:-translate-y-1 hover:border-blue-300/60 hover:bg-blue-500/10 focus:outline-none focus:ring-2 focus:ring-teal-300">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white"><Facebook className="h-5 w-5" /></span><span><span className="block text-sm font-black text-white">{copy.facebook}</span><span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-slate-400">@universaloneacademy <ExternalLink className="h-3 w-3" /></span></span>
            </a>
            <a href="https://www.instagram.com/uone.international.academy/" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-left transition hover:-translate-y-1 hover:border-fuchsia-300/60 hover:bg-fuchsia-500/10 focus:outline-none focus:ring-2 focus:ring-teal-300">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400 text-white"><Instagram className="h-5 w-5" /></span><span><span className="block text-sm font-black text-white">{copy.instagram}</span><span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-slate-400">@uone.international.academy <ExternalLink className="h-3 w-3" /></span></span>
            </a>
          </div>
        </div>
        <div className="grid w-full gap-5 sm:grid-cols-2">
          <InstagramCommunitySlider isSpanish={isSpanish} />
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-white p-2 shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-3"><p className="text-sm font-black text-slate-900">{copy.live}</p><a href="https://www.facebook.com/universaloneacademy/reviews" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-black text-teal-700 hover:text-teal-900">{copy.recommendations} <ExternalLink className="h-3 w-3" /></a></div>
            <div className="h-[560px] overflow-y-auto overscroll-contain bg-white" aria-label={isSpanish ? "Cronología desplazable de Facebook" : "Scrollable Facebook timeline"}>
              <iframe title="Universal One International Academy Facebook feed" src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Funiversaloneacademy&tabs=timeline&width=420&height=900&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true" width="420" height="900" className="block h-[900px] w-[420px] max-w-none border-0" scrolling="yes" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" />
            </div>
            <p className="px-3 pb-3 pt-2 text-xs leading-relaxed text-slate-500">{copy.source}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
