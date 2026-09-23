import { Award, BookOpenCheck, Dumbbell, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

type AthleticsAbroadProofProps = {
  isSpanish: boolean;
};

export default function AthleticsAbroadProof({ isSpanish }: AthleticsAbroadProofProps) {
  const copy = isSpanish
    ? {
        eyebrow: "DEPORTISTAS QUE ESTUDIAN EN EL EXTRANJERO",
        titleLead: "El aprendizaje continúa ",
        titleAccent: "cuando viajan.",
        body: "Un grupo reciente de estudiantes en experiencia internacional mantuvo su ritmo académico mientras participaba en deporte, entrenamiento y vida de comunidad.",
        minutes: "Minutos de aprendizaje registrados",
        skills: "Habilidades dominadas",
        proofCaption: "Resultado agregado de la cohorte: 8,260 minutos de aprendizaje registrados y 57 habilidades dominadas durante la experiencia de estudio en el extranjero.",
        detailTitle: "Diseñado para el ritmo de un estudiante atleta",
        detail: "Las rutinas académicas se planifican alrededor de las responsabilidades de viaje y entrenamiento. El objetivo es una continuidad realista: trabajo enfocado, seguimiento y espacio para que el estudiante se adapte.",
        points: [
          { title: "Bloques académicos enfocados", text: "Trabajo académico diseñado para aprovechar el tiempo disponible." },
          { title: "Acompañamiento individual", text: "La planificación se revisa con cada familia según las necesidades del programa." },
          { title: "Bienestar y equilibrio", text: "El progreso se construye junto con descanso, comunidad y hábitos saludables." },
        ],
        note: "Los datos se presentan únicamente de forma agregada. No publicamos nombres, horas, calificaciones ni resultados identificables de estudiantes.",
        imageAlt: "Estudiante atleta en un campo de fútbol americano durante una experiencia de viaje de estudio de UOIA",
      }
    : {
        eyebrow: "STUDENT ATHLETES ABROAD",
        titleLead: "Learning continues ",
        titleAccent: "while they travel.",
        body: "A recent international-study cohort kept an academic rhythm while participating in sport, training, and community life.",
        minutes: "Recorded learning minutes",
        skills: "Skills mastered",
        proofCaption: "Aggregate cohort result: 8,260 recorded learning minutes and 57 skills mastered during the study-abroad experience.",
        detailTitle: "Built for a student athlete’s rhythm",
        detail: "Academic routines are planned around travel and training responsibilities. The aim is practical continuity: focused work, check-ins, and room for each student to adapt.",
        points: [
          { title: "Focused academic blocks", text: "Academic work is designed to make purposeful use of available time." },
          { title: "Individual support", text: "Planning is reviewed with each family around program needs." },
          { title: "Wellbeing and balance", text: "Progress is built alongside rest, community, and healthy routines." },
        ],
        note: "This evidence is shared only at the aggregate level. We do not publish student names, individual hours, grades, or identifiable results.",
        imageAlt: "Student athlete on an American football field during a UOIA study-travel experience",
      };

  return (
    <section className="overflow-hidden bg-slate-950 py-24 text-white">
      <div className="container">
        <div className="grid items-stretch gap-8 lg:grid-cols-[1.05fr_.95fr]">
          <motion.figure
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-950 via-slate-950 to-teal-950 p-5 shadow-2xl sm:p-7"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl" />
            <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative z-10">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime-300/25 bg-lime-300/10 px-4 py-2 text-xs font-black tracking-[.16em] text-lime-200">
                <Award className="h-4 w-4" /> {copy.eyebrow}
              </div>
              <h2 className="max-w-xl text-3xl font-black leading-tight sm:text-4xl">{copy.titleLead}<span className="bg-gradient-to-r from-lime-300 to-teal-300 bg-clip-text text-transparent">{copy.titleAccent}</span></h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">{copy.body}</p>

              <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200/25 bg-white shadow-xl shadow-black/25">
                <img src="/manus-storage/athletics-abroad-cohort-results_7bb5c7c2.png" alt={copy.proofCaption} className="aspect-square w-full object-contain" loading="lazy" decoding="async" />
              </div>
              <figcaption className="mt-4 text-center text-sm font-bold leading-relaxed text-lime-100">{copy.proofCaption}</figcaption>

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-900/55 p-4 text-sm leading-relaxed text-slate-300">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-lime-300" />
                <p>{copy.note}</p>
              </div>
            </div>
          </motion.figure>

          <motion.div
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="relative h-56 overflow-hidden sm:h-64">
              <img src="/manus-storage/usa-athlete-on-field_83cf6476.jpg" alt={copy.imageAlt} className="h-full w-full bg-slate-950 object-contain object-center" loading="lazy" decoding="async" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-black uppercase tracking-[.12em] text-white backdrop-blur"><Dumbbell className="h-3.5 w-3.5" /> UOIA Study + Sport</div>
              </div>
            </div>
            <div className="p-7 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-700"><BookOpenCheck className="h-5 w-5" /></div>
                <div>
                  <h3 className="text-xl font-black">{copy.detailTitle}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy.detail}</p>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {copy.points.map((point) => (
                  <div key={point.title} className="border-l-2 border-teal-400 pl-4">
                    <h4 className="text-sm font-black text-slate-900">{point.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{point.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
