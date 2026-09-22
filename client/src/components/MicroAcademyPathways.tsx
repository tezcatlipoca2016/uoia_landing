import { ArrowRight, Compass, GraduationCap, MapPin, Plane, School, Tent, Trophy } from "lucide-react";
import { Link } from "wouter";

type MicroAcademyPathwaysProps = {
  isSpanish: boolean;
};

export default function MicroAcademyPathways({ isSpanish }: MicroAcademyPathwaysProps) {
  const copy = isSpanish
    ? {
        eyebrow: "EL MODELO DE MICRO-ACADEMIA",
        title: "Un estudiante. Un camino que puede cruzar fronteras.",
        body: "UOIA combina un núcleo académico enfocado con opciones de escuela, campamento, deporte y aprendizaje internacional. Cada familia puede comenzar con el formato que le corresponde y construir el siguiente paso con intención.",
        learnTitle: "Dónde estudian",
        learnBody: "Rutas de aprendizaje y comunidad en Mérida, México; Dallas, EE. UU.; y Denver, Colorado, EE. UU.",
        locations: ["Mérida, Yucatán, México", "Dallas, Texas, EE. UU.", "Denver, Colorado, EE. UU."],
        routesTitle: "Cómo pueden aprender",
        routes: ["Micro-academia", "Homeschool y worldschool", "Middle school y high school", "Academia de IA y rutas bilingües"],
        campsTitle: "Cuándo exploran",
        camps: ["Campamento de verano", "Campamento de invierno", "Campamento de primavera", "Campamentos de deportes e internacionales"],
        sportTitle: "Dónde juegan y compiten",
        sportBody: "El deporte, el liderazgo y los encuentros internacionales conectan el entrenamiento con oportunidades de juego más allá de un solo campus.",
        graduationTitle: "Hacia dónde se gradúan",
        graduationBody: "Las rutas de high school se organizan para apoyar una trayectoria de graduación de preparatoria de Estados Unidos, junto con la orientación de la familia y los requisitos aplicables.",
        destinationLabel: "Destino de viaje y campamento",
        destinationTitle: "Vienna, Austria",
        destinationBody: "Los estudiantes han participado en viajes y experiencias de campamento en Viena. No se presenta como un campus UOIA activo.",
        travelEyebrow: "EXPERIENCIAS DE VIAJE Y ESTUDIO",
        travelTitle: "El aprendizaje puede llevarte más lejos.",
        travelBody: "Los viajes de estudio, las visitas de equipo y las experiencias de inmersión ayudan a los estudiantes a conocer comunidades nuevas, practicar idiomas y visualizar sus siguientes metas académicas y deportivas.",
        travelCta: "Conoce el programa de año sabático",
        travelNote: "Los viajes, las visitas y la participación dependen de la elegibilidad, los socios y la disponibilidad confirmada.",
        travelCaptions: ["Conocer una nueva comunidad", "Viajar y crecer en equipo", "Llegar preparado"],
        cta: "Explora tu camino familiar",
        note: "Las opciones, horarios, viajes y elegibilidad se confirman con la academia antes de la inscripción.",
      }
    : {
        eyebrow: "THE MICRO-ACADEMY MODEL",
        title: "One student. A pathway that can cross borders.",
        body: "UOIA combines a focused academic core with school, camp, sport, and international-learning options. Each family can begin in the format that fits and build the next step with intention.",
        learnTitle: "Where students learn",
        learnBody: "Learning pathways and community in Mérida, Mexico; Dallas, USA; and Denver, Colorado, USA.",
        locations: ["Mérida, Yucatán, Mexico", "Dallas, Texas, USA", "Denver, Colorado, USA"],
        routesTitle: "How students can learn",
        routes: ["Micro-academy", "Homeschool and worldschool", "Middle school and high school", "AI Academy and bilingual pathways"],
        campsTitle: "When students explore",
        camps: ["Summer camp", "Winter camp", "Spring camp", "Sports and international camps"],
        sportTitle: "Where students play and compete",
        sportBody: "Sport, leadership, and international encounters connect training with opportunities to play beyond a single campus.",
        graduationTitle: "Where graduation pathways lead",
        graduationBody: "High-school pathways are organized to support a U.S. high-school graduation track, alongside family guidance and applicable requirements.",
        destinationLabel: "Student travel and camp destination",
        destinationTitle: "Vienna, Austria",
        destinationBody: "Students have participated in travel and camp experiences in Vienna. It is not presented as an active UOIA campus.",
        travelEyebrow: "STUDY & TRAVEL EXPERIENCES",
        travelTitle: "Learning can take students further.",
        travelBody: "Study travel, team visits, and immersion experiences help students meet new communities, practice languages, and picture their next academic and athletic goals.",
        travelCta: "Explore the Gap Year program",
        travelNote: "Travel, visits, and participation depend on confirmed eligibility, partners, and availability.",
        travelCaptions: ["Meet a new community", "Travel and grow as a team", "Show up ready"],
        cta: "Explore your family pathway",
        note: "Program options, schedules, travel, and eligibility are confirmed with the academy before enrollment.",
      };

  const cards = [
    { icon: School, title: copy.learnTitle, body: copy.learnBody, items: copy.locations, tone: "from-teal-600 to-emerald-600", soft: "border-teal-100 bg-teal-50/70" },
    { icon: Compass, title: copy.routesTitle, body: "", items: copy.routes, tone: "from-indigo-600 to-violet-600", soft: "border-violet-100 bg-violet-50/70" },
    { icon: Tent, title: copy.campsTitle, body: "", items: copy.camps, tone: "from-amber-500 to-orange-500", soft: "border-amber-100 bg-amber-50/70" },
  ];

  return (
    <section className="relative overflow-hidden bg-slate-950 py-20 text-white sm:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_15%,rgba(20,184,166,0.26),transparent_30%),radial-gradient(circle_at_88%_72%,rgba(139,92,246,0.22),transparent_30%)]" />
      <div className="container relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-4 py-2 text-xs font-black tracking-[0.18em] text-teal-100"><Compass className="h-4 w-4" />{copy.eyebrow}</p>
          <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">{copy.title}</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg">{copy.body}</p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {cards.map(({ icon: Icon, title, body, items, tone, soft }) => (
            <article key={title} className={`rounded-3xl border p-6 shadow-xl ${soft}`}>
              <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${tone} shadow-lg`}><Icon className="h-6 w-6 text-white" /></span>
              <h3 className="mt-5 text-xl font-black text-slate-950">{title}</h3>
              {body && <p className="mt-2 min-h-12 text-sm leading-relaxed text-slate-700">{body}</p>}
              <ul className="mt-5 space-y-2.5">
                {items.map(item => <li key={item} className="flex items-start gap-2 text-sm font-semibold leading-snug text-slate-800"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />{item}</li>)}
              </ul>
            </article>
          ))}
        </div>

        <article className="mt-5 overflow-hidden rounded-3xl border border-indigo-200/30 bg-gradient-to-br from-indigo-400/15 via-slate-900 to-teal-400/10 shadow-xl">
          <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-600 shadow-lg"><Plane className="h-6 w-6 text-white" /></span>
              <p className="mt-6 text-xs font-black tracking-[0.18em] text-sky-200">{copy.travelEyebrow}</p>
              <h3 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{copy.travelTitle}</h3>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200">{copy.travelBody}</p>
              <Link href="/gap-year" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-50 active:scale-[0.98]">{copy.travelCta}<ArrowRight className="h-4 w-4" /></Link>
              <p className="mt-5 max-w-xl text-xs leading-relaxed text-slate-300/75">{copy.travelNote}</p>
            </div>
            <div className="grid min-h-[360px] grid-cols-2 gap-2 p-2 sm:gap-3 sm:p-3">
              {[
                { src: "/manus-storage/usa-stadium-day_62d8f9cf.jpg", alt: isSpanish ? "Estadio durante una experiencia de viaje estudiantil en Estados Unidos" : "Stadium during a U.S. student travel experience" },
                { src: "/manus-storage/usa-team-visit_acc7079d.jpg", alt: isSpanish ? "Estudiantes en una visita de equipo en Estados Unidos" : "Students on a team visit in the United States" },
                { src: "/manus-storage/usa-athlete-focus_59cf83bb.jpg", alt: isSpanish ? "Estudiante atleta durante una experiencia de viaje" : "Student athlete during a travel experience" },
              ].map((photo, index) => (
                <figure key={photo.src} className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950 ${index === 0 ? "row-span-2" : ""}`}>
                  <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="h-full min-h-0 w-full object-cover transition duration-500 group-hover:scale-105" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent px-4 pb-3 pt-10 text-xs font-black text-white">{copy.travelCaptions[index]}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </article>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <article className="rounded-3xl border border-sky-200/30 bg-sky-100/10 p-6 sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 shadow-lg"><Trophy className="h-6 w-6 text-white" /></span>
            <h3 className="mt-5 text-2xl font-black">{copy.sportTitle}</h3>
            <p className="mt-3 max-w-2xl leading-relaxed text-slate-200">{copy.sportBody}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <img src="/manus-storage/integral-sports-training_d0ccc1cf.jpg" alt="UOIA students participating in integral sports training" className="aspect-[4/3] w-full rounded-2xl border border-white/20 bg-slate-900 object-contain" />
              <img src="/manus-storage/student-football_d00eafba.jpg" alt="UOIA students playing football together" className="aspect-[4/3] w-full rounded-2xl border border-white/20 bg-slate-900 object-contain" />
            </div>
            <div className="mt-6 border-t border-white/15 pt-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-700 shadow-lg"><GraduationCap className="h-5 w-5 text-white" /></span>
              <h4 className="mt-3 text-lg font-black">{copy.graduationTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{copy.graduationBody}</p>
            </div>
          </article>
          <article className="rounded-3xl border border-amber-200/30 bg-gradient-to-br from-amber-300/15 to-orange-500/10 p-6 sm:p-8">
            <img src="/manus-storage/faculty-mathematics-visit_76a5b5d9.jpg" alt="UOIA students and educators on an academic visit to the Faculty of Mathematics in Yucatán" className="mb-6 aspect-video w-full rounded-2xl border border-white/20 bg-slate-900 object-contain" />
            <p className="text-xs font-black tracking-[0.18em] text-amber-200">{copy.destinationLabel}</p>
            <h3 className="mt-3 text-2xl font-black">{copy.destinationTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-100">{copy.destinationBody}</p>
            <p className="mt-6 rounded-2xl bg-black/20 p-4 text-xs font-semibold leading-relaxed text-amber-50">{copy.note}</p>
          </article>
        </div>

        <div className="mt-10 text-center"><Link href="/apply" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-black text-slate-950 shadow-xl transition-transform duration-200 hover:-translate-y-0.5 hover:bg-teal-50 active:scale-[0.98]">{copy.cta}<ArrowRight className="h-4 w-4" /></Link></div>
      </div>
    </section>
  );
}
