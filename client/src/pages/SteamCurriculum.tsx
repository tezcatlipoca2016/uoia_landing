import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Atom,
  Cpu,
  Wrench,
  Palette,
  Calculator,
  CheckCircle,
  XCircle,
  Lightbulb,
  Globe,
  TrendingUp,
  Users,
  Zap,
  Shield,
  Leaf,
  Brain,
  Heart,
  Star,
  Download,
} from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const steamComponents = [
  {
    letter: "S",
    label: "Science",
    labelEs: "Ciencia",
    color: "from-blue-500 to-cyan-500",
    bg: "bg-blue-50 border-blue-200",
    iconColor: "text-blue-600",
    icon: Atom,
    desc: "Fosters curiosity, hypothesis formation, and deep understanding of natural and physical systems.",
    descEs: "Fomenta la curiosidad, la formulación de hipótesis y la comprensión profunda de los sistemas naturales y físicos.",
  },
  {
    letter: "T",
    label: "Technology",
    labelEs: "Tecnología",
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 border-violet-200",
    iconColor: "text-violet-600",
    icon: Cpu,
    desc: "Develops digital literacy and the use of advanced tools to research and solve problems.",
    descEs: "Desarrolla la alfabetización digital y el uso de herramientas avanzadas para investigar y resolver problemas.",
  },
  {
    letter: "E",
    label: "Engineering",
    labelEs: "Ingeniería",
    color: "from-orange-500 to-amber-500",
    bg: "bg-orange-50 border-orange-200",
    iconColor: "text-orange-600",
    icon: Wrench,
    desc: "Applies knowledge to design, build, and optimize practical solutions to real-world challenges.",
    descEs: "Aplica el conocimiento para diseñar, construir y optimizar soluciones prácticas a desafíos del mundo real.",
  },
  {
    letter: "A",
    label: "Arts",
    labelEs: "Artes",
    color: "from-pink-500 to-rose-500",
    bg: "bg-pink-50 border-pink-200",
    iconColor: "text-pink-600",
    icon: Palette,
    desc: "Brings creativity, aesthetics, empathy, and human-centered design to innovate with purpose.",
    descEs: "Aporta creatividad, estética, empatía y diseño centrado en el ser humano para innovar con propósito.",
  },
  {
    letter: "M",
    label: "Mathematics",
    labelEs: "Matemáticas",
    color: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-600",
    icon: Calculator,
    desc: "Provides the language of logic, data analysis, pattern recognition, and precision.",
    descEs: "Proporciona el lenguaje de la lógica, el análisis de datos, el reconocimiento de patrones y la precisión.",
  },
];

const skills = [
  { icon: Brain, title: "Critical Thinking", titleEs: "Pensamiento Crítico", desc: "Analyze complex problems, evaluate information from multiple sources, and make evidence-based decisions.", descEs: "Analizan problemas complejos, evalúan información de diversas fuentes y toman decisiones basadas en evidencia.", color: "from-blue-500 to-indigo-600" },
  { icon: Lightbulb, title: "Creativity", titleEs: "Creatividad", desc: "Generate innovative solutions and lateral thinking to tackle challenges from unique, unconventional perspectives.", descEs: "Generan soluciones innovadoras y desarrollan el pensamiento lateral para abordar desafíos desde perspectivas únicas y poco convencionales.", color: "from-yellow-500 to-orange-500" },
  { icon: Users, title: "Collaboration", titleEs: "Colaboración", desc: "Work effectively in multidisciplinary teams, communicate ideas clearly, and respect others' contributions.", descEs: "Trabajan de manera eficaz en equipos multidisciplinarios, comunican sus ideas con claridad y respetan las aportaciones de los demás.", color: "from-teal-500 to-emerald-600" },
  { icon: Zap, title: "Adaptability", titleEs: "Adaptabilidad", desc: "Thrive in changing environments and adjust strategies when facing new information or unexpected variables.", descEs: "Se desenvuelven con éxito en entornos cambiantes y ajustan sus estrategias ante información nueva o variables inesperadas.", color: "from-violet-500 to-purple-600" },
  { icon: Shield, title: "Resilience", titleEs: "Resiliencia", desc: "Learn from failure as part of the iterative design process, persisting through obstacles to find the right solution.", descEs: "Aprenden de los errores como parte del proceso iterativo de diseño y perseveran ante los obstáculos hasta encontrar la solución adecuada.", color: "from-rose-500 to-pink-600" },
  { icon: Cpu, title: "Digital Literacy", titleEs: "Alfabetización Digital", desc: "Master modern technological tools, understand data, and use technology as creators — not just consumers.", descEs: "Dominan herramientas tecnológicas actuales, comprenden los datos y utilizan la tecnología como creadores, no solo como consumidores.", color: "from-cyan-500 to-blue-600" },
];

