import { motion } from "framer-motion";
import { BarChart3, BookOpen, BrainCircuit, Calculator, Clock3, Languages, Users } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

type ProgramStatsProps = {
  compact?: boolean;
};

const subjectAreasEnglish = [
  "Mathematics", "Science", "Reading", "Writing", "Languages", "Computer Science", "Arts", "Athletics",
];

const subjectAreasSpanish = [
  "Matemáticas", "Ciencias", "Lectura", "Escritura", "Idiomas", "Ciencias de la Computación", "Artes", "Atletismo",
];

export default function ProgramStats({ compact = false }: ProgramStatsProps) {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const subjectAreas = isSpanish ? subjectAreasSpanish : subjectAreasEnglish;
  const copy = isSpanish
    ? {
        eyebrow: "EVIDENCIA ACADÉMICA 2025–2026 · DATOS REVISABLES",
        title: "Un núcleo académico de 2 horas. Un año completo de trabajo que puedes revisar.",
        body: "La Academia de IA convierte un bloque académico concentrado en práctica adaptativa, retroalimentación y trabajo medible. Esta es una instantánea agregada y verificada del volumen registrado por el programa UOIA.",
        students: "Estudiantes en el programa", questions: "Preguntas de matemáticas", accuracy: "Precisión matemática", minutes: "Minutos de aprendizaje", lessons: "Lecciones completadas", score: "Puntaje de inglés alcanzado", 
        languageTitle: "Progreso en idiomas, con contexto.",
        languageBody: "Los puntajes y avances dependen del nivel inicial, la asistencia, la práctica y el plan de cada estudiante.",
        upTo: "Hasta", subjects: "Áreas de aprendizaje integradas", snapshot: "Instantánea agregada y verificada del programa UOIA 2025–2026; los resultados individuales varían.",
        modelLabel: "El modelo académico UOIA", modelValue: "2 horas", modelTitle: "Un bloque diseñado para avanzar", modelBody: "El tiempo académico se organiza para diagnosticar, practicar, recibir retroalimentación y registrar progreso; después, el día queda disponible para idiomas, STEAM, actividad física y proyectos.", conventionalLabel: "No medimos el éxito solo por horas sentado", contrastTitle: "Un bloque más corto no significa una ambición menor.", conventionalBody: "Podemos revisar práctica, precisión, lecciones completadas y señales de idioma; después, convertir esos datos en la siguiente conversación de aprendizaje con cada familia.",
      }
    : {
        eyebrow: "2025–2026 ACADEMIC EVIDENCE · DATA YOU CAN REVIEW",
        title: "A 2-hour academic core. A full year of work you can review.",
        body: "The AI Academy turns a concentrated academic block into adaptive practice, feedback, and measurable work. This is a verified aggregate snapshot of learning volume recorded by the UOIA program.",
        students: "Students in the program", questions: "Math questions completed", accuracy: "Math accuracy", minutes: "Learning minutes", lessons: "Lessons completed", score: "English score reached",
        languageTitle: "Language progress, with context.",
        languageBody: "Scores and progress depend on starting level, attendance, practice, and each student’s learning plan.",
        upTo: "Up to", subjects: "Integrated learning areas", snapshot: "Verified UOIA 2025–2026 aggregate program snapshot; individual outcomes vary.",
        modelLabel: "The UOIA academic model", modelValue: "2 hours", modelTitle: "A block designed to move learning forward", modelBody: "Academic time is organized to diagnose, practice, receive feedback, and record progress; the rest of the day is available for languages, STEAM, physical activity, and projects.", conventionalLabel: "We do not measure success only by time spent seated", contrastTitle: "A shorter block does not mean a smaller ambition.", conventionalBody: "We can review practice, accuracy, completed lessons, and language signals—then turn that evidence into the next learning conversation with each family.",
      };

  const stats = [
    { value: "40", label: copy.students, icon: Users, color: "text-teal-700 bg-teal-100" },
    { value: "73,496", label: copy.questions, icon: Calculator, color: "text-blue-700 bg-blue-100" },
    { value: "75.54%", label: copy.accuracy, icon: BarChart3, color: "text-violet-700 bg-violet-100" },
    { value: "40,538", label: copy.minutes, icon: Clock3, color: "text-orange-700 bg-orange-100" },
    { value: "3,843", label: copy.lessons, icon: BookOpen, color: "text-emerald-700 bg-emerald-100" },
  ];

  return (
    <section id="annual-academic-evidence" className={compact ? "py-14" : "relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-indigo-50 py-24 lg:py-32"}>
      {!compact && <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-teal-200/35 blur-3xl" />}
      <div className="container relative z-10">
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={compact ? "max-w-3xl" : "mx-auto max-w-4xl text-center"}>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-800 shadow-sm"><BrainCircuit className="h-4 w-4" /> {copy.eyebrow}</div>
          <h2 className="mt-5 text-3xl font-black leading-tight text-slate-900 lg:text-5xl">{copy.title}</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 lg:text-lg">{copy.body}</p>
        </motion.div>

        {!compact && <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-10 grid gap-5 rounded-3xl border border-slate-800 bg-slate-950 p-6 text-white shadow-xl lg:grid-cols-[0.7fr_1.3fr] lg:p-8">
          <div className="rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-300 p-5 text-slate-950">
            <p className="text-xs font-black uppercase tracking-[0.14em]">{copy.modelLabel}</p>
            <p className="mt-3 text-5xl font-black tracking-tight">{copy.modelValue}</p>
            <p className="mt-1 text-sm font-bold">{copy.modelTitle}</p>
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-teal-300">{copy.conventionalLabel}</p>
            <p className="mt-3 text-lg font-black leading-tight text-white">{copy.contrastTitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{copy.modelBody}</p>
            <p className="mt-4 border-t border-white/10 pt-4 text-sm font-semibold leading-relaxed text-teal-100">{copy.conventionalBody}</p>
          </div>
        </motion.div>}

        <div className={`grid gap-4 ${compact ? "mt-8 sm:grid-cols-3 lg:grid-cols-6" : "mt-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6"}`}>
          {stats.map((stat, index) => <motion.div key={stat.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}><stat.icon className="h-5 w-5" /></div>
            <p className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{stat.value}</p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">{stat.label}</p>
          </motion.div>)}
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 }} className="rounded-2xl border border-slate-200 bg-slate-950 p-5 shadow-sm">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300"><Languages className="h-5 w-5" /></div>
            <p className="mt-4 text-xl font-black tracking-tight text-white">{copy.upTo} 110</p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-300">{copy.score}</p>
          </motion.div>
        </div>

        {!compact && <div className="mt-8 grid gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
          <div><h3 className="text-lg font-black text-slate-900">{copy.subjects}</h3><div className="mt-4 flex flex-wrap gap-2">{subjectAreas.map((subject) => <span key={subject} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">{subject}</span>)}</div></div>
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 to-teal-950 p-6"><p className="text-sm font-black text-white">{copy.languageTitle}</p><p className="mt-3 text-sm leading-relaxed text-teal-50/80">{copy.languageBody}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[69%] rounded-full bg-gradient-to-r from-teal-300 to-cyan-300" /></div><p className="mt-2 text-xs font-semibold text-teal-200">{copy.upTo} 110</p></div>
        </div>}
        <p className="mt-5 text-center text-xs font-medium text-slate-500">{copy.snapshot}</p>
      </div>
    </section>
  );
}
