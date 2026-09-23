import { BookMarked, Compass, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

type UniversalOneOriginProps = {
  isSpanish: boolean;
};

export default function UniversalOneOrigin({ isSpanish }: UniversalOneOriginProps) {
  const copy = isSpanish
    ? {
        eyebrow: "LA HISTORIA DETRÁS DE NUESTRO NOMBRE",
        titleLead: "Universal One: una invitación a ",
        titleAccent: "buscar conocimiento.",
        body: "El nombre Universal One se inspira en The Universal One, el libro de 1926 de Walter Russell. Para nuestra comunidad, es un punto de partida simbólico: aprender a observar, hacer preguntas y conectar ideas con propósito.",
        attribution: "Esta es una inspiración de nombre e identidad; Universal One International Academy no está afiliada con Walter Russell ni con sus organizaciones.",
        rhythmTitle: "Un día pensado con equilibrio",
        rhythmBody: "El arte de nuestro escudo representa momentos de enfoque, reflexión, creatividad, colaboración, intuición y descanso. Es una guía visual de nuestra aspiración: que el crecimiento académico también tenga espacio para comunidad y bienestar.",
        values: [
          { title: "Conexión", body: "Las ideas se fortalecen cuando los estudiantes unen materias, idiomas, personas y experiencias." },
          { title: "Curiosidad", body: "Las preguntas grandes ayudan a los estudiantes a explorar con atención y confianza." },
          { title: "Equilibrio", body: "El trabajo enfocado, la creatividad, el movimiento y el descanso forman parte de un día saludable." },
        ],
        alt: "Interpretación visual del escudo de Universal One y una ruta simbólica de ocho momentos del día",
        source: "Referencia: The Universal One, Walter Russell (1926).",
      }
    : {
        eyebrow: "THE STORY BEHIND OUR NAME",
        titleLead: "Universal One: an invitation to ",
        titleAccent: "seek knowledge.",
        body: "The Universal One name is inspired by The Universal One, Walter Russell’s 1926 book. For our community, it is a symbolic starting point: observe carefully, ask meaningful questions, and connect ideas with purpose.",
        attribution: "This is a naming and identity inspiration; Universal One International Academy is not affiliated with Walter Russell or his organizations.",
        rhythmTitle: "A day imagined with balance",
        rhythmBody: "Our crest artwork represents moments for focus, reflection, creativity, collaboration, insight, and rest. It is a visual guide for our aspiration: academic growth should leave room for community and wellbeing, too.",
        values: [
          { title: "Connection", body: "Ideas become stronger when students link subjects, languages, people, and experiences." },
          { title: "Curiosity", body: "Big questions help students explore with attention and confidence." },
          { title: "Balance", body: "Focused work, creativity, movement, and rest belong in a healthy day." },
        ],
        alt: "Visual interpretation of the Universal One crest and a symbolic eight-part day rhythm",
        source: "Reference: The Universal One, Walter Russell (1926).",
      };

  const icons = [Compass, Sparkles, BookMarked];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#081b30] to-slate-950 py-24 text-white lg:py-32">
      <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,206,84,.65)_1px,transparent_0)] [background-size:26px_26px]" />
      <div className="absolute -left-28 top-1/3 h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl" />
      <div className="container relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
          <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .55 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-amber-200/10 px-4 py-2 text-xs font-black uppercase tracking-[.15em] text-amber-100"><BookMarked className="h-4 w-4" /> {copy.eyebrow}</div>
            <h2 className="mt-6 text-4xl font-black leading-tight sm:text-5xl">{copy.titleLead}<span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-100 bg-clip-text text-transparent">{copy.titleAccent}</span></h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 lg:text-lg">{copy.body}</p>
            <p className="mt-5 max-w-xl border-l-2 border-amber-300/70 pl-4 text-sm leading-relaxed text-amber-100/90">{copy.attribution}</p>

            <h3 className="mt-9 text-2xl font-black text-white">{copy.rhythmTitle}</h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">{copy.rhythmBody}</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {copy.values.map((value, index) => {
                const Icon = icons[index];
                return <div key={value.title} className="rounded-2xl border border-white/10 bg-white/[.06] p-4 backdrop-blur-sm"><Icon className="h-5 w-5 text-amber-200" /><h4 className="mt-3 text-sm font-black text-white">{value.title}</h4><p className="mt-1 text-xs leading-relaxed text-slate-300">{value.body}</p></div>;
              })}
            </div>
          </motion.div>

          <motion.figure initial={{ opacity: 0, scale: .96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: .55, delay: .1 }} className="overflow-hidden rounded-[2rem] border border-amber-200/20 bg-black/30 p-3 shadow-2xl shadow-black/35">
            <img src="/manus-storage/universal-one-logo-meaning_7c90f1e0.jpg" alt={copy.alt} className="aspect-[33/14] w-full rounded-[1.45rem] object-cover object-center" loading="lazy" decoding="async" />
            <figcaption className="px-4 pb-2 pt-4 text-center text-xs font-medium text-slate-400">{copy.source}</figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
