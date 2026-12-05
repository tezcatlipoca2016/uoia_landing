import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight, Leaf, Globe, Zap, Award, Users, BookOpen } from "lucide-react";

const fadeInUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

const VALUES = [
  { icon: Leaf, title: "Solarpunk Vision", titleEs: "Visión Solarpunk", desc: "We believe in a future where technology and nature coexist in harmony. Our campuses are living laboratories of sustainable innovation.", descEs: "Creemos en un futuro en el que la tecnología y la naturaleza conviven en armonía. Nuestros campus son laboratorios vivos de innovación sostenible.", color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/20", iconColor: "text-emerald-400" },
  { icon: Zap, title: "STEAM Excellence", titleEs: "Excelencia STEAM", desc: "Science, Technology, Engineering, Arts, and Mathematics are woven into every lesson, project, and experience at Universal One.", descEs: "La ciencia, la tecnología, la ingeniería, las artes y las matemáticas se integran en cada clase, proyecto y experiencia en Universal One.", color: "from-amber-500/20 to-orange-500/10 border-amber-500/20", iconColor: "text-amber-400" },
  { icon: Globe, title: "Polyglot Culture", titleEs: "Cultura políglota", desc: "Students learn in multiple languages, building the cognitive flexibility and cultural empathy needed to thrive in a global society.", descEs: "Los estudiantes aprenden en varios idiomas y desarrollan la flexibilidad cognitiva y la empatía cultural necesarias para prosperar en una sociedad global.", color: "from-blue-500/20 to-indigo-500/10 border-blue-500/20", iconColor: "text-blue-400" },
  { icon: Award, title: "Athletic Excellence", titleEs: "Excelencia deportiva", desc: "Our international athletic programs develop discipline, resilience, and teamwork — qualities that define leaders in every field.", descEs: "Nuestros programas deportivos internacionales desarrollan disciplina, resiliencia y trabajo en equipo: cualidades que distinguen a los líderes en todos los ámbitos.", color: "from-red-500/20 to-orange-500/10 border-red-500/20", iconColor: "text-red-400" },
  { icon: Users, title: "Global Community", titleEs: "Comunidad global", desc: "With students from 50+ countries, Universal One is a microcosm of the world — diverse, inclusive, and united by curiosity.", descEs: "Con estudiantes de 50+ países, Universal One es un reflejo del mundo: diverso, inclusivo y unido por la curiosidad.", color: "from-purple-500/20 to-violet-500/10 border-purple-500/20", iconColor: "text-purple-400" },
  { icon: BookOpen, title: "Knowledge Seekers", titleEs: "Knowledge Seekers", desc: "We don't just teach content — we cultivate the love of learning itself. Every student is a Knowledge Seeker on a lifelong journey.", descEs: "No solo enseñamos contenidos: cultivamos el amor por aprender. Cada estudiante es un Knowledge Seeker en un camino de aprendizaje para toda la vida.", color: "from-teal-500/20 to-cyan-500/10 border-teal-500/20", iconColor: "text-teal-400" },
];

const TEAM = [
  { name: "Bubba Dabis", role: "UOIA Leadership", roleEs: "Liderazgo de UOIA", desc: "Helping shape an international learning community where AI, STEAM, languages, creativity, and student growth work together.", descEs: "Contribuye a formar una comunidad internacional de aprendizaje que integra la inteligencia artificial, STEAM, los idiomas, la creatividad y el desarrollo estudiantil.", image: "/manus-storage/uoia-avatar-bubba-dabis_a01af709.png", accent: "from-teal-400 to-emerald-400" },
  { name: "Elizabeth Lua", role: "School Administration", roleEs: "Administración escolar", desc: "Supporting families and the UOIA community with thoughtful communication, organization, and a welcoming admissions experience.", descEs: "Apoya a las familias y a la comunidad de UOIA con una comunicación atenta, organización y un proceso de admisiones acogedor.", image: "/manus-storage/uoia-avatar-elizabeth-lua-v2_064bb969.png", accent: "from-rose-400 to-orange-300" },
  { name: "Jessica Castillo", role: "Capoeira, Mathematics & Robotics Teacher", roleEs: "Docente de capoeira, matemáticas y robótica", desc: "Bringing movement, problem-solving, and hands-on invention together through capoeira, mathematics, and robotics learning.", descEs: "Integra el movimiento, la resolución de problemas y la creación práctica mediante el aprendizaje de capoeira, matemáticas y robótica.", image: "/manus-storage/uoia-avatar-jessica-castillo-v2_34542f88.png", accent: "from-amber-300 to-teal-300" },
  { name: "Andrea Gamboa", role: "Coach & LIOTA Teacher", roleEs: "Entrenadora y docente de LIOTA", desc: "Coaching students with energy and care while supporting language learning through the LIOTA partnership.", descEs: "Entrena a los estudiantes con energía y dedicación, y apoya el aprendizaje de idiomas mediante la alianza con LIOTA.", image: "/manus-storage/uoia-avatar-andrea-gamboa-v2_d2662d56.png", accent: "from-emerald-300 to-cyan-300" },
  { name: "Fernando", role: "Music Teacher", roleEs: "Docente de música", desc: "Guiding students to explore rhythm, performance, collaboration, and creative expression through music.", descEs: "Guía a los estudiantes en la exploración del ritmo, la interpretación, la colaboración y la expresión creativa a través de la música.", image: "/manus-storage/uoia-avatar-fernando-v2_bcc06b6b.png", accent: "from-violet-300 to-fuchsia-300" },
  { name: "Capoeira Instructor", nameEs: "Instructor de capoeira", role: "Movement & Cultural Arts", roleEs: "Movimiento y artes culturales", desc: "Helping students build coordination, confidence, rhythm, and community through capoeira practice and cultural learning.", descEs: "Ayuda a los estudiantes a desarrollar coordinación, confianza, ritmo y sentido de comunidad mediante la práctica de capoeira y el aprendizaje cultural.", image: "/manus-storage/uoia-avatar-capoeira-instructor-v2_6b0830d8.png", accent: "from-emerald-300 to-amber-300" },
  { name: "Mathematics & Robotics Instructor", nameEs: "Instructor de matemáticas y robótica", role: "Mathematics & Robotics", roleEs: "Matemáticas y robótica", desc: "Guiding students through mathematical thinking, creative engineering challenges, and hands-on robotics exploration.", descEs: "Guía a los estudiantes en el pensamiento matemático, los retos creativos de ingeniería y la exploración práctica de la robótica.", image: "/manus-storage/uoia-avatar-math-robotics-instructor_272ecc99.png", accent: "from-violet-300 to-teal-300" },
  { name: "Miss Felecia", role: "Botany Instructor", roleEs: "Docente de botánica", desc: "Helping students investigate plants, ecosystems, and the living systems that connect science with everyday life.", descEs: "Ayuda a los estudiantes a investigar las plantas, los ecosistemas y los sistemas vivos que conectan la ciencia con la vida cotidiana.", image: "/manus-storage/uoia-avatar-miss-felecia_168112f3.png", accent: "from-lime-300 to-emerald-300" },
  { name: "Alex", role: "Physical Education Instructor", roleEs: "Docente de educación física", desc: "Supporting healthy movement, teamwork, athletic confidence, and lifelong habits of well-being.", descEs: "Fomenta el movimiento saludable, el trabajo en equipo, la confianza en la práctica deportiva y los hábitos de bienestar para toda la vida.", image: "/manus-storage/uoia-avatar-alex_c1a05761.png", accent: "from-cyan-300 to-amber-300" },
  { name: "Dixie Aragon", role: "International Director", roleEs: "Directora internacional", desc: "Coordinating international opportunities and supporting the academy's cross-campus learning community.", descEs: "Coordina oportunidades internacionales y apoya a la comunidad de aprendizaje que conecta los campus de la academia.", image: "/manus-storage/uoia-avatar-dixie-aragon_14a06cfd.png", accent: "from-teal-300 to-violet-300" },
  { name: "Bob Davis", role: "Director of Human Resources", roleEs: "Director de recursos humanos", desc: "Supporting the people, systems, and professional culture that help the UOIA community thrive.", descEs: "Apoya a las personas, los sistemas y la cultura profesional que permiten prosperar a la comunidad de UOIA.", image: "/manus-storage/uoia-avatar-bob-davis_544cdda6.png", accent: "from-coral-300 to-amber-300" },
  { name: "Earl Garland", role: "Denver Director of Administration", roleEs: "Director de administración en Denver", location: "Denver, Colorado, USA", locationEs: "Denver, Colorado, Estados Unidos", desc: "Leading administrative coordination for UOIA's Denver operations and student-support experience.", descEs: "Dirige la coordinación administrativa de las operaciones de UOIA en Denver y de la experiencia de apoyo estudiantil.", image: "/manus-storage/uoia-avatar-earl-garland_b64f6bc0.png", accent: "from-cyan-300 to-blue-300" },
  { name: "Yosef Bennett", role: "Youth Programs Director", roleEs: "Director de programas juveniles", desc: "Developing youth experiences that build leadership, curiosity, belonging, and practical confidence.", descEs: "Desarrolla experiencias para jóvenes que fortalecen el liderazgo, la curiosidad, el sentido de pertenencia y la confianza para actuar.", image: "/manus-storage/uoia-avatar-yosef-bennett_751cf62c.png", accent: "from-emerald-300 to-amber-300" },
  { name: "Adan Aviles", role: "Director of Latin American Operations", roleEs: "Director de operaciones en América Latina", location: "Baja California, Mexico", locationEs: "Baja California, México", desc: "Supporting UOIA's programs, partnerships, and operations across Latin America.", descEs: "Apoya los programas, las alianzas y las operaciones de UOIA en América Latina.", image: "/manus-storage/uoia-avatar-adan-aviles_d18b95cb.png", accent: "from-coral-300 to-teal-300" },
  { name: "Wynton Bernard", role: "Director of Baseball International Camps", roleEs: "Director de campamentos internacionales de béisbol", location: "USA & Mexico", locationEs: "Estados Unidos y México", desc: "Leading international baseball camp experiences that combine athletic development, discipline, and cultural exchange.", descEs: "Dirige campamentos internacionales de béisbol que combinan desarrollo deportivo, disciplina e intercambio cultural.", image: "/manus-storage/uoia-avatar-wynton-bernard_0dafa08b.png", accent: "from-blue-300 to-amber-300" },
  { name: "Walter Bernard", role: "Legal Counsel · North American Operations", roleEs: "Asesor jurídico · Operaciones en América del Norte", location: "North America", locationEs: "América del Norte", desc: "Supporting legal coordination and operational guidance for UOIA's North American programs.", descEs: "Apoya la coordinación jurídica y la orientación operativa de los programas de UOIA en América del Norte.", image: "/manus-storage/uoia-avatar-walter-bernard_2610d4cd.png", accent: "from-violet-300 to-slate-300" },
  { name: "Tonatiuh Xail Davis", role: "First Editor · Media & Video", roleEs: "Primer editor · Medios y video", desc: "Shaping visual stories, video editing, and media production across the UOIA community.", descEs: "Da forma a las historias visuales, la edición de video y la producción de medios en la comunidad de UOIA.", image: "/manus-storage/uoia-avatar-tonatiuh-xail-davis_46a498ce.png", accent: "from-fuchsia-300 to-teal-300" },
];

const STATS = [
  { number: "150k+", label: "Scholarships Awarded", labelEs: "Becas otorgadas", icon: "🏆" },
  { number: "50+", label: "Countries Represented", labelEs: "Países representados", icon: "🌍" },
  { number: "2", label: "Global Campuses", labelEs: "Campus globales", icon: "🏫" },
  { number: "100%", label: "STEAM Integrated", labelEs: "Integración de STEAM", icon: "🔬" },
];

export default function About() {
  const { language } = useLanguage();
  const isSpanish = language === "es";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-24 lg:pt-32 pb-24 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-1/3 w-96 h-96 bg-teal-500 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-purple-500 rounded-full blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full px-4 py-2 text-sm font-semibold mb-6">
              <Leaf className="w-4 h-4" /> {isSpanish ? "Nuestra historia" : "Our Story"}
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-tight">
              {isSpanish ? "Educación para el " : "Educating the "}
              <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                {isSpanish ? "desarrollo integral" : "Whole Child"}
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-3xl mx-auto leading-relaxed">
              {isSpanish ? "Universal One International Academy se fundó con una convicción sencilla pero radical: cada niña y niño merece una educación de clase mundial que fomente su intelecto, su desarrollo físico, su creatividad y su ciudadanía global." : "Universal One International Academy was founded on a simple but radical belief: every child deserves a world-class education that nurtures their intellect, body, creativity, and global citizenship."}
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:bg-white/10 transition-all"
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-black bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">{stat.number}</div>
                <div className="text-white/50 text-xs uppercase tracking-wider mt-1">{isSpanish ? stat.labelEs : stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeInUp}>
              <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">{isSpanish ? "Nuestra misión" : "Our Mission"}</div>
              <h2 className="text-4xl font-black text-white mb-6 leading-tight">
                {isSpanish ? "Donde la naturaleza se une a la " : "Where Nature Meets "}
                <span className="text-teal-400">{isSpanish ? "tecnología" : "Technology"}</span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed mb-6">
                {isSpanish ? "En Universal One imaginamos un futuro Solarpunk en el que la tecnología avanzada convive en armonía con la naturaleza, y la educación prepara a los jóvenes para construir ese futuro con sabiduría, creatividad y compasión." : "At Universal One, we envision a Solarpunk future — one where advanced technology harmonizes with the natural world, and education prepares young people to build that future with wisdom, creativity, and compassion."}
              </p>
              <p className="text-white/60 leading-relaxed mb-8">
                {isSpanish ? "Nuestro plan de estudios integra las disciplinas STEAM con la educación multilingüe, los deportes competitivos y el cuidado del medioambiente. Los estudiantes no solo aprenden sobre el mundo: aprenden a transformarlo." : "Our curriculum integrates STEAM disciplines with multilingual education, competitive athletics, and environmental stewardship. Students don't just learn about the world — they learn to shape it."}
              </p>
              <a href="/apply">
                <Button className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold">
                  {isSpanish ? "Únete a la academia" : "Join the Academy"} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </a>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { emoji: "🌱", title: "Sustainable Campuses", titleEs: "Campus sostenibles", desc: "Solar-powered, eco-designed learning environments", descEs: "Entornos de aprendizaje con energía solar y diseño ecológico" },
                { emoji: "🤖", title: "AI Integration", titleEs: "Integración de IA", desc: "Technology as a tool for human flourishing", descEs: "La tecnología como herramienta para el desarrollo humano" },
                { emoji: "🎨", title: "Arts & Creativity", titleEs: "Artes y creatividad", desc: "Expression as the foundation of innovation", descEs: "La expresión como base de la innovación" },
                { emoji: "🏆", title: "Global Competition", titleEs: "Competencia global", desc: "International stages for every talent", descEs: "Escenarios internacionales para cada talento" },
              ].map(item => (
                <div key={item.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-3">{item.emoji}</div>
                  <div className="text-white font-bold text-sm mb-1">{isSpanish ? item.titleEs : item.title}</div>
                  <div className="text-white/40 text-xs">{isSpanish ? item.descEs : item.desc}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-12">
            <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">{isSpanish ? "Lo que nos define" : "What We Stand For"}</div>
            <h2 className="text-4xl font-black text-white mb-4">{isSpanish ? "Nuestros valores fundamentales" : "Our Core Values"}</h2>
            <p className="text-white/50 max-w-2xl mx-auto">{isSpanish ? "Seis pilares que definen cada experiencia en Universal One International Academy." : "Six pillars that define every experience at Universal One International Academy."}</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`bg-gradient-to-br ${v.color} border rounded-2xl p-6 hover:scale-[1.02] transition-all`}
              >
                <div className={`w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4`}>
                  <v.icon className={`w-5 h-5 ${v.iconColor}`} />
                </div>
                <h3 className="text-white font-black text-lg mb-2">{isSpanish ? v.titleEs : v.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{isSpanish ? v.descEs : v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Gallery */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden shadow-2xl"
          >
            <img
              src="/manus-storage/uoia_mural_art_7cebb486.jpg"
              alt={isSpanish ? "Estudiantes de UOIA pintando un mural juntos: la comunidad global en acción" : "UOIA students painting a mural together — global community in action"}
              className="w-full h-96 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <p className="text-teal-300 text-sm font-bold uppercase tracking-widest mb-2">{isSpanish ? "Comunidad global" : "Global Community"}</p>
              <h3 className="text-white text-3xl font-black mb-2">{isSpanish ? "Estudiantes creando juntos" : "Students Creating Together"}</h3>
              <p className="text-white/70 text-base max-w-2xl">
                {isSpanish ? "Arte, cultura y colaboración: nuestros estudiantes de 50+ países expresan, a través de la creatividad, su visión compartida de un mundo mejor." : "Art, culture, and collaboration — our students from 50+ countries express their shared vision for a better world through creativity."}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-12">
            <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">{isSpanish ? "Nuestro equipo educativo" : "Our Educators"}</div>
            <h2 className="text-4xl font-black text-white mb-4">{isSpanish ? "Conoce al equipo" : "Meet the Team"}</h2>
            <p className="text-white/50 max-w-2xl mx-auto">{isSpanish ? "Docentes, entrenadores y personal administrativo que hacen posible la experiencia de aprendizaje de UOIA." : "Educators, coaches, and administrators who help bring the UOIA learning experience to life."}</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEAM.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition-all hover:-translate-y-1 hover:bg-white/10"
              >
                <div className="relative aspect-square overflow-hidden bg-slate-800">
                  <img src={member.image} alt={isSpanish ? `Avatar ilustrado de ${member.nameEs ?? member.name}` : `Illustrated avatar for ${member.name}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className={`absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t ${member.accent} opacity-45 mix-blend-overlay`} />
                </div>
                  <div className="p-6">
                    <div className="text-white font-black text-xl">{isSpanish ? member.nameEs ?? member.name : member.name}</div>
                    <div className="mt-1 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-3">{isSpanish ? member.roleEs : member.role}</div>
                    {member.location && <div className="mb-3 inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/60">{isSpanish ? member.locationEs : member.location}</div>}
                    <p className="text-white/55 text-sm leading-relaxed">{isSpanish ? member.descEs : member.desc}</p>
                  </div>
              </motion.div>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-white/40">{isSpanish ? "Agregaremos más perfiles de docentes de UOIA conforme crezca nuestro equipo." : "More UOIA educator profiles will be added as our team grows."}</p>
        </div>
      </section>

      {/* Global Campuses */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-12">
            <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">{isSpanish ? "Dónde estamos" : "Where We Are"}</div>
            <h2 className="text-4xl font-black text-white mb-4">{isSpanish ? "Dos campus globales" : "Two Global Campuses"}</h2>
            <p className="text-white/50 max-w-2xl mx-auto">{isSpanish ? "Desde el corazón tropical de México hasta Denver, Colorado." : "From the tropical heart of Mexico to Denver, Colorado."}</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { flag: "🇲🇽", city: "Mérida", country: "Mexico", countryEs: "México", label: "Flagship Campus", labelEs: "Campus principal", desc: "The heart of UOIA in the Yucatán Peninsula, with day-student and residential learning options.", descEs: "El corazón de UOIA en la península de Yucatán, con opciones de aprendizaje para estudiantes de día y con residencia.", tuition: "MX$15,000–MX$25,000 / month", tuitionEs: "MX$15,000–MX$25,000 / mes", accent: "from-teal-400 to-emerald-300" },
              { flag: "🇺🇸", city: "Denver", country: "USA", countryEs: "Estados Unidos", label: "U.S. Residency Hub", labelEs: "Sede de residencia en Estados Unidos", desc: "A Colorado setting supporting learning, leadership development, and international connections.", descEs: "Un entorno en Colorado que favorece el aprendizaje, el desarrollo del liderazgo y los vínculos internacionales.", tuition: "U.S. residency opportunities", tuitionEs: "Oportunidades de residencia en Estados Unidos", accent: "from-sky-300 to-indigo-400" },
            ].map((campus, i) => (
              <motion.div
                key={campus.city}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative flex min-h-[270px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] p-6 text-left transition-all hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.09]"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${campus.accent}`} />
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-2xl shadow-lg">
                    {campus.flag}
                  </div>
                  <span className="rounded-full border border-white/10 bg-slate-950/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                    {isSpanish ? campus.labelEs : campus.label}
                  </span>
                </div>
                <h3 className="text-2xl font-black text-white">{campus.city}</h3>
                <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-teal-300">{isSpanish ? campus.countryEs : campus.country}</p>
                <p className="text-sm leading-relaxed text-white/60">{isSpanish ? campus.descEs : campus.desc}</p>
                <div className="mt-auto border-t border-white/10 pt-4 text-xs font-bold text-white/85">{isSpanish ? campus.tuitionEs : campus.tuition}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            {...fadeInUp}
            className="bg-gradient-to-br from-teal-600/30 to-emerald-600/20 border border-teal-500/30 rounded-3xl p-12 text-center"
          >
            <div className="text-5xl mb-4">🌱</div>
            <h2 className="text-4xl font-black text-white mb-4">{isSpanish ? "¿Listo para unirte a la familia?" : "Ready to Join the Family?"}</h2>
            <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
              {isSpanish ? "Las inscripciones están abiertas para el próximo ciclo escolar. Cada estudiante aceptado recibe un reconocimiento de beca con nombre propio." : "Enrollment is open for the upcoming academic year. Every accepted student receives a named scholarship recognition award."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/apply">
                <Button size="lg" className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold shadow-lg hover:shadow-teal-500/30 transition-all">
                  {isSpanish ? "Solicitar admisión" : "Apply for Admission"} <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
              <a href="/contact">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent font-bold">
                  {isSpanish ? "Contactar a un asesor" : "Contact an Advisor"}
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
