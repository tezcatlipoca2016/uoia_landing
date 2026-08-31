import { Facebook, Instagram, ExternalLink, HeartHandshake } from "lucide-react";

type SocialMediaHubProps = {
  isSpanish: boolean;
};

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
      <div className="container relative z-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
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
        <div className="w-full max-w-[360px] justify-self-center overflow-hidden rounded-3xl border border-white/15 bg-white p-2 shadow-2xl lg:justify-self-end">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3"><p className="text-sm font-black text-slate-900">{copy.live}</p><a href="https://www.facebook.com/universaloneacademy/reviews" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-black text-teal-700 hover:text-teal-900">{copy.recommendations} <ExternalLink className="h-3.5 w-3.5" /></a></div>
          <div className="h-[430px] overflow-hidden bg-white">
            <iframe title="Universal One International Academy Facebook feed" src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Funiversaloneacademy&tabs=timeline&width=420&height=430&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true" width="420" height="430" className="block h-[430px] w-[420px] max-w-none border-0" scrolling="no" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" />
          </div>
          <p className="px-4 pb-3 pt-2 text-xs leading-relaxed text-slate-500">{copy.source}</p>
        </div>
      </div>
    </section>
  );
}
