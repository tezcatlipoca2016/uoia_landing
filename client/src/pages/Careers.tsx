import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  Rocket,
  MapPin,
  Clock,
  DollarSign,
  Zap,
  Brain,
  Target,
  Trophy,
  Globe,
  ArrowRight,
  CheckCircle,
  XCircle,
  Video,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

type Lang = "es" | "en";

const CONTENT: Record<Lang, {
  badge: string;
  title: string;
  subtitle: string;
  location: string;
  modality: string;
  partTime: string;
  fullTime: string;
  missionTitle: string;
  missionBody: string;
  rolesTitle: string;
  roles: { icon: React.ElementType; title: string; desc: string }[];
  whoTitle: string;
  who: { icon: React.ElementType; title: string; desc: string }[];
  whyTitle: string;
  traditional: string[];
  uoia: string[];
  howTitle: string;
  howIntro: string;
  questions: string[];
  cta: string;
  applyBtn: string;
  applyHref: string;
}> = {
  es: {
    badge: "Estamos Contratando",
    title: "Guía Principal de Aprendizaje",
    subtitle: "Coaches de IA y Alto Rendimiento",
    location: "Conkal / Mérida, Yucatán (Presencial)",
    modality: "Medio Tiempo (Prueba) → Trayectoria a Tiempo Completo",
    partTime: "$100 MXN / hora — Hasta 20 hrs/semana",
    fullTime: "$10,000 – $15,000 MXN / mes — Sueldo base escalonado según rendimiento",
    missionTitle: "La Misión",
    missionBody:
      "La educación tradicional está rota. Desperdicia cientos de horas al año en clases magistrales pasivas, rutinas estandarizadas obsoletas y burocracia administrativa.\n\nEn Universal One International Academy, hacemos las cosas de manera diferente. Combinamos software de IA adaptativo con un coaching de nivel internacional. Nuestros estudiantes dominan las materias académicas clave en una fracción del tiempo tradicional, dejando el resto del día libre para proyectos del mundo real, aprendizaje multilingüe, entrenamiento deportivo de alto rendimiento y desarrollo de habilidades avanzadas.\n\nNo necesitamos maestros tradicionales ni dictadores de clase. Necesitamos coaches de alta energía, mentores y multiplicadores de talento.",
    rolesTitle: "Lo Que Harás",
    roles: [
      { icon: Zap, title: "Haz Coaching, No Des Clases", desc: "No estarás parado frente a un pizarrón durante horas. Dirigirás sprints de microaprendizaje, destrabarás a los estudiantes cuando encuentren obstáculos y mantendrás la motivación en lo más alto." },
      { icon: Brain, title: "Domina Herramientas de IA", desc: "Trabajarás directamente con motores de diagnóstico automatizados, software de aprendizaje adaptativo y herramientas de IA personalizadas para rastrear el avance de los estudiantes en tiempo real a nivel de sub-habilidad." },
      { icon: Rocket, title: "Lidera Aprendizaje Basado en Proyectos", desc: "Facilitarás módulos prácticos en STEAM, emprendimiento y estrategia. Construirás cosas reales junto a los estudiantes en lugar de calificar hojas de trabajo." },
      { icon: Target, title: "Impulsa una Alta Responsabilidad", desc: "Mantendrás un ciclo de retroalimentación constante con los alumnos. Medirás la velocidad diaria de avance, celebrarás victorias rápidas y exigirás un estándar de excelencia a cada individuo." },
      { icon: CheckCircle, title: "Elimina lo Innecesario", desc: "Sin juntas de trabajo inútiles, sin planificación de clases abrumadora y sin carga administrativa tradicional. Si un proceso no sirve directamente al crecimiento o velocidad del estudiante, se elimina." },
    ],
    whoTitle: "Quién Eres",
    who: [
      { icon: Trophy, title: "Un Facilitador de Primer Nivel", desc: "Los estudiantes te respetan, te escuchan y quieren aprender de ti de forma natural. Aportas energía eléctrica, alta inteligencia emocional y un optimismo constante al grupo." },
      { icon: Brain, title: "Nativo Tecnológico y Adaptable", desc: "No le temes a la IA ni al software automatizado; los utilizas para lograr 10× más resultados en menos tiempo." },
      { icon: Target, title: "Enfocado en Resultados", desc: "Te importan los logros reales (crecimiento de habilidades medible, confianza del estudiante y entrega de proyectos), no las 'horas nalga'." },
      { icon: Rocket, title: "Competitivo y de Mentalidad de Crecimiento", desc: "Ya sea que tu experiencia provenga del entrenamiento deportivo, liderazgo en proyectos tecnológicos, startups o educación progresiva, detestas la mediocridad." },
      { icon: Globe, title: "Ventaja Bilingüe / Políglota", desc: "Fluidez en inglés y español, con aprecio por entornos de inmersión multilingüe." },
    ],
    whyTitle: "¿Por Qué Unirte a Nosotros?",
    traditional: [
      "Planificación de clases y calificación nocturna",
      "Grados escolares rígidos basados en la edad",
      "Enfoque en el cumplimiento estandarizado",
      "Manejo de grupo de baja energía",
    ],
    uoia: [
      "Seguimiento automatizado y cero papeleo para llevar a casa",
      "Velocidad individual basada en el dominio del tema",
      "Enfoque en habilidades reales, deportes e innovación",
      "Talento de alto nivel y participación activa del estudiante",
    ],
    howTitle: "Cómo Postularte",
    howIntro: "Envíanos un video corto (máximo 2 minutos) o un escrito breve respondiendo tres preguntas simples:",
    questions: [
      "¿Cuál es una habilidad o tema que dominaste rápidamente y cómo lo lograste?",
      "¿Cómo vuelves a motivar a un estudiante que se ha rendido por completo ante un problema difícil?",
      "¿Qué herramienta de IA o flujo de trabajo digital utilizas a diario para multiplicar tu productividad?",
    ],
    cta: "¿Listo para redefinir lo que significa ir a la escuela? Postúlate hoy y ayúdanos a construir el futuro del aprendizaje acelerado.",
    applyBtn: "Postularme Ahora",
    applyHref: "/contact",
  },
  en: {
    badge: "We're Hiring",
    title: "Lead Learning Guide",
    subtitle: "AI & High-Performance Coaches",
    location: "Conkal / Mérida, Yucatán (On-site)",
    modality: "Part-Time (Trial) → Full-Time Track",
    partTime: "$100 MXN / hour — Up to 20 hrs/week",
    fullTime: "$10,000 – $15,000 MXN / month — Performance-tiered base salary",
    missionTitle: "The Mission",
    missionBody:
      "Traditional education is broken. It wastes hundreds of hours a year on passive lectures, outdated standardized routines, and administrative bureaucracy.\n\nAt Universal One International Academy, we do things differently. We combine adaptive AI software with world-class coaching. Our students master core academic subjects in a fraction of the traditional time, freeing the rest of the day for real-world projects, multilingual learning, high-performance athletic training, and advanced skill development.\n\nWe don't need traditional teachers or classroom lecturers. We need high-energy coaches, mentors, and talent multipliers.",
    rolesTitle: "What You'll Do",
    roles: [
      { icon: Zap, title: "Coach, Don't Lecture", desc: "You won't stand in front of a whiteboard for hours. You'll run micro-learning sprints, unblock students when they hit obstacles, and keep motivation at its peak." },
      { icon: Brain, title: "Master AI Tools", desc: "You'll work directly with automated diagnostic engines, adaptive learning software, and custom AI tools to track student progress in real time at the sub-skill level." },
      { icon: Rocket, title: "Lead Project-Based Learning", desc: "You'll facilitate hands-on modules in STEAM, entrepreneurship, and strategy. You'll build real things alongside students instead of grading worksheets." },
      { icon: Target, title: "Drive High Accountability", desc: "You'll maintain a constant feedback loop with students. You'll measure daily progress velocity, celebrate quick wins, and demand a standard of excellence from each individual." },
      { icon: CheckCircle, title: "Eliminate the Unnecessary", desc: "No pointless staff meetings, no overwhelming lesson planning, no traditional administrative burden. If a process doesn't directly serve student growth or speed, it gets cut." },
    ],
    whoTitle: "Who You Are",
    who: [
      { icon: Trophy, title: "A Top-Tier Facilitator", desc: "Students naturally respect you, listen to you, and want to learn from you. You bring electric energy, high emotional intelligence, and constant optimism to the group." },
      { icon: Brain, title: "Tech-Native and Adaptable", desc: "You're not afraid of AI or automated software — you use them to achieve 10× more results in less time." },
      { icon: Target, title: "Results-Focused", desc: "You care about real achievements (measurable skill growth, student confidence, and project delivery), not seat time." },
      { icon: Rocket, title: "Competitive with a Growth Mindset", desc: "Whether your background is in athletic coaching, tech project leadership, startups, or progressive education, you hate mediocrity." },
      { icon: Globe, title: "Bilingual / Polyglot Advantage", desc: "Fluent in English and Spanish, with an appreciation for multilingual immersion environments." },
    ],
    whyTitle: "Why Join Us?",
    traditional: [
      "Lesson planning and late-night grading",
      "Rigid age-based grade levels",
      "Focus on standardized compliance",
      "Low-energy classroom management",
    ],
    uoia: [
      "Automated tracking and zero take-home paperwork",
      "Individual speed based on subject mastery",
      "Focus on real skills, sports, and innovation",
      "High-caliber talent and active student engagement",
    ],
    howTitle: "How to Apply",
    howIntro: "Send us a short video (max 2 minutes) or a brief written response answering three simple questions:",
    questions: [
      "What is a skill or subject you mastered quickly, and how did you do it?",
      "How do you re-motivate a student who has completely given up on a difficult problem?",
      "What AI tool or digital workflow do you use daily to multiply your productivity?",
    ],
    cta: "Ready to redefine what school means? Apply today and help us build the future of accelerated learning.",
    applyBtn: "Apply Now",
    applyHref: "/contact",
  },
};

