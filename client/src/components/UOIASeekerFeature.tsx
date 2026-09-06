import { BookOpen, HeartHandshake, Sparkles } from "lucide-react";

type UOIASeekerFeatureProps = {
  isSpanish: boolean;
};

export default function UOIASeekerFeature({ isSpanish }: UOIASeekerFeatureProps) {
  const copy = isSpanish
    ? {
        eyebrow: "Nuestro nuevo compañero",
        title: "Conoce a UOIA Seeker.",
        body: "Un compañero curioso creado para celebrar el conocimiento, la exploración y el deseo de crecer. UOIA Seeker lleva el nuevo escudo de Universal One International Academy y ayuda a dar la bienvenida a cada estudiante en su camino.",
        values: [
          { title: "Curiosidad", body: "Las grandes preguntas son un buen comienzo." },
          { title: "Conocimiento", body: "Aprender con propósito, práctica y guía." },
          { title: "Comunidad", body: "Crecer junto a personas que te conocen." },
        ],
        artworkAlt: "UOIA Seeker, la nueva mascota azul y dorada de Universal One International Academy, junto al escudo y la paleta de la marca.",
        note: "Una identidad diseñada para acompañar a los estudiantes mientras exploran, aprenden y avanzan.",
      }
    : {
        eyebrow: "Our new learning companion",
        title: "Meet UOIA Seeker.",
        body: "A curious companion created to celebrate knowledge, exploration, and the desire to grow. UOIA Seeker carries the refreshed Universal One International Academy crest and welcomes every learner on their path.",
        values: [
          { title: "Curiosity", body: "Big questions are a powerful place to begin." },
          { title: "Knowledge", body: "Learning with purpose, practice, and guidance." },
          { title: "Community", body: "Growing alongside people who know you." },
        ],
        artworkAlt: "UOIA Seeker, the new blue and gold Universal One International Academy mascot, shown with the academy crest and brand palette.",
        note: "An identity designed to accompany learners as they explore, learn, and move forward.",
      };

  const icons = [Sparkles, BookOpen, HeartHandshake];

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_7%_18%,rgba(234,179,8,0.18),transparent_25%),radial-gradient(circle_at_91%_82%,rgba(30,86,165,0.16),transparent_28%),linear-gradient(135deg,#fffcf4_0%,#f7fbff_48%,#fffaf0_100%)] py-20 lg:py-28">
      <div className="container relative grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-amber-100/80 px-4 py-2 text-xs font-black uppercase tracking-[0.15em] text-blue-950"><Sparkles className="h-4 w-4 text-amber-600" /> {copy.eyebrow}</div>
          <h2 className="mt-5 max-w-xl text-4xl font-black leading-[0.98] text-blue-950 lg:text-6xl">{copy.title}</h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 lg:text-lg">{copy.body}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {copy.values.map((value, index) => {
              const Icon = icons[index];
              return <div key={value.title} className="rounded-2xl border border-blue-100 bg-white/80 p-4 shadow-sm">
                <Icon className="h-5 w-5 text-blue-800" />
                <h3 className="mt-3 text-sm font-black text-blue-950">{value.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{value.body}</p>
              </div>;
            })}
          </div>
        </div>

        <figure className="relative overflow-hidden rounded-[2rem] border border-amber-200/80 bg-white p-3 shadow-[0_24px_80px_rgba(20,58,122,0.18)]">
          <div className="overflow-hidden rounded-[1.45rem] bg-white">
            <img src="/manus-storage/personaje_9351426c.png" alt={copy.artworkAlt} className="aspect-square h-full w-full object-contain" />
          </div>
          <figcaption className="px-3 pb-1 pt-4 text-center text-sm font-semibold leading-relaxed text-blue-950">{copy.note}</figcaption>
        </figure>
      </div>
    </section>
  );
}