const careers = [
  { emoji: "⚡", title: "Renewable Energy Engineer", titleEs: "Ingeniero en Energía Renovable", desc: "Designing and implementing sustainable solutions for the global energy future.", descEs: "Diseñan e implementan soluciones sostenibles para el futuro energético mundial." },
  { emoji: "📊", title: "Data Scientist", titleEs: "Científico de Datos", desc: "Analyzing complex datasets to predict trends and solve strategic problems.", descEs: "Analizan conjuntos de datos complejos para predecir tendencias y resolver problemas estratégicos." },
  { emoji: "🎨", title: "UX/UI Designer", titleEs: "Diseñador UX/UI", desc: "Creating accessible, intuitive technology centered on human experience.", descEs: "Crean tecnología accesible e intuitiva, centrada en la experiencia humana." },
  { emoji: "🦾", title: "Biomedical Engineer", titleEs: "Ingeniero Biomédico", desc: "Developing medical innovations, prosthetics, and life-saving technological equipment.", descEs: "Desarrollan innovaciones médicas, prótesis y equipos tecnológicos que salvan vidas." },
  { emoji: "🌿", title: "Environmental Scientist", titleEs: "Científico Ambiental", desc: "Addressing climate change challenges and leading ecosystem conservation efforts.", descEs: "Abordan los desafíos del cambio climático y lideran iniciativas de conservación de los ecosistemas." },
  { emoji: "🎮", title: "Digital Artist & Animator", titleEs: "Artista Digital y Animador", desc: "Creating visual content, simulations, and virtual environments for communication and entertainment.", descEs: "Crean contenido visual, simulaciones y entornos virtuales para la comunicación y el entretenimiento." },
];

const benefits = [
  { icon: Heart, title: "Greater Engagement", titleEs: "Mayor Compromiso", desc: "Learning feels relevant and exciting. Students engage more when they see the practical application of what they study.", descEs: "El aprendizaje resulta relevante y estimulante. Los estudiantes se involucran más cuando ven la aplicación práctica de lo que estudian.", color: "text-rose-500" },
  { icon: Star, title: "Confidence & Self-Esteem", titleEs: "Confianza y Autoestima", desc: "Success in completing real, tangible projects builds deep confidence in their own problem-solving abilities.", descEs: "Completar con éxito proyectos reales y tangibles fortalece su confianza en la propia capacidad para resolver problemas.", color: "text-yellow-500" },
  { icon: Globe, title: "Future-Ready", titleEs: "Preparación para el Futuro", desc: "They will be ready to thrive in jobs and technologies that don't yet exist, thanks to their adaptability and continuous learning.", descEs: "Estarán preparados para desenvolverse con éxito en empleos y tecnologías que aún no existen, gracias a su adaptabilidad y aprendizaje continuo.", color: "text-blue-500" },
  { icon: Users, title: "Soft Skills", titleEs: "Habilidades Blandas", desc: "They develop essential competencies: effective communication, teamwork, empathy, and collaborative leadership.", descEs: "Desarrollan competencias esenciales: comunicación eficaz, trabajo en equipo, empatía y liderazgo colaborativo.", color: "text-teal-500" },
  { icon: Lightbulb, title: "Unlimited Creativity", titleEs: "Creatividad Sin Límites", desc: "They are encouraged to think outside the box, question the status quo, and design innovative solutions without fear of failure.", descEs: "Se les anima a pensar de forma original, cuestionar lo establecido y diseñar soluciones innovadoras sin miedo a equivocarse.", color: "text-orange-500" },
  { icon: TrendingUp, title: "Economic Opportunity", titleEs: "Oportunidad Económica", desc: "S.T.E.A.M. skills open doors to high-growth careers, greater job stability, and significantly higher earning potential.", descEs: "Las habilidades S.T.E.A.M. abren las puertas a carreras de alto crecimiento, mayor estabilidad laboral y un potencial de ingresos significativamente más alto.", color: "text-emerald-500" },
];

