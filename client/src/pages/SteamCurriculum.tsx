import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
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
  { icon: Brain, title: "Critical Thinking", titleEs: "Pensamiento Crítico", desc: "Analyze complex problems, evaluate information from multiple sources, and make evidence-based decisions.", color: "from-blue-500 to-indigo-600" },
  { icon: Lightbulb, title: "Creativity", titleEs: "Creatividad", desc: "Generate innovative solutions and lateral thinking to tackle challenges from unique, unconventional perspectives.", color: "from-yellow-500 to-orange-500" },
  { icon: Users, title: "Collaboration", titleEs: "Colaboración", desc: "Work effectively in multidisciplinary teams, communicate ideas clearly, and respect others' contributions.", color: "from-teal-500 to-emerald-600" },
  { icon: Zap, title: "Adaptability", titleEs: "Adaptabilidad", desc: "Thrive in changing environments and adjust strategies when facing new information or unexpected variables.", color: "from-violet-500 to-purple-600" },
  { icon: Shield, title: "Resilience", titleEs: "Resiliencia", desc: "Learn from failure as part of the iterative design process, persisting through obstacles to find the right solution.", color: "from-rose-500 to-pink-600" },
  { icon: Cpu, title: "Digital Literacy", titleEs: "Alfabetización Digital", desc: "Master modern technological tools, understand data, and use technology as creators — not just consumers.", color: "from-cyan-500 to-blue-600" },
];

const careers = [
  { emoji: "⚡", title: "Renewable Energy Engineer", titleEs: "Ingeniero en Energía Renovable", desc: "Designing and implementing sustainable solutions for the global energy future." },
  { emoji: "📊", title: "Data Scientist", titleEs: "Científico de Datos", desc: "Analyzing complex datasets to predict trends and solve strategic problems." },
  { emoji: "🎨", title: "UX/UI Designer", titleEs: "Diseñador UX/UI", desc: "Creating accessible, intuitive technology centered on human experience." },
  { emoji: "🦾", title: "Biomedical Engineer", titleEs: "Ingeniero Biomédico", desc: "Developing medical innovations, prosthetics, and life-saving technological equipment." },
  { emoji: "🌿", title: "Environmental Scientist", titleEs: "Científico Ambiental", desc: "Addressing climate change challenges and leading ecosystem conservation efforts." },
  { emoji: "🎮", title: "Digital Artist & Animator", titleEs: "Artista Digital y Animador", desc: "Creating visual content, simulations, and virtual environments for communication and entertainment." },
];

const benefits = [
  { icon: Heart, title: "Greater Engagement", titleEs: "Mayor Compromiso", desc: "Learning feels relevant and exciting. Students engage more when they see the practical application of what they study.", color: "text-rose-500" },
  { icon: Star, title: "Confidence & Self-Esteem", titleEs: "Confianza y Autoestima", desc: "Success in completing real, tangible projects builds deep confidence in their own problem-solving abilities.", color: "text-yellow-500" },
  { icon: Globe, title: "Future-Ready", titleEs: "Preparación para el Futuro", desc: "They will be ready to thrive in jobs and technologies that don't yet exist, thanks to their adaptability and continuous learning.", color: "text-blue-500" },
  { icon: Users, title: "Soft Skills", titleEs: "Habilidades Blandas", desc: "They develop essential competencies: effective communication, teamwork, empathy, and collaborative leadership.", color: "text-teal-500" },
  { icon: Lightbulb, title: "Unlimited Creativity", titleEs: "Creatividad Sin Límites", desc: "They are encouraged to think outside the box, question the status quo, and design innovative solutions without fear of failure.", color: "text-orange-500" },
  { icon: TrendingUp, title: "Economic Opportunity", titleEs: "Oportunidad Económica", desc: "S.T.E.A.M. skills open doors to high-growth careers, greater job stability, and significantly higher earning potential.", color: "text-emerald-500" },
];

const myths = [
  {
    myth: "S.T.E.A.M. is only for kids who love math and science.",
    reality: "False. S.T.E.A.M. includes design, arts, and creative problem-solving, attracting students with diverse interests and talents.",
  },
  {
    myth: "Traditional education is a proven and safe method for success.",
    reality: "Outdated. The memorization-based traditional model does not prepare students for modern dynamic and technological jobs.",
  },
  {
    myth: "Implementing S.T.E.A.M. is too expensive and requires complex equipment.",
    reality: "Inaccurate. It is a methodology, not expensive equipment. It can be implemented with existing resources, creativity, and recycled materials.",
  },
  {
    myth: "By focusing on technology, my child will lose their humanities education.",
    reality: "On the contrary. S.T.E.A.M. emphasizes human-centered design, ethics in technology, and the social impact of innovations.",
  },
];