export default function Careers() {
  const { language: lang, switchLanguage: setLang } = useLanguage();
  const c = CONTENT[lang];

  return (
    <div className="w-full overflow-hidden bg-slate-950 text-white min-h-screen">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-36 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-900/40 via-slate-950 to-purple-900/30" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -ml-48 -mb-48" />

        <div className="container relative z-10">
          {/* Language toggle */}
          <div className="flex justify-end mb-8">
            <div className="inline-flex rounded-xl border border-white/10 overflow-hidden">
              <button
                onClick={() => setLang("es")}
                className={`px-5 py-2 text-sm font-bold transition-colors ${lang === "es" ? "bg-teal-600 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                aria-pressed={lang === "es"}
                lang="es"
              >
                Español
              </button>
              <button
                onClick={() => setLang("en")}
                className={`px-5 py-2 text-sm font-bold transition-colors ${lang === "en" ? "bg-teal-600 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                aria-pressed={lang === "en"}
                lang="en"
              >
                English
              </button>
            </div>
          </div>

          <motion.div
            className="max-w-3xl"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={fadeInUp}>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-teal-500/20 border border-teal-500/30 text-teal-300 rounded-full text-sm font-bold mb-6">
                <Rocket className="w-4 h-4" />
                {c.badge}
              </span>
            </motion.div>
            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black mb-4 leading-tight">
              {c.title}
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-2xl text-teal-300 font-bold mb-8">
              {c.subtitle}
            </motion.p>

            {/* Meta chips */}
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 mb-10">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white/70">
                <MapPin className="w-4 h-4 text-teal-400" /> {c.location}
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white/70">
                <Clock className="w-4 h-4 text-purple-400" /> {c.modality}
              </span>
            </motion.div>

            {/* Compensation */}
            <motion.div variants={fadeInUp} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-bold text-white/40 uppercase tracking-wider">
                    {lang === "es" ? "Medio Tiempo / Prueba" : "Part-Time / Trial"}
                  </span>
                </div>
                <p className="text-white font-bold text-sm leading-relaxed">{c.partTime}</p>
              </div>
              <div className="bg-teal-500/10 border border-teal-500/20 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-teal-400" />
                  <span className="text-xs font-bold text-teal-400/70 uppercase tracking-wider">
                    {lang === "es" ? "Tiempo Completo" : "Full-Time"}
                  </span>
                </div>
                <p className="text-teal-200 font-bold text-sm leading-relaxed">{c.fullTime}</p>
              </div>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Link href={c.applyHref}>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold px-8 py-6 text-lg rounded-2xl shadow-xl gap-3"
                >
                  {c.applyBtn} <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-slate-900/50">
        <div className="container max-w-3xl">
          <motion.div variants={fadeInUp} initial="initial" whileInView="animate" viewport={{ once: true }}>
            <h2 className="text-3xl font-black mb-6 text-teal-300">{c.missionTitle}</h2>
            {c.missionBody.split("\n\n").map((para, i) => (
              <p key={i} className="text-white/70 text-lg leading-relaxed mb-4">{para}</p>
            ))}
          </motion.div>
        </div>
      </section>

      {/* What You'll Do */}
      <section className="py-20">
        <div className="container">
          <motion.h2
            className="text-3xl font-black mb-10 text-center"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {c.rolesTitle}
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {c.roles.map(({ icon: Icon, title, desc }) => (
              <motion.div
                key={title}
                variants={fadeInUp}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center mb-4 shadow-lg">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-black text-white mb-2">{title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Who You Are */}
      <section className="py-20 bg-slate-900/50">
        <div className="container">
          <motion.h2
            className="text-3xl font-black mb-10 text-center"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {c.whoTitle}
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {c.who.map(({ icon: Icon, title, desc }) => (
              <motion.div
                key={title}
                variants={fadeInUp}
                className="flex gap-4 bg-white/5 border border-white/10 rounded-2xl p-5"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-black text-white mb-1">{title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Join — Comparison Table */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <motion.h2
            className="text-3xl font-black mb-10 text-center"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {c.whyTitle}
          </motion.h2>
          <motion.div
            className="grid grid-cols-2 gap-4"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {/* Headers */}
            <motion.div variants={fadeInUp} className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <XCircle className="w-5 h-5 text-red-400" />
                <span className="font-black text-red-300">
                  {lang === "es" ? "Escuelas Tradicionales" : "Traditional Schools"}
                </span>
              </div>
              <ul className="space-y-3">
                {c.traditional.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-white/60">
                    <XCircle className="w-4 h-4 text-red-400/60 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div variants={fadeInUp} className="bg-teal-500/10 border border-teal-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="w-5 h-5 text-teal-400" />
                <span className="font-black text-teal-300">Universal One International</span>
              </div>
              <ul className="space-y-3">
                {c.uoia.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-white/60">
                    <CheckCircle className="w-4 h-4 text-teal-400/80 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How to Apply */}
      <section className="py-20 bg-slate-900/50">
        <div className="container max-w-3xl">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.h2 variants={fadeInUp} className="text-3xl font-black mb-4 text-center">
              {c.howTitle}
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/60 text-center mb-8 text-lg">
              {c.howIntro}
            </motion.p>
            <motion.div variants={fadeInUp} className="space-y-4 mb-10">
              {c.questions.map((q, i) => (
                <div key={i} className="flex gap-4 bg-white/5 border border-white/10 rounded-2xl p-5">
                  <span className="w-8 h-8 rounded-full bg-teal-500/20 border border-teal-500/30 text-teal-300 font-black text-sm flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-white/80 leading-relaxed">{q}</p>
                </div>
              ))}
            </motion.div>

            {/* Submission options */}
            <motion.div variants={fadeInUp} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white/60">
                <Video className="w-5 h-5 text-teal-400 shrink-0" />
                {lang === "es" ? "Video corto (máx. 2 min)" : "Short video (max 2 min)"}
              </div>
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white/60">
                <FileText className="w-5 h-5 text-purple-400 shrink-0" />
                {lang === "es" ? "Escrito breve con tus respuestas" : "Brief written response"}
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div variants={fadeInUp} className="text-center">
              <blockquote className="text-xl font-bold text-white/90 italic mb-8 leading-relaxed">
                "{c.cta}"
              </blockquote>
              <Link href="/contact">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold px-10 py-6 text-lg rounded-2xl shadow-xl gap-3"
                >
                  {c.applyBtn} <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <p className="text-white/30 text-sm mt-4">
                {lang === "es"
                  ? "Envía tu video o escrito a través del formulario de contacto."
                  : "Submit your video or written response via the contact form."}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