const myths = [
  {
    myth: "S.T.E.A.M. is only for kids who love math and science.",
    mythEs: "S.T.E.A.M. es solo para niños a quienes les gustan las matemáticas y la ciencia.",
    reality: "False. S.T.E.A.M. includes design, arts, and creative problem-solving, attracting students with diverse interests and talents.",
    realityEs: "Falso. S.T.E.A.M. incluye diseño, artes y resolución creativa de problemas, por lo que atrae a estudiantes con diversos intereses y talentos.",
  },
  {
    myth: "Traditional education is a proven and safe method for success.",
    mythEs: "La educación tradicional es un método comprobado y seguro para alcanzar el éxito.",
    reality: "Outdated. The memorization-based traditional model does not prepare students for modern dynamic and technological jobs.",
    realityEs: "Desactualizado. El modelo tradicional basado en la memorización no prepara a los estudiantes para los empleos actuales, dinámicos y tecnológicos.",
  },
  {
    myth: "Implementing S.T.E.A.M. is too expensive and requires complex equipment.",
    mythEs: "Implementar S.T.E.A.M. es demasiado costoso y requiere equipos complejos.",
    reality: "Inaccurate. It is a methodology, not expensive equipment. It can be implemented with existing resources, creativity, and recycled materials.",
    realityEs: "Incorrecto. Es una metodología, no un conjunto de equipos costosos. Puede implementarse con los recursos disponibles, creatividad y materiales reciclados.",
  },
  {
    myth: "By focusing on technology, my child will lose their humanities education.",
    mythEs: "Al enfocarse en la tecnología, mi hijo perderá su formación en humanidades.",
    reality: "On the contrary. S.T.E.A.M. emphasizes human-centered design, ethics in technology, and the social impact of innovations.",
    realityEs: "Al contrario. S.T.E.A.M. pone énfasis en el diseño centrado en las personas, la ética en la tecnología y el impacto social de las innovaciones.",
  },
];