export default function SteamCurriculum() {
  return (
    <div className="min-h-screen bg-white">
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
              Science · Technology · Engineering · Arts · Mathematics
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black mb-6 text-white leading-tight">
              The{" "}
              <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                S.T.E.A.M.
              </span>{" "}
              Curriculum
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-xl lg:text-2xl text-blue-100/80 mb-8 max-w-3xl mx-auto leading-relaxed">
              At Universal One, S.T.E.A.M. is not five separate subjects — it is an integrated approach where every discipline connects to solve real-world problems. The future of education in Mexico and the world.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700 text-white font-bold shadow-lg shadow-blue-500/30">
                <a href="/apply">Enroll Now <ArrowRight className="w-5 h-5 ml-2" /></a>
              </Button>
              <Button asChild size="lg" className="bg-white/10 border border-white/20 text-white hover:bg-white/20 font-semibold">
                <a href="#components">Explore the Curriculum</a>
              </Button>
              <Button asChild size="lg" className="bg-white text-indigo-900 hover:bg-gray-100 font-bold shadow-lg">
                <a
                  href="/manus-storage/S.T.E.A.M._The_Future_of_Education_in_Mexico_381810d8.pdf"
                  download="UOIA-STEAM-Curriculum-Brochure.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download Brochure
                </a>
              </Button>
            </motion.div>

            {/* Key stats */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
              {[
                { num: "80%", label: "of future jobs require STEAM skills" },
                { num: "+20–30%", label: "higher salaries for STEAM graduates" },
                { num: "5", label: "integrated disciplines" },
                { num: "100%", label: "project-based learning" },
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
                  What is S.T.E.A.M.?
                </div>
                <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight">
                  Integration is{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">the Key</span>
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  S.T.E.A.M. is not the teaching of five separate subjects. It is an <strong>integrated approach</strong> where each discipline connects with the others to solve real-world problems.
                </p>
                <div className="space-y-3">
                  {[
                    "Students learn how things work in reality",
                    "Reflects how professionals work in the real world",
                    "Develops critical thinking and creativity simultaneously",
                    "Prepares for jobs that don't yet exist",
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
                    <div className="text-sm text-white/80 leading-relaxed mb-3">Technical focus. Produces competent professionals in specific disciplines.</div>
                    <div className="flex items-start gap-2 text-red-300 text-xs">
                      <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      Without Arts, students may lack creativity, design thinking, and communication skills essential for real innovation.
                    </div>
                  </div>
                  <div className="bg-white/20 border-2 border-white/30 rounded-2xl p-4">
                    <div className="text-sm font-bold text-yellow-300 uppercase tracking-wide mb-3">S.T.E.A.M. ✓</div>
                    <div className="text-sm text-white/80 leading-relaxed mb-3">Holistic focus. Integrates Arts to add creativity, design thinking, and human perspective.</div>
                    <div className="flex items-start gap-2 text-emerald-300 text-xs">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      Produces innovators and complex thinkers ready for the real world.
                    </div>
                  </div>
                </div>
                <p className="text-white/70 text-sm mt-4 text-center">
                  Arts teach students to think creatively, solve problems in new ways, communicate ideas visually, and design human-centered solutions.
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
              The Five Pillars
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              The Five Components of{" "}
              <span className="bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">S.T.E.A.M.</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              By mastering these five components, students don't just learn to use technology — they learn to create it.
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
                <h3 className="font-black text-gray-900 text-lg mb-1">{comp.label}</h3>
                <p className={`text-xs font-bold uppercase tracking-wide mb-3 ${comp.iconColor}`}>{comp.labelEs}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{comp.desc}</p>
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
            <h3 className="text-2xl font-black mb-3">The Innovative Thinker</h3>
            <p className="text-white/80 max-w-2xl mx-auto text-lg">
              By mastering these five components, students don't just learn to use technology — they learn to <strong className="text-blue-300">create it</strong>. They don't memorize formulas; they apply them to design creative solutions to real problems.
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
                Project-Based Learning
              </div>
              <h2 className="text-4xl font-black mb-4">
                How S.T.E.A.M. Works{" "}
                <span className="text-emerald-600">in Practice</span>
              </h2>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                Project-Based Learning faces students with real problems. Instead of memorizing theory in isolation, they work in teams to build tangible, functional solutions.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
                <div className="text-2xl font-black mb-1">💧 Example: Sustainable Water System</div>
                <p className="text-white/80">A real project where every S.T.E.A.M. discipline plays a vital role.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
                {[
                  { letter: "S", color: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", label: "Science", task: "Water quality analysis, ecosystem study, and natural filtration methods." },
                  { letter: "T", color: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", label: "Technology", task: "Using sensors to measure water purity and programming automated alerts." },
                  { letter: "E", color: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", label: "Engineering", task: "Structural design and physical construction of pipes, pumps, and distribution mechanisms." },
                  { letter: "A", color: "bg-pink-50", border: "border-pink-200", text: "text-pink-700", label: "Arts", task: "Ergonomic system design and creating visual campaigns to raise community awareness." },
                  { letter: "M", color: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", label: "Math", task: "Calculating flow rates, storage volume, spatial geometry, and project budget." },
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
                <div className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wide">Project Results</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    "Students understand the relevance of what they learn.",
                    "They develop soft skills like communication and leadership.",
                    "They collaborate exactly as they would in a modern work environment.",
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
              Skills for Life
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
              Skills Students Develop{" "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">with S.T.E.A.M.</span>
            </h2>
            <p className="text-xl text-blue-100/70 max-w-2xl mx-auto">
              Beyond academic knowledge, S.T.E.A.M. builds the human capabilities that define success in the 21st century.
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
                <h3 className="text-xl font-black text-white mb-1">{skill.title}</h3>
                <p className="text-blue-300/70 text-xs font-semibold uppercase tracking-wide mb-3">{skill.titleEs}</p>
                <p className="text-blue-100/60 text-sm leading-relaxed">{skill.desc}</p>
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
              Why It Matters
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              Why S.T.E.A.M. is Essential for{" "}
              <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Modern Academies</span>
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
              { icon: "🌍", stat: "80%", label: "Global Trend", desc: "of future jobs will require STEAM skills. Unprepared students will face a labor market demanding competencies they don't have." },
              { icon: "💰", stat: "+20–30%", label: "Economic Impact", desc: "STEAM skills command significantly higher salaries, ensuring financial stability and social mobility for graduates." },
              { icon: "🔧", stat: "Solvers", label: "Labor Demand", desc: "Companies no longer just seek technicians; they seek creative problem-solvers, critical thinkers, and highly adaptable people." },
              { icon: "🇲🇽", stat: "Innovation", label: "Mexico's Position", desc: "To compete globally, Mexico needs talent capable of innovating, not just manufacturing. STEAM is the engine for the country's economic transformation." },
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
              Real-World Careers
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              S.T.E.A.M. Careers in the{" "}
              <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Real World</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              S.T.E.A.M. prepares students for a wide range of high-impact professions, combining advanced technical skills with creativity and empathy.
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
                <h3 className="font-black text-gray-900 text-lg mb-1">{career.title}</h3>
                <p className="text-teal-600 text-xs font-bold uppercase tracking-wide mb-3">{career.titleEs}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{career.desc}</p>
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
              For Your Child
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
              Direct Benefits{" "}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">for Your Child</span>
            </h2>
            <p className="text-xl text-blue-100/70 max-w-2xl mx-auto">
              S.T.E.A.M. education transforms not just what students know, but who they become.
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
                <h3 className="text-xl font-black text-white mb-1">{benefit.title}</h3>
                <p className="text-white/40 text-xs font-semibold uppercase tracking-wide mb-3">{benefit.titleEs}</p>
                <p className="text-blue-100/60 text-sm leading-relaxed">{benefit.desc}</p>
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
                Myths vs. Reality
              </div>
              <h2 className="text-4xl font-black mb-4">
                Common Myths About{" "}
                <span className="text-red-600">S.T.E.A.M.</span>
              </h2>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                Let's address the most common misconceptions about S.T.E.A.M. education.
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
                      <p className="text-gray-500 text-sm line-through mb-2">MYTH: {item.myth}</p>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-800 text-sm font-semibold">{item.reality}</p>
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
                🇲🇽 Mexico's Educational Reform
              </div>
              <h2 className="text-4xl font-black mb-4">
                S.T.E.A.M. &amp; the{" "}
                <span className="text-green-700">Future of Mexico</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                { icon: "📚", title: "SEP Modernization", desc: "The new curriculum integrates S.T.E.A.M. methodologies to transform basic education, moving away from memorization toward active learning and real-world problem solving." },
                { icon: "⚖️", title: "Educational Equity", desc: "The government's goal is to democratize access to technology and innovation, ensuring that both public and private schools participate in this transformation." },
                { icon: "🤝", title: "Strategic Alliances", desc: "Fostering active collaboration between government, educational institutions, and the technology sector to provide resources, teacher training, and modern tools." },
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
              <h3 className="text-2xl font-black mb-3">Mexico's Historic Opportunity</h3>
              <p className="text-white/85 text-lg max-w-2xl mx-auto">
                Mexico has the historic opportunity to make a qualitative leap. By adopting S.T.E.A.M. now, we can transition from a manufacturing-based economy to becoming a powerhouse of innovation and technological development.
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
            S.T.E.A.M. Is the Present, Not the Future
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            The global transformation is already happening. Delaying the adoption of S.T.E.A.M. puts the next generation at a disadvantage. Enroll your child at Universal One today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-blue-700 hover:bg-gray-100 font-bold text-base shadow-lg">
              <a href="/apply">Apply Now <ArrowRight className="w-5 h-5 ml-2" /></a>
            </Button>
            <Button asChild size="lg" className="bg-white/20 text-white hover:bg-white/30 border-2 border-white font-bold text-base">
              <a href="/contact">Contact Admissions</a>
            </Button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
