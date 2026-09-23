import { ArrowRight, Plane } from "lucide-react";
import { Link } from "wouter";

type StudyTravelFeatureProps = {
  isSpanish: boolean;
};

export default function StudyTravelFeature({ isSpanish }: StudyTravelFeatureProps) {
  const copy = isSpanish
    ? {
        eyebrow: "EXPERIENCIAS DE ESTUDIO Y VIAJE",
        title: "El aprendizaje puede llevarte más lejos.",
        body: "Los viajes de estudio, las visitas de equipo y las experiencias de inmersión ayudan a los estudiantes a conocer comunidades nuevas, practicar idiomas y visualizar sus próximos objetivos académicos y deportivos.",
        cta: "Explora el programa de año sabático",
        note: "Los viajes, las visitas y la participación dependen de la confirmación de la elegibilidad, los socios y la disponibilidad.",
        captions: ["Conoce una nueva comunidad", "Viaja y crece como equipo", "Preséntate preparado"],
        alts: [
          "Estadio durante una experiencia de viaje estudiantil en Estados Unidos",
          "Estudiantes en una visita de equipo en Estados Unidos",
          "Estudiante atleta durante una experiencia de viaje",
        ],
      }
    : {
        eyebrow: "STUDY & TRAVEL EXPERIENCES",
        title: "Learning can take students further.",
        body: "Study travel, team visits, and immersion experiences help students meet new communities, practice languages, and picture their next academic and athletic goals.",
        cta: "Explore the Gap Year program",
        note: "Travel, visits, and participation depend on confirmed eligibility, partners, and availability.",
        captions: ["Meet a new community", "Travel and grow as a team", "Show up ready"],
        alts: [
          "Stadium during a U.S. student travel experience",
          "Students on a team visit in the United States",
          "Student athlete during a travel experience",
        ],
      };

  const photos = [
    { src: "/manus-storage/usa-stadium-day_62d8f9cf.jpg", alt: copy.alts[0] },
    { src: "/manus-storage/usa-team-visit_acc7079d.jpg", alt: copy.alts[1] },
    { src: "/manus-storage/usa-athlete-focus_59cf83bb.jpg", alt: copy.alts[2] },
  ];

  return (
    <section className="relative overflow-hidden bg-white py-10 sm:py-14">
      <div className="container">
        <article className="overflow-hidden rounded-3xl border border-indigo-200/30 bg-gradient-to-br from-indigo-400/15 via-slate-900 to-teal-400/10 shadow-2xl shadow-slate-950/15">
          <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-600 shadow-lg"><Plane className="h-6 w-6 text-white" /></span>
              <p className="mt-6 text-xs font-black tracking-[0.18em] text-sky-200">{copy.eyebrow}</p>
              <h2 className="mt-3 max-w-xl text-3xl font-black leading-tight text-white sm:text-4xl">{copy.title}</h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200">{copy.body}</p>
              <Link href="/gap-year" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-50 active:scale-[0.98]">{copy.cta}<ArrowRight className="h-4 w-4" /></Link>
              <p className="mt-5 max-w-xl text-xs leading-relaxed text-slate-300/75">{copy.note}</p>
            </div>
            <div className="grid min-h-[360px] grid-cols-2 gap-2 p-2 sm:gap-3 sm:p-3">
              {photos.map((photo, index) => (
                <figure key={photo.src} className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950 ${index === 0 ? "row-span-2" : ""}`}>
                  <img src={photo.src} alt={photo.alt} loading={index === 0 ? "eager" : "lazy"} decoding="async" className="h-full min-h-0 w-full bg-slate-950 object-contain object-center transition duration-500 group-hover:scale-[1.02]" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent px-4 pb-3 pt-10 text-xs font-black text-white">{copy.captions[index]}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