export default function SteamCurriculum() {
  const { language } = useLanguage();
  const isSpanish = language === "es";

  return (
    <div lang={language} className="min-h-screen bg-white">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-24 lg:pt-32 pb-24 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(99,179,237,0.4) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }} />
        </div>
        <div className="absolute top-20 right-16 w-80 h-80 bg-blue-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-10 left-16 w-64 h-64 bg-violet-500 rounded-full opacity-10 blur-3xl" />

        <div className="container relative z-10">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Atom className="w-4 h-4" />
              {isSpanish ? "Ciencia · Tecnología · Ingeniería · Artes · Matemáticas" : "Science · Technology · Engineering · Arts · Mathematics"}
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black mb-6 text-white leading-tight">
              {isSpanish ? "El plan de estudios" : "The"}{" "}
              <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                S.T.E.A.M.
              </span>{" "}
              {isSpanish ? "" : "Curriculum"}
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-xl lg:text-2xl text-blue-100/80 mb-8 max-w-3xl mx-auto leading-relaxed">
              {isSpanish ? "En Universal One, S.T.E.A.M. no consiste en cinco materias separadas: es un enfoque integrado en el que todas las disciplinas se conectan para resolver problemas reales. El futuro de la educación en México y el mundo." : "At Universal One, S.T.E.A.M. is not five separate subjects — it is an integrated approach where every discipline connects to solve real-world problems. The future of education in Mexico and the world."}
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700 text-white font-bold shadow-lg shadow-blue-500/30">
                <a href="/apply">{isSpanish ? "Inscríbete ahora" : "Enroll Now"} <ArrowRight className="w-5 h-5 ml-2" /></a>
              </Button>
              <Button asChild size="lg" className="bg-white/10 border border-white/20 text-white hover:bg-white/20 font-semibold">
                <a href="#components">{isSpanish ? "Explora el plan de estudios" : "Explore the Curriculum"}</a>
              </Button>
              <Button asChild size="lg" className="bg-white text-indigo-900 hover:bg-gray-100 font-bold shadow-lg">
                <a
                  href="/manus-storage/S.T.E.A.M._The_Future_of_Education_in_Mexico_381810d8.pdf"
                  download="UOIA-STEAM-Curriculum-Brochure.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5 mr-2" />
                  {isSpanish ? "Descargar folleto" : "Download Brochure"}
                </a>
              </Button>
            </motion.div>

            {/* Key stats */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
              {[
                { num: "80%", label: isSpanish ? "de los empleos del futuro requieren habilidades STEAM" : "of future jobs require STEAM skills" },
                { num: "+20–30%", label: isSpanish ? "salarios más altos para egresados con formación STEAM" : "higher salaries for STEAM graduates" },
                { num: "5", label: isSpanish ? "disciplinas integradas" : "integrated disciplines" },
                { num: "100%", label: isSpanish ? "aprendizaje basado en proyectos" : "project-based learning" },
              ].map((s, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                  <div className="text-2xl font-black text-blue-300">{s.num}</div>
                  <div className="text-xs text-blue-200/70 font-semibold uppercase tracking-wide mt-1">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* What is STEAM */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="container">
          <motion.div
            className="max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 text-blue-600 uppercase text-sm font-bold tracking-widest mb-4">
                  <Atom className="w-5 h-5" />
                  {isSpanish ? "¿Qué es S.T.E.A.M.?" : "What is S.T.E.A.M.?"}
                </div>
                <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight">
                  {isSpanish ? "La integración es" : "Integration is"}{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">{isSpanish ? "la clave" : "the Key"}</span>
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  {isSpanish ? "S.T.E.A.M. no es la enseñanza de cinco materias por separado. Es un " : "S.T.E.A.M. is not the teaching of five separate subjects. It is an "}<strong>{isSpanish ? "enfoque integrado" : "integrated approach"}</strong>{isSpanish ? " en el que cada disciplina se conecta con las demás para resolver problemas reales." : " where each discipline connects with the others to solve real-world problems."}
                </p>
                <div className="space-y-3">
                  {[
                    isSpanish ? "Los estudiantes aprenden cómo funcionan las cosas en la realidad" : "Students learn how things work in reality",
                    isSpanish ? "Refleja cómo trabajan los profesionales en el mundo real" : "Reflects how professionals work in the real world",
                    isSpanish ? "Desarrolla el pensamiento crítico y la creatividad al mismo tiempo" : "Develops critical thinking and creativity simultaneously",
                    isSpanish ? "Prepara para empleos que aún no existen" : "Prepares for jobs that don't yet exist",
                  ].map((point, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gradient-to-br from-blue-600 to-violet-700 rounded-3xl p-8 text-white shadow-2xl">
                <h3 className="text-2xl font-black mb-6">S.T.E.A.M. vs. S.T.E.M.</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-2xl p-4">
                    <div className="text-sm font-bold text-white/60 uppercase tracking-wide mb-3">S.T.E.M.</div>
                    <div className="text-sm text-white/80 leading-relaxed mb-3">{isSpanish ? "Enfoque técnico. Forma profesionales competentes en disciplinas específicas." : "Technical focus. Produces competent professionals in specific disciplines."}</div>
                    <div className="flex items-start gap-2 text-red-300 text-xs">
                      <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      {isSpanish ? "Sin las artes, los estudiantes pueden carecer de creatividad, pensamiento de diseño y habilidades de comunicación esenciales para la verdadera innovación." : "Without Arts, students may lack creativity, design thinking, and communication skills essential for real innovation."}
                    </div>
                  </div>
                  <div className="bg-white/20 border-2 border-white/30 rounded-2xl p-4">
                    <div className="text-sm font-bold text-yellow-300 uppercase tracking-wide mb-3">S.T.E.A.M. ✓</div>
                    <div className="text-sm text-white/80 leading-relaxed mb-3">{isSpanish ? "Enfoque integral. Incorpora las artes para aportar creatividad, pensamiento de diseño y una perspectiva humana." : "Holistic focus. Integrates Arts to add creativity, design thinking, and human perspective."}</div>
                    <div className="flex items-start gap-2 text-emerald-300 text-xs">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      {isSpanish ? "Forma personas innovadoras capaces de pensar de manera compleja y preparadas para el mundo real." : "Produces innovators and complex thinkers ready for the real world."}
                    </div>
                  </div>
                </div>
                <p className="text-white/70 text-sm mt-4 text-center">
                  {isSpanish ? "Las artes enseñan a los estudiantes a pensar de forma creativa, resolver problemas de nuevas maneras, comunicar ideas visualmente y diseñar soluciones centradas en las personas." : "Arts teach students to think creatively, solve problems in new ways, communicate ideas visually, and design human-centered solutions."}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5 Components */}
      <section id="components" className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-violet-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Atom className="w-5 h-5" />
              {isSpanish ? "Los cinco pilares" : "The Five Pillars"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "Los cinco componentes de" : "The Five Components of"}{" "}
              <span className="bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">S.T.E.A.M.</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {isSpanish ? "Al dominar estos cinco componentes, los estudiantes no solo aprenden a utilizar la tecnología: aprenden a crearla." : "By mastering these five components, students don't just learn to use technology — they learn to create it."}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {steamComponents.map((comp) => (
              <motion.div
                key={comp.letter}
                variants={fadeInUp}
                className={`${comp.bg} border-2 rounded-3xl p-6 text-center hover:shadow-xl transition-all`}
                whileHover={{ y: -6 }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${comp.color} flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <span className="text-white text-3xl font-black">{comp.letter}</span>
                </div>
                <h3 className="font-black text-gray-900 text-lg mb-1">{isSpanish ? comp.labelEs : comp.label}</h3>
                <p lang={isSpanish ? "en" : "es"} className={`text-xs font-bold uppercase tracking-wide mb-3 ${comp.iconColor}`}>{isSpanish ? comp.label : comp.labelEs}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{isSpanish ? comp.descEs : comp.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Innovator callout */}
          <motion.div
            className="mt-12 bg-gradient-to-r from-slate-900 to-indigo-900 rounded-3xl p-8 text-center text-white shadow-2xl"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-4xl mb-4">🧠</div>
            <h3 className="text-2xl font-black mb-3">{isSpanish ? "El pensamiento innovador" : "The Innovative Thinker"}</h3>
            <p className="text-white/80 max-w-2xl mx-auto text-lg">
              {isSpanish ? "Al dominar estos cinco componentes, los estudiantes no solo aprenden a utilizar la tecnología: aprenden a " : "By mastering these five components, students don't just learn to use technology — they learn to "}<strong className="text-blue-300">{isSpanish ? "crearla" : "create it"}</strong>{isSpanish ? ". No memorizan fórmulas; las aplican para diseñar soluciones creativas a problemas reales." : ". They don't memorize formulas; they apply them to design creative solutions to real problems."}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Real-World Project Example */}
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="container">
          <motion.div
            className="max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-emerald-600 uppercase text-sm font-bold tracking-widest mb-4">
                <Leaf className="w-5 h-5" />
                {isSpanish ? "Aprendizaje basado en proyectos" : "Project-Based Learning"}
              </div>
              <h2 className="text-4xl font-black mb-4">
                {isSpanish ? "Cómo funciona S.T.E.A.M." : "How S.T.E.A.M. Works"}{" "}
                <span className="text-emerald-600">{isSpanish ? "en la práctica" : "in Practice"}</span>
              </h2>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                {isSpanish ? "El aprendizaje basado en proyectos plantea problemas reales a los estudiantes. En lugar de memorizar teoría de forma aislada, trabajan en equipo para construir soluciones tangibles y funcionales." : "Project-Based Learning faces students with real problems. Instead of memorizing theory in isolation, they work in teams to build tangible, functional solutions."}
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
                <div className="text-2xl font-black mb-1">💧 {isSpanish ? "Ejemplo: sistema sostenible de agua" : "Example: Sustainable Water System"}</div>
                <p className="text-white/80">{isSpanish ? "Un proyecto real en el que cada disciplina S.T.E.A.M. desempeña un papel fundamental." : "A real project where every S.T.E.A.M. discipline plays a vital role."}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
                {[
                  { letter: "S", color: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", label: isSpanish ? "Ciencia" : "Science", task: isSpanish ? "Análisis de la calidad del agua, estudio del ecosistema y métodos de filtración natural." : "Water quality analysis, ecosystem study, and natural filtration methods." },
                  { letter: "T", color: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", label: isSpanish ? "Tecnología" : "Technology", task: isSpanish ? "Uso de sensores para medir la pureza del agua y programación de alertas automáticas." : "Using sensors to measure water purity and programming automated alerts." },
                  { letter: "E", color: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", label: isSpanish ? "Ingeniería" : "Engineering", task: isSpanish ? "Diseño estructural y construcción de tuberías, bombas y mecanismos de distribución." : "Structural design and physical construction of pipes, pumps, and distribution mechanisms." },
                  { letter: "A", color: "bg-pink-50", border: "border-pink-200", text: "text-pink-700", label: isSpanish ? "Artes" : "Arts", task: isSpanish ? "Diseño ergonómico del sistema y creación de campañas visuales para sensibilizar a la comunidad." : "Ergonomic system design and creating visual campaigns to raise community awareness." },
                  { letter: "M", color: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", label: isSpanish ? "Matemáticas" : "Math", task: isSpanish ? "Cálculo de caudales, volumen de almacenamiento, geometría espacial y presupuesto del proyecto." : "Calculating flow rates, storage volume, spatial geometry, and project budget." },
                ].map((item) => (
                  <div key={item.letter} className={`${item.color} p-5`}>
                    <div className={`w-10 h-10 rounded-xl ${item.text} bg-white border-2 ${item.border} flex items-center justify-center font-black text-xl mb-3 shadow-sm`}>
                      {item.letter}
                    </div>
                    <div className={`font-black text-sm mb-2 ${item.text}`}>{item.label}</div>
                    <p className="text-gray-600 text-xs leading-relaxed">{item.task}</p>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-100">
                <div className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wide">{isSpanish ? "Resultados del proyecto" : "Project Results"}</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    isSpanish ? "Los estudiantes comprenden la relevancia de lo que aprenden." : "Students understand the relevance of what they learn.",
                    isSpanish ? "Desarrollan habilidades interpersonales como la comunicación y el liderazgo." : "They develop soft skills like communication and leadership.",
                    isSpanish ? "Colaboran tal como lo harían en un entorno laboral moderno." : "They collaborate exactly as they would in a modern work environment.",
                  ].map((r, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm">{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Skills Developed */}
      <section className="py-24 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Brain className="w-4 h-4" />
              {isSpanish ? "Habilidades para la vida" : "Skills for Life"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
              {isSpanish ? "Habilidades que desarrollan los estudiantes" : "Skills Students Develop"}{" "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">{isSpanish ? "con S.T.E.A.M." : "with S.T.E.A.M."}</span>
            </h2>
            <p className="text-xl text-blue-100/70 max-w-2xl mx-auto">
              {isSpanish ? "Más allá de los conocimientos académicos, S.T.E.A.M. desarrolla las capacidades humanas que definen el éxito en el siglo 21." : "Beyond academic knowledge, S.T.E.A.M. builds the human capabilities that define success in the 21st century."}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {skills.map((skill, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
                whileHover={{ scale: 1.02 }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${skill.color} flex items-center justify-center mb-4 shadow-lg`}>
                  <skill.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-black text-white mb-1">{isSpanish ? skill.titleEs : skill.title}</h3>
                <p lang={isSpanish ? "en" : "es"} className="text-blue-300/70 text-xs font-semibold uppercase tracking-wide mb-3">{isSpanish ? skill.title : skill.titleEs}</p>
                <p className="text-blue-100/60 text-sm leading-relaxed">{isSpanish ? skill.descEs : skill.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why STEAM is Mandatory */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-orange-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Globe className="w-5 h-5" />
              {isSpanish ? "Por qué es importante" : "Why It Matters"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "Por qué S.T.E.A.M. es esencial para las" : "Why S.T.E.A.M. is Essential for"}{" "}
              <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">{isSpanish ? "academias modernas" : "Modern Academies"}</span>
            </h2>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              { icon: "🌍", stat: "80%", label: isSpanish ? "Tendencia global" : "Global Trend", desc: isSpanish ? "de los empleos del futuro requerirán habilidades STEAM. Los estudiantes sin esta preparación enfrentarán un mercado laboral que exige competencias que no tienen." : "of future jobs will require STEAM skills. Unprepared students will face a labor market demanding competencies they don't have." },
              { icon: "💰", stat: "+20–30%", label: isSpanish ? "Impacto económico" : "Economic Impact", desc: isSpanish ? "Las habilidades STEAM permiten acceder a salarios significativamente más altos, lo que garantiza estabilidad financiera y movilidad social para los egresados." : "STEAM skills command significantly higher salaries, ensuring financial stability and social mobility for graduates." },
              { icon: "🔧", stat: isSpanish ? "Personas resolutivas" : "Solvers", label: isSpanish ? "Demanda laboral" : "Labor Demand", desc: isSpanish ? "Las empresas ya no buscan solo técnicos; buscan personas que resuelvan problemas con creatividad, piensen de forma crítica y tengan una gran capacidad de adaptación." : "Companies no longer just seek technicians; they seek creative problem-solvers, critical thinkers, and highly adaptable people." },
              { icon: "🇲🇽", stat: isSpanish ? "Innovación" : "Innovation", label: isSpanish ? "La posición de México" : "Mexico's Position", desc: isSpanish ? "Para competir a nivel mundial, México necesita talento capaz de innovar, no solo de fabricar. STEAM es el motor de la transformación económica del país." : "To compete globally, Mexico needs talent capable of innovating, not just manufacturing. STEAM is the engine for the country's economic transformation." },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="bg-gradient-to-br from-slate-50 to-white border-2 border-gray-100 rounded-3xl p-6 text-center hover:shadow-xl transition-all hover:border-orange-200"
                whileHover={{ y: -4 }}
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="text-3xl font-black text-orange-600 mb-1">{item.stat}</div>
                <div className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-3">{item.label}</div>
                <p className="text-gray-600 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* S.T.E.A.M. Careers */}
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-teal-600 uppercase text-sm font-bold tracking-widest mb-4">
              <TrendingUp className="w-5 h-5" />
              {isSpanish ? "Carreras en el mundo real" : "Real-World Careers"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "Carreras S.T.E.A.M. en el" : "S.T.E.A.M. Careers in the"}{" "}
              <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">{isSpanish ? "mundo real" : "Real World"}</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {isSpanish ? "S.T.E.A.M. prepara a los estudiantes para una amplia variedad de profesiones de alto impacto, combinando habilidades técnicas avanzadas con creatividad y empatía." : "S.T.E.A.M. prepares students for a wide range of high-impact professions, combining advanced technical skills with creativity and empathy."}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {careers.map((career, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:border-teal-200 transition-all"
                whileHover={{ y: -4 }}
              >
                <div className="text-4xl mb-4">{career.emoji}</div>
                <h3 className="font-black text-gray-900 text-lg mb-1">{isSpanish ? career.titleEs : career.title}</h3>
                <p lang={isSpanish ? "en" : "es"} className="text-teal-600 text-xs font-bold uppercase tracking-wide mb-3">{isSpanish ? career.title : career.titleEs}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{isSpanish ? career.descEs : career.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Benefits for Your Child */}
      <section className="py-24 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-400/30 text-yellow-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Heart className="w-4 h-4" />
              {isSpanish ? "Para tu hijo" : "For Your Child"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
              {isSpanish ? "Beneficios directos" : "Direct Benefits"}{" "}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">{isSpanish ? "para tu hijo" : "for Your Child"}</span>
            </h2>
            <p className="text-xl text-blue-100/70 max-w-2xl mx-auto">
              {isSpanish ? "La educación S.T.E.A.M. transforma no solo lo que saben los estudiantes, sino también las personas en las que se convierten." : "S.T.E.A.M. education transforms not just what students know, but who they become."}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {benefits.map((benefit, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
                whileHover={{ scale: 1.02 }}
              >
                <benefit.icon className={`w-8 h-8 ${benefit.color} mb-4`} />
                <h3 className="text-xl font-black text-white mb-1">{isSpanish ? benefit.titleEs : benefit.title}</h3>
                <p lang={isSpanish ? "en" : "es"} className="text-white/40 text-xs font-semibold uppercase tracking-wide mb-3">{isSpanish ? benefit.title : benefit.titleEs}</p>
                <p className="text-blue-100/60 text-sm leading-relaxed">{isSpanish ? benefit.descEs : benefit.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Myths vs Reality */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-red-600 uppercase text-sm font-bold tracking-widest mb-4">
                <XCircle className="w-5 h-5" />
                {isSpanish ? "Mitos y realidad" : "Myths vs. Reality"}
              </div>
              <h2 className="text-4xl font-black mb-4">
                {isSpanish ? "Mitos comunes sobre" : "Common Myths About"}{" "}
                <span className="text-red-600">S.T.E.A.M.</span>
              </h2>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                {isSpanish ? "Aclaremos las ideas equivocadas más comunes sobre la educación S.T.E.A.M." : "Let's address the most common misconceptions about S.T.E.A.M. education."}
              </p>
            </div>

            <div className="space-y-4">
              {myths.map((item, i) => (
                <motion.div
                  key={i}
                  className="bg-white border-2 border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="flex">
                    <div className="bg-red-50 border-r border-red-100 p-5 flex-shrink-0 w-12 flex items-center justify-center">
                      <XCircle className="w-5 h-5 text-red-400" />
                    </div>
                    <div className="p-5 flex-1">
                      <p className="text-gray-500 text-sm line-through mb-2">{isSpanish ? "MITO:" : "MYTH:"} {isSpanish ? item.mythEs : item.myth}</p>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-800 text-sm font-semibold">{isSpanish ? item.realityEs : item.reality}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mexico Reform Context */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="container">
          <motion.div
            className="max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-green-700 uppercase text-sm font-bold tracking-widest mb-4">
                🇲🇽 {isSpanish ? "La reforma educativa de México" : "Mexico's Educational Reform"}
              </div>
              <h2 className="text-4xl font-black mb-4">
                {isSpanish ? "S.T.E.A.M. y el" : "S.T.E.A.M. & the"}{" "}
                <span className="text-green-700">{isSpanish ? "futuro de México" : "Future of Mexico"}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                { icon: "📚", title: isSpanish ? "Modernización de la SEP" : "SEP Modernization", desc: isSpanish ? "El nuevo plan de estudios integra metodologías S.T.E.A.M. para transformar la educación básica, pasando de la memorización al aprendizaje activo y la resolución de problemas reales." : "The new curriculum integrates S.T.E.A.M. methodologies to transform basic education, moving away from memorization toward active learning and real-world problem solving." },
                { icon: "⚖️", title: isSpanish ? "Equidad educativa" : "Educational Equity", desc: isSpanish ? "El objetivo del gobierno es democratizar el acceso a la tecnología y la innovación, asegurando que tanto las escuelas públicas como las privadas participen en esta transformación." : "The government's goal is to democratize access to technology and innovation, ensuring that both public and private schools participate in this transformation." },
                { icon: "🤝", title: isSpanish ? "Alianzas estratégicas" : "Strategic Alliances", desc: isSpanish ? "Se fomenta la colaboración activa entre el gobierno, las instituciones educativas y el sector tecnológico para ofrecer recursos, capacitación docente y herramientas modernas." : "Fostering active collaboration between government, educational institutions, and the technology sector to provide resources, teacher training, and modern tools." },
              ].map((item, i) => (
                <div key={i} className="bg-green-50 border-2 border-green-100 rounded-2xl p-6 text-center">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="font-black text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-green-700 to-emerald-700 rounded-3xl p-8 text-white text-center shadow-2xl">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-2xl font-black mb-3">{isSpanish ? "La oportunidad histórica de México" : "Mexico's Historic Opportunity"}</h3>
              <p className="text-white/85 text-lg max-w-2xl mx-auto">
                {isSpanish ? "México tiene la oportunidad histórica de dar un salto cualitativo. Al adoptar S.T.E.A.M. ahora, podemos pasar de una economía basada en la manufactura a convertirnos en una potencia de innovación y desarrollo tecnológico." : "Mexico has the historic opportunity to make a qualitative leap. By adopting S.T.E.A.M. now, we can transition from a manufacturing-based economy to becoming a powerhouse of innovation and technological development."}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-700">
        <motion.div
          className="container text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
            {isSpanish ? "S.T.E.A.M. es el presente, no el futuro" : "S.T.E.A.M. Is the Present, Not the Future"}
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            {isSpanish ? "La transformación global ya está ocurriendo. Posponer la adopción de S.T.E.A.M. pone en desventaja a la próxima generación. Inscribe a tu hijo en Universal One hoy." : "The global transformation is already happening. Delaying the adoption of S.T.E.A.M. puts the next generation at a disadvantage. Enroll your child at Universal One today."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-blue-700 hover:bg-gray-100 font-bold text-base shadow-lg">
              <a href="/apply">{isSpanish ? "Solicita admisión ahora" : "Apply Now"} <ArrowRight className="w-5 h-5 ml-2" /></a>
            </Button>
            <Button asChild size="lg" className="bg-white/20 text-white hover:bg-white/30 border-2 border-white font-bold text-base">
              <a href="/contact">{isSpanish ? "Contacta a admisiones" : "Contact Admissions"}</a>
            </Button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
