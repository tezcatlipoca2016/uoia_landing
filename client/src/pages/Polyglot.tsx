import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Users, BookOpen, Globe, Mic, Zap, Video, Star, Check, ExternalLink, GraduationCap, Languages, Award, Heart } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};
const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

// ─── DATA ────────────────────────────────────────────────────────────────────
const languages = [
  {
    flag: "🇺🇸",
    name: "English",
    desc: "LIOTA-led English classes pair active speaking, presentation, and personalized digital practice for everyday and academic communication.",
    levels: "A1 → C2",
    tag: "Most Popular",
    cls: "border-t-4 border-t-red-600",
  },
  {
    flag: "🇲🇽",
    name: "Español",
    desc: "Las clases de español dirigidas por LIOTA combinan práctica comunicativa, tareas del mundo real y aprendizaje adaptado a cada estudiante.",
    levels: "A1 → C2",
    tag: "Native Track",
    cls: "border-t-4 border-t-yellow-500",
  },
  {
    flag: "🇧🇷",
    name: "Português",
    desc: "Portuguese classes are part of UOIA’s LIOTA-led Polyglot pathway, with culture, conversation, and structured language practice.",
    levels: "A1 → B2",
    tag: "Growing Fast",
    cls: "border-t-4 border-t-green-600",
  },
  {
    flag: "🇫🇷",
    name: "Français",
    desc: "French classes are part of the LIOTA-led Polyglot pathway, connecting structured learning with culture and communication.",
    levels: "A1 → C1",
    tag: "Cultural Immersion",
    cls: "border-t-4 border-t-blue-700",
  },
];

const methodSteps = [
  {
    icon: "🤖",
    color: "bg-cyan-100",
    title: "AI Personalization Engine",
    desc: "Our adaptive AI analyzes your learning pace, accent, and weak points to generate a custom daily lesson plan that evolves with you.",
  },
  {
    icon: "💬",
    color: "bg-yellow-100",
    title: "Communicative Teaching Method",
    desc: "We use the CLT (Communicative Language Teaching) approach — you speak from day one. No rote memorization, just real conversation.",
  },
  {
    icon: "🌐",
    color: "bg-purple-100",
    title: "Live Tutors On Demand",
    desc: "Book 1-on-1 sessions with certified native speakers 24/7. Get instant feedback on pronunciation, grammar, and fluency.",
  },
  {
    icon: "🔥",
    color: "bg-orange-100",
    title: "Streak & Gamification System",
    desc: "Daily challenges, XP points, leaderboards, and achievement badges keep you motivated and consistent over the long term.",
  },
  {
    icon: "🌱",
    color: "bg-green-100",
    title: "Cultural Immersion Content",
    desc: "Learn through authentic videos, podcasts, news, and literature from native-speaking communities around the world.",
  },
];

const tracks = [
  {
    badge: "Track 1",
    title: "Young Learners (Ages 5–14)",
    desc: "Designed specifically for children and pre-teens, this track combines play-based learning, animated stories, and gamified challenges to build a strong multilingual foundation during the critical language acquisition window.",
    features: [
      "✅ Age-appropriate animated lessons",
      "✅ Parent progress dashboard",
      "✅ Safe, ad-free environment",
      "✅ Aligned with UOIA STEAM curriculum",
      "✅ Maya language cultural module",
    ],
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    badge: "Track 2",
    title: "Students & Professionals (Ages 15+)",
    desc: "For high school students, university learners, and working professionals who need real-world language skills for academic success, career advancement, or international communication.",
    features: [
      "✅ CEFR-aligned certification prep",
      "✅ Business & academic vocabulary",
      "✅ Live tutor sessions included",
      "✅ AI writing & speaking coach",
      "✅ Flexible self-paced schedule",
    ],
    gradient: "from-violet-500 to-purple-700",
  },
  {
    badge: "Track 3",
    title: "Institutional & School Programs",
    desc: "Comprehensive multilingual programs for schools, academies, and organizations. Includes teacher dashboards, curriculum integration tools, and dedicated account management.",
    features: [
      "✅ Multi-student management portal",
      "✅ Curriculum integration support",
      "✅ Teacher & admin dashboards",
      "✅ Custom branding options",
      "✅ Dedicated account manager",
    ],
    gradient: "from-emerald-500 to-teal-600",
  },
];

const features = [
  { icon: "🤖", title: "AI Conversation Partner", desc: "Practice speaking anytime with our AI tutor that simulates real conversations, corrects pronunciation, and adapts to your level." },
  { icon: "🎤", title: "Pronunciation AI Coach", desc: "Advanced speech recognition analyzes your accent at the phoneme level and provides targeted exercises to perfect your pronunciation." },
  { icon: "📚", title: "LIOTA Book Library", desc: "Access the complete Language Institute of the Americas digital library — textbooks, workbooks, and supplementary readers for all 6 languages." },
  { icon: "🌍", title: "Global Peer Community", desc: "Connect with language learners worldwide through conversation exchange, study groups, and cultural events in our moderated community." },
  { icon: "📊", title: "Progress Analytics", desc: "Detailed dashboards track vocabulary growth, speaking time, grammar accuracy, and CEFR level progression over time." },
  { icon: "🎮", title: "Gamified Learning", desc: "Earn XP, unlock achievements, compete on leaderboards, and maintain streaks to stay motivated every single day." },
  { icon: "📱", title: "Mobile-First Design", desc: "Learn on any device — iOS, Android, or web browser. Offline mode lets you study without an internet connection." },
  { icon: "🏆", title: "Certified Assessments", desc: "Take official CEFR-aligned assessments and receive digital certificates recognized by universities and employers worldwide." },
];

const pricingTiers = [
  {
    icon: "🌱",
    name: "Starter",
    price: "$29 USD",
    period: "/ month",
    desc: "Perfect for individual learners starting their multilingual journey.",
    features: [
      "Access to 2 languages",
      "AI conversation partner",
      "LIOTA digital library access",
      "Progress analytics dashboard",
      "Mobile app included",
    ],
    cta: "Start Free Trial",
    href: "https://languageinstituteoftheamericas.com",
    highlight: false,
  },
  {
    icon: "🚀",
    name: "Polyglot Pro",
    price: "$59 USD",
    period: "/ month",
    desc: "For serious learners who want all 6 languages and live tutor access.",
    features: [
      "All 6 languages unlocked",
      "4 live tutor sessions / month",
      "Full LIOTA book library",
      "CEFR certification prep",
      "Priority AI coaching",
      "Offline mode",
    ],
    cta: "Get Polyglot Pro",
    href: "https://languageinstituteoftheamericas.com",
    highlight: true,
  },
  {
    icon: "🏫",
    name: "Institutional",
    price: "Custom",
    period: "pricing",
    desc: "For schools, academies, and organizations with 10+ learners.",
    features: [
      "Unlimited students",
      "Admin & teacher dashboards",
      "Curriculum integration tools",
      "Dedicated account manager",
      "Custom branding",
      "API access",
    ],
    cta: "Contact Us",
    href: "/contact",
    highlight: false,
  },
];

// ─── LIOTA LOGO SVG (inline, matches LIOTA's globe + people brand mark) ──────
function LiotaLogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <div
      className={`rounded-xl flex items-center justify-center font-black text-white bg-gradient-to-br from-[#e63946] to-[#c1121f] shadow-lg ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      L
    </div>
  );
}

function UoiaLogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <div
      className={`rounded-xl flex items-center justify-center font-black text-white bg-gradient-to-br from-teal-500 to-emerald-600 shadow-lg ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      U
    </div>
  );
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export default function Polyglot() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const heroCopy = isSpanish
    ? {
        partnership: "Alianza oficial:",
        official: "Alianza oficial",
        system: "Sistema de IA Polyglot de LIOTA · Impulsado por Language Institute of the Americas",
        titleLead: "Cuatro idiomas.",
        titleAccent: "Un futuro preparado para el mundo.",
        overview: "El Programa Polyglot de Universal One Academy ofrece inglés, español, portugués y francés mediante una alianza de aprendizaje de idiomas con el",
        overviewEnd: "y su equipo educativo especialista en idiomas.",
        approach: "El enfoque publicado de LIOTA combina práctica digital personalizada, expresión oral y presentaciones activas, apoyo en grupos pequeños y opciones de aprendizaje presencial o en línea. UOIA integra ese aprendizaje de idiomas en una comunidad escolar internacional.",
        enroll: "Inscríbete con LIOTA",
        library: "Biblioteca de libros LIOTA",
        languages: ["🇺🇸 Inglés", "🇲🇽 Español", "🇧🇷 Portugués", "🇫🇷 Francés"],
        partnerReported: "Datos de socios reportados por LIOTA.",
        partnerInfo: "Ver la información pública del programa de LIOTA.",
      }
    : {
        partnership: "Official Partnership:",
        official: "Official Partnership",
        system: "LIOTA Polyglot AI System · Powered by Language Institute of the Americas",
        titleLead: "Four languages.",
        titleAccent: "A world-ready future.",
        overview: "The Polyglot Program at Universal One Academy offers English, Spanish, Portuguese, and French through a language-learning partnership with the",
        overviewEnd: "and its language-specialist educational team.",
        approach: "LIOTA’s published approach combines personalized digital practice, active speaking and presentation, small-group support, and onsite or online learning options. UOIA brings that language learning into an international school community.",
        enroll: "Enroll at LIOTA",
        library: "LIOTA Book Library",
        languages: ["🇺🇸 English", "🇲🇽 Spanish", "🇧🇷 Portuguese", "🇫🇷 French"],
        partnerReported: "Partner data is reported by LIOTA.",
        partnerInfo: "View LIOTA’s published program information.",
      };
  const partnershipCopy = isSpanish
    ? {
        uoiaCommunity: "Comunidad de Mérida / Conkal",
        uoiaDescription: "UOIA aporta el currículo S.T.E.A.M., el entorno de campus y la comunidad internacional de aprendizaje. La ruta Polyglot incorpora aprendizaje diario de idiomas a la experiencia UOIA a través del equipo educativo especialista en idiomas de LIOTA.",
        uoiaTags: ["Currículo S.T.E.A.M.", "Vida de campus", "Marco académico", "Inscripción"],
        partnership: "Alianza",
        liotaDescription: "LIOTA imparte las clases de inglés, español, portugués y francés en esta alianza. LIOTA reporta más de 15 años de experiencia en aprendizaje de idiomas, más de 500 estudiantes y 95 % de satisfacción; estas cifras son datos de LIOTA, no resultados de UOIA.",
        liotaTags: ["Inglés", "Español", "Portugués", "Francés"],
        providedBy: "Equipo especialista en idiomas",
        communication: "Comunicación activa",
        communicationSub: "Expresión oral, presentaciones y práctica",
        delivery: "Modalidad flexible",
        deliverySub: "Opciones de aprendizaje presencial y en línea",
        library: "Biblioteca de recursos LIOTA",
        librarySub: "Materiales de aprendizaje de liota.institute",
        languages: "Cuatro idiomas de UOIA",
        languagesSub: "Inglés, español, portugués y francés",
      }
    : {
        uoiaCommunity: "Conkal, Mérida · universaloneacademy.com",
        uoiaDescription: "UOIA provides the S.T.E.A.M. curriculum, campus environment, and international learning community. The Polyglot pathway adds daily language learning to the UOIA experience through LIOTA’s language-specialist educational team.",
        uoiaTags: ["STEAM Curriculum", "Campus Life", "Academic Framework", "Enrollment"],
        partnership: "Partnership",
        liotaDescription: "LIOTA delivers the English, Spanish, Portuguese, and French language classes in this partnership. LIOTA reports 15+ years of language-learning experience, 500+ learners, and 95% satisfaction; the figures are LIOTA partner data, not UOIA results.",
        liotaTags: ["English", "Spanish", "Portuguese", "French"],
        providedBy: "Language specialist team",
        communication: "Active communication",
        communicationSub: "Speaking, presentation, and practice",
        delivery: "Flexible delivery",
        deliverySub: "Onsite and online learning options",
        library: "LIOTA resource library",
        librarySub: "liota.institute learning materials",
        languages: "Four UOIA languages",
        languagesSub: "English, Spanish, Portuguese, French",
      };
  const methodCopy = isSpanish
    ? {
        magic: "Polyglot Magic de LIOTA",
        magicSub: "La metodología detrás de la fluidez",
        metrics: ["Estudiantes reportados por LIOTA", "Satisfacción reportada por LIOTA", "Años reportados por LIOTA", "Idiomas Polyglot de UOIA"],
        access: "Acceso al aprendizaje LIOTA",
        accessItems: [
          { icon: "🏫", label: "Aprendizaje en el campus de UOIA", sub: "Comunidad de Mérida / Conkal" },
          { icon: "💻", label: "Estudio flexible en línea", sub: "Aprendizaje de idiomas desde cualquier lugar" },
          { icon: "🌐", label: "Información de la alianza", sub: "languageinstituteoftheamericas.com" },
        ],
        visit: "Visitar el sitio web de LIOTA",
        label: "Metodología de LIOTA",
        titleLead: "La ciencia detrás de",
        titleAccent: "la fluidez",
      }
    : {
        magic: "LIOTA Polyglot Magic",
        magicSub: "The Methodology Behind Fluency",
        metrics: ["LIOTA-reported learners", "LIOTA-reported satisfaction", "LIOTA-reported years", "UOIA Polyglot languages"],
        access: "LIOTA learning access",
        accessItems: [
          { icon: "🏫", label: "UOIA campus learning", sub: "Mérida / Conkal community" },
          { icon: "💻", label: "Flexible online study", sub: "Language learning from anywhere" },
          { icon: "🌐", label: "Partner information", sub: "languageinstituteoftheamericas.com" },
        ],
        visit: "Visit LIOTA Website",
        label: "LIOTA's Methodology",
        titleLead: "The Science Behind",
        titleAccent: "Fluency",
      };
  const localizedMethodSteps = isSpanish
    ? [
        { icon: "🤖", color: "bg-cyan-100", title: "Motor de personalización con IA", desc: "La IA adaptativa analiza el ritmo de aprendizaje, el acento y los puntos por fortalecer para crear una práctica diaria que evoluciona con cada estudiante." },
        { icon: "💬", color: "bg-yellow-100", title: "Método de enseñanza comunicativa", desc: "El enfoque de enseñanza comunicativa prioriza el uso del idioma desde el primer día mediante conversación y práctica significativa." },
        { icon: "🌐", color: "bg-purple-100", title: "Tutorías en vivo bajo demanda", desc: "Reserva sesiones individuales con hablantes nativos certificados y recibe retroalimentación sobre pronunciación, gramática y fluidez." },
        { icon: "🔥", color: "bg-orange-100", title: "Sistema de retos y progreso", desc: "Los retos diarios, los puntos de experiencia y los logros ayudan a mantener una práctica constante a largo plazo." },
        { icon: "🌱", color: "bg-green-100", title: "Contenido de inmersión cultural", desc: "Aprende con videos, pódcasts, noticias y literatura auténticos de comunidades que hablan el idioma." },
      ]
    : methodSteps;
  const languagesCopy = isSpanish
    ? {
        label: "Cuatro idiomas · impartidos por LIOTA",
        titleLead: "Cuatro idiomas.",
        titleAccent: "Una comunidad conectada.",
        intro: "Inglés, español, portugués y francés son impartidos por el equipo educativo especialista en idiomas de LIOTA como parte de la ruta Polyglot de UOIA.",
        offerings: [
          { flag: "🇺🇸", name: "Inglés", desc: "Las clases de inglés dirigidas por LIOTA combinan expresión oral activa, presentaciones y práctica digital personalizada para la comunicación cotidiana y académica.", levels: "A1 → C2", tag: "Más solicitado", cls: "border-t-4 border-t-red-600" },
          { flag: "🇲🇽", name: "Español", desc: "Las clases de español dirigidas por LIOTA combinan práctica comunicativa, tareas del mundo real y aprendizaje adaptado a cada estudiante.", levels: "A1 → C2", tag: "Ruta nativa", cls: "border-t-4 border-t-yellow-500" },
          { flag: "🇧🇷", name: "Portugués", desc: "Las clases de portugués forman parte de la ruta Polyglot dirigida por LIOTA, con cultura, conversación y práctica estructurada del idioma.", levels: "A1 → B2", tag: "En crecimiento", cls: "border-t-4 border-t-green-600" },
          { flag: "🇫🇷", name: "Francés", desc: "Las clases de francés forman parte de la ruta Polyglot dirigida por LIOTA, vinculando aprendizaje estructurado, cultura y comunicación.", levels: "A1 → C1", tag: "Inmersión cultural", cls: "border-t-4 border-t-blue-700" },
        ],
      }
    : {
        label: "Four languages · delivered by LIOTA",
        titleLead: "Four languages.",
        titleAccent: "One connected community.",
        intro: "English, Spanish, Portuguese, and French are delivered by LIOTA’s language-specialist educational team as part of the UOIA Polyglot pathway.",
        offerings: languages,
      };

  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      {/* ── PARTNERSHIP ANNOUNCEMENT BANNER ──────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#e63946] via-[#c1121f] to-[#9d0208] text-white py-3 px-4 text-center text-sm font-semibold">
        <span className="opacity-80">{heroCopy.partnership}</span>{" "}
        <a href="https://universaloneacademy.com" className="underline underline-offset-2 hover:opacity-90">Universal One International Academy</a>
        {" "}×{" "}
        <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-90">Language Institute of the Americas (LIOTA)</a>
        {" "}·{" "}
        <a href="https://liota.institute" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-90">liota.institute</a>
      </div>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 lg:pt-28 pb-24 bg-gradient-to-br from-[#0d1b3e] via-[#1a3a6e] to-[#0a2a5e] overflow-hidden">
        {/* grid texture */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(0,180,216,0.5) 1px, transparent 0)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="absolute top-24 right-20 w-96 h-96 bg-cyan-400 rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-12 left-12 w-72 h-72 bg-red-400 rounded-full opacity-10 blur-3xl" />

        <div className="container relative z-10">
          {/* Co-brand badge row */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.5 } }}
            className="flex flex-wrap items-center gap-3 mb-8"
          >
            {/* UOIA badge */}
            <div className="flex items-center gap-2.5 bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5">
              <UoiaLogoMark size={32} />
              <div>
                <div className="text-white font-black text-xs leading-tight">Universal One</div>
                <div className="text-white/60 text-xs">International Academy</div>
              </div>
            </div>
            {/* × */}
            <div className="text-white/40 text-2xl font-light">×</div>
            {/* LIOTA badge */}
            <div className="flex items-center gap-2.5 bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5">
              <LiotaLogoMark size={32} />
              <div>
                <div className="text-white font-black text-xs leading-tight">LIOTA Institute</div>
                <div className="text-white/60 text-xs">Language Institute of the Americas</div>
              </div>
            </div>
            {/* Partnership pill */}
            <div className="flex items-center gap-1.5 bg-[#e63946]/20 border border-[#e63946]/40 text-red-300 px-3 py-1.5 rounded-full text-xs font-bold">
              <Heart className="w-3 h-3" />
              {heroCopy.official}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <motion.div variants={stagger} initial="initial" animate="animate">
              <motion.div
                variants={fadeInUp}
                className="inline-flex items-center gap-2 bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 px-4 py-2 rounded-full text-sm font-semibold mb-6"
              >
                <Globe className="w-4 h-4" />
                {heroCopy.system}
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="text-5xl lg:text-6xl font-black text-white leading-tight mb-5"
              >
                {heroCopy.titleLead}{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-yellow-400 bg-clip-text text-transparent">
                  {heroCopy.titleAccent}
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-lg text-white/75 leading-relaxed mb-4 max-w-lg"
              >
                {heroCopy.overview}{" "}
                <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer" className="text-red-300 font-bold hover:text-red-200 underline underline-offset-2">
                  Language Institute of the Americas (LIOTA)
                </a>{" "}
                {heroCopy.overviewEnd}
              </motion.p>
              <motion.p
                variants={fadeInUp}
                className="text-base text-white/60 leading-relaxed mb-8 max-w-lg"
              >
                {heroCopy.approach}
              </motion.p>

              {/* Language pills */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-2 mb-8">
                {heroCopy.languages.map((l) => (
                  <span
                    key={l}
                    className="bg-white/10 border border-white/20 text-white px-4 py-1.5 rounded-full text-sm font-medium"
                  >
                    {l}
                  </span>
                ))}
              </motion.div>

              {/* CTAs */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 mb-10">
                <Button asChild size="lg" className="bg-gradient-to-r from-[#e63946] to-[#c1121f] hover:from-[#c1121f] hover:to-[#9d0208] text-white font-bold shadow-lg shadow-red-500/30">
                  <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                    {heroCopy.enroll} <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
                <Button asChild size="lg" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold">
                  <a href="https://liota.institute" target="_blank" rel="noopener noreferrer">
                    <BookOpen className="w-5 h-5 mr-2" />
                    {heroCopy.library}
                  </a>
                </Button>
              </motion.div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-8">
                {[
                  { num: "4", label: "Polyglot Languages" },
                  { num: "500+", label: "LIOTA-Reported Learners" },
                  { num: "15+", label: "LIOTA-Reported Years" },
                  { num: "95%", label: "LIOTA-Reported Satisfaction" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-3xl font-black text-cyan-400 leading-none">{s.num}</div>
                    <div className="text-xs text-white/60 uppercase tracking-widest mt-1">{s.label}</div>
                  </div>
                ))}
              </motion.div>
              <motion.p variants={fadeInUp} className="mt-4 max-w-md text-xs leading-relaxed text-white/45">
                {heroCopy.partnerReported} <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white/75">{heroCopy.partnerInfo}</a>
              </motion.p>
            </motion.div>

            {/* Right — Partnership visual card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.7 } }}
              className="hidden lg:flex items-center justify-center"
            >
              <div className="w-full max-w-[480px] rounded-3xl bg-white/5 border border-white/10 shadow-2xl overflow-hidden">
                {/* Top: dual brand header */}
                <div className="bg-white/10 border-b border-white/10 px-8 py-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <UoiaLogoMark size={44} />
                    <div>
                  <div className="text-white font-black text-sm">Universal One</div>
                      <div className="text-white/50 text-xs">International Academy</div>
                    </div>
                  </div>
                  <div className="text-white/30 text-3xl font-thin">×</div>
                  <div className="flex items-center gap-3">
                    <LiotaLogoMark size={44} />
                    <div>
                      <div className="text-white font-black text-sm">LIOTA</div>
                      <div className="text-white/50 text-xs">Language Institute</div>
                    </div>
                  </div>
                </div>
                {/* Body: what LIOTA provides */}
                <div className="px-8 py-6 space-y-4">
                  {[
                    { icon: "👩‍🏫", label: partnershipCopy.providedBy, sub: "LIOTA-led language learning" },
                    { icon: "💬", label: partnershipCopy.communication, sub: partnershipCopy.communicationSub },
                    { icon: "💻", label: partnershipCopy.delivery, sub: partnershipCopy.deliverySub },
                    { icon: "📚", label: partnershipCopy.library, sub: partnershipCopy.librarySub },
                    { icon: "🌎", label: partnershipCopy.languages, sub: partnershipCopy.languagesSub },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-xl flex-shrink-0">{item.icon}</div>
                      <div>
                        <div className="text-white text-sm font-bold">{item.label}</div>
                        <div className="text-white/50 text-xs">{item.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Footer links */}
                <div className="border-t border-white/10 px-8 py-4 flex gap-4">
                  <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-red-300 text-xs font-bold hover:text-red-200 transition-colors">
                    <ExternalLink className="w-3 h-3" /> languageinstituteoftheamericas.com
                  </a>
                  <a href="https://liota.institute" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-cyan-300 text-xs font-bold hover:text-cyan-200 transition-colors">
                    <ExternalLink className="w-3 h-3" /> liota.institute
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PARTNERSHIP EXPLAINER BAND ────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-r from-[#e63946]/8 via-white to-teal-50 border-y border-gray-100">
        <div className="container">
          <motion.div
            className="flex flex-col lg:flex-row items-center gap-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {/* UOIA side */}
            <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left gap-4">
              <div className="flex items-center gap-3">
                <UoiaLogoMark size={48} />
                <div>
                  <div className="font-black text-slate-900 text-lg">Universal One International Academy</div>
                  <div className="text-slate-500 text-sm">{partnershipCopy.uoiaCommunity}</div>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed max-w-sm">
                {partnershipCopy.uoiaDescription}
              </p>
              <div className="flex flex-wrap gap-2">
                {partnershipCopy.uoiaTags.map(tag => (
                  <span key={tag} className="bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold px-3 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            </div>

            {/* Center arrow */}
            <div className="flex flex-col items-center gap-2 text-slate-300">
              <div className="w-px h-12 bg-gradient-to-b from-teal-300 to-red-300 hidden lg:block" />
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-[#e63946] flex items-center justify-center shadow-lg">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div className="w-px h-12 bg-gradient-to-b from-red-300 to-teal-300 hidden lg:block" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{partnershipCopy.partnership}</span>
            </div>

            {/* LIOTA side */}
            <div className="flex-1 flex flex-col items-center lg:items-end text-center lg:text-right gap-4">
              <div className="flex items-center gap-3 flex-row-reverse lg:flex-row">
                <LiotaLogoMark size={48} />
                <div className="text-right">
                  <div className="font-black text-slate-900 text-lg">Language Institute of the Americas</div>
                  <div className="text-slate-500 text-sm">LIOTA · languageinstituteoftheamericas.com · liota.institute</div>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed max-w-sm">
                {partnershipCopy.liotaDescription}
              </p>
              <div className="flex flex-wrap gap-2 justify-center lg:justify-end">
                {partnershipCopy.liotaTags.map(tag => (
                  <span key={tag} className="bg-red-50 text-red-700 border border-red-200 text-xs font-semibold px-3 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── METHODOLOGY ──────────────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* LIOTA visual card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-3xl overflow-hidden shadow-xl"
            >
              <div className="bg-gradient-to-br from-[#e63946] to-[#9d0208] p-8 text-white">
                <div className="flex items-center gap-3 mb-6">
                  <LiotaLogoMark size={40} />
                  <div>
                    <div className="font-black text-lg">{methodCopy.magic}</div>
                    <div className="text-red-200 text-sm">{methodCopy.magicSub}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { n: "500+", l: methodCopy.metrics[0] },
                    { n: "95%", l: methodCopy.metrics[1] },
                    { n: "15+", l: methodCopy.metrics[2] },
                    { n: "4", l: methodCopy.metrics[3] },
                  ].map(s => (
                    <div key={s.l} className="bg-white/10 rounded-2xl p-4 text-center">
                      <div className="text-2xl font-black">{s.n}</div>
                      <div className="text-red-200 text-xs mt-1">{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 flex flex-col gap-3">
                <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{methodCopy.access}</div>
                {methodCopy.accessItems.map(loc => (
                  <div key={loc.label} className="flex items-center gap-3">
                    <span className="text-lg">{loc.icon}</span>
                    <div>
                      <div className="text-slate-800 text-sm font-bold">{loc.label}</div>
                      <div className="text-slate-400 text-xs">{loc.sub}</div>
                    </div>
                  </div>
                ))}
                <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-1.5 text-[#e63946] text-sm font-bold hover:underline">
                  {methodCopy.visit} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>

            {/* Steps */}
            <motion.div
              variants={stagger}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
            >
              <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 text-cyan-600 uppercase text-sm font-bold tracking-widest mb-4">
                <Zap className="w-4 h-4" />
                {methodCopy.label}
              </motion.div>
              <motion.h2 variants={fadeInUp} className="text-4xl lg:text-5xl font-black text-slate-900 mb-10 leading-tight">
                {methodCopy.titleLead}{" "}
                <span className="bg-gradient-to-r from-[#e63946] to-cyan-600 bg-clip-text text-transparent">
                  {methodCopy.titleAccent}
                </span>
              </motion.h2>

              <div className="flex flex-col gap-7">
                {localizedMethodSteps.map((step, i) => (
                  <motion.div key={i} variants={fadeInUp} className="flex gap-5 items-start">
                    <div className={`w-12 h-12 rounded-2xl ${step.color} flex items-center justify-center text-2xl flex-shrink-0 shadow-sm`}>
                      {step.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-1">{step.title}</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── LANGUAGES ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-cyan-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Globe className="w-4 h-4" />
              {languagesCopy.label}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              {languagesCopy.titleLead}{" "}
              <span className="bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
                {languagesCopy.titleAccent}
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              {languagesCopy.intro}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {languagesCopy.offerings.map((lang, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -6, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                className={`bg-white border-2 border-gray-100 rounded-3xl p-8 text-center cursor-pointer transition-all ${lang.cls}`}
              >
                <span className="text-5xl block mb-4">{lang.flag}</span>
                <h3 className="text-xl font-black text-slate-900 mb-3">{lang.name}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">{lang.desc}</p>
                <span className="inline-block bg-slate-100 text-slate-700 text-xs font-bold px-4 py-1.5 rounded-full mb-3">
                  {lang.levels}
                </span>
                <br />
                <span className="inline-block bg-gradient-to-r from-[#e63946] to-[#c1121f] text-white text-xs font-bold px-3 py-1 rounded-full tracking-wide">
                  {lang.tag}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── AUDIENCE TRACKS ──────────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-violet-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Users className="w-4 h-4" />
              Learner Tracks
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              A Path for{" "}
              <span className="bg-gradient-to-r from-violet-600 to-purple-700 bg-clip-text text-transparent">
                Every Learner
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              Whether you're a child, a professional, or an institution — LIOTA has a dedicated track built for your specific goals.
            </p>
          </motion.div>

          <div className="flex flex-col gap-10">
            {tracks.map((track, i) => (
              <motion.div
                key={i}
                className="bg-white rounded-3xl shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-2"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ boxShadow: "0 24px 48px rgba(0,0,0,0.12)" }}
              >
                {/* Gradient visual */}
                <div
                  className={`bg-gradient-to-br ${track.gradient} min-h-[260px] flex flex-col items-center justify-center gap-4 ${i % 2 === 1 ? "lg:order-2" : ""}`}
                >
                  <GraduationCap className="w-20 h-20 text-white opacity-30" />
                  <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2">
                    <LiotaLogoMark size={24} />
                    <span className="text-white text-xs font-bold">Delivered by LIOTA</span>
                  </div>
                </div>
                {/* Content */}
                <div className={`p-10 flex flex-col justify-center ${i % 2 === 1 ? "lg:order-1" : ""}`}>
                  <span className="inline-block bg-slate-100 text-slate-700 text-xs font-bold px-4 py-1.5 rounded-full mb-4 w-fit">
                    {track.badge}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mb-4">{track.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6">{track.desc}</p>
                  <ul className="flex flex-col gap-2">
                    {track.features.map((f, j) => (
                      <li key={j} className="text-sm text-slate-700 font-medium">{f}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LIOTA INSTITUTE BOOK LIBRARY SPOTLIGHT ───────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-[#0d1b3e] to-[#1a3a6e]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-3 mb-6">
                <LiotaLogoMark size={48} />
                <div>
                  <div className="text-white font-black text-xl">LIOTA Institute</div>
                  <div className="text-white/50 text-sm">UOIA language-learning partner</div>
                </div>
              </div>
              <h2 className="text-4xl font-black text-white mb-5 leading-tight">
                The Academic Side:{" "}
                <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Books & Resources
                </span>
              </h2>
              <p className="text-white/70 text-base leading-relaxed mb-6">
                <a href="https://liota.institute" target="_blank" rel="noopener noreferrer" className="text-yellow-300 font-bold hover:text-yellow-200 underline underline-offset-2">liota.institute</a>{" "}
                is the academic hub for LIOTA's complete library of professional workbooks, fluency drills, grammar guides, and supplementary readers — crafted for learners across the Americas.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { icon: "📖", label: "ESL Workbooks", sub: "Starter → C2" },
                  { icon: "✍️", label: "Grammar Guides", sub: "300+ page deep dives" },
                  { icon: "🌎", label: "Spanish / Portuguese", sub: "Polyglot language classes" },
                  { icon: "🗣️", label: "French practice", sub: "Communication and culture" },
                ].map(item => (
                  <div key={item.label} className="bg-white/10 rounded-2xl p-4 flex items-start gap-3">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <div className="text-white text-sm font-bold">{item.label}</div>
                      <div className="text-white/50 text-xs">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold">
                  <a href="https://liota.institute" target="_blank" rel="noopener noreferrer">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Browse LIOTA Library
                  </a>
                </Button>
                <Button asChild size="lg" className="bg-white/10 border border-white/20 text-white hover:bg-white/20 font-semibold">
                  <a href="https://liota.institute" target="_blank" rel="noopener noreferrer">
                    Get Free Starter Book
                  </a>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { title: "LIOTA Grammar Book Pt. 2", level: "B2 · English", price: "$14.99", color: "from-red-500 to-red-700" },
                { title: "LIOTA Grammar Book Pt. 1", level: "B1 · English", price: "$14.99", color: "from-orange-500 to-red-600" },
                { title: "ESL Starter Book", level: "Starter · Free", price: "FREE", color: "from-teal-500 to-emerald-600" },
                { title: "ABC Book for Kinder", level: "Starter · English", price: "$4.99", color: "from-blue-500 to-indigo-600" },
              ].map((book, i) => (
                <motion.a
                  key={i}
                  href="https://liota.institute"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -4, scale: 1.02 }}
                  className={`bg-gradient-to-br ${book.color} rounded-2xl p-5 text-white shadow-lg cursor-pointer transition-all`}
                >
                  <div className="text-3xl mb-3">📚</div>
                  <div className="font-black text-sm leading-tight mb-1">{book.title}</div>
                  <div className="text-white/70 text-xs mb-3">{book.level}</div>
                  <div className="bg-white/20 rounded-lg px-3 py-1 text-xs font-bold w-fit">{book.price}</div>
                </motion.a>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-cyan-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Star className="w-4 h-4" />
              Platform Features
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
                Become Fluent
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              All features are delivered through the LIOTA platform — included with every UOIA enrollment.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {features.map((feat, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -6, borderColor: "#e63946" }}
                className="bg-white border-2 border-gray-100 rounded-2xl p-7 transition-all cursor-default"
              >
                <span className="text-4xl block mb-4">{feat.icon}</span>
                <h3 className="text-base font-bold text-slate-900 mb-3 leading-snug">{feat.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── COMMUNITY ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-[#0d1b3e] to-[#1a3a6e]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <Users className="w-4 h-4" />
                Global Community
              </div>
              <h2 className="text-4xl lg:text-5xl font-black text-white mb-6 leading-tight">
                You're Never Learning{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-yellow-400 bg-clip-text text-transparent">
                  Alone
                </span>
              </h2>
              <p className="text-white/75 text-lg leading-relaxed mb-5">
                Join the LIOTA global community of language learners, native speakers, and cultural ambassadors. Practice with real people, share your progress, and celebrate milestones together.
              </p>
              <p className="text-white/75 text-lg leading-relaxed mb-8">
                From weekly conversation clubs to language exchange partnerships and cultural events — LIOTA makes language learning a social, joyful experience.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-gradient-to-r from-[#e63946] to-[#c1121f] hover:from-[#c1121f] hover:to-[#9d0208] text-white font-bold">
                  <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                    Join LIOTA Community <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
                <Button asChild size="lg" className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 font-semibold">
                  <a href="/about">About UOIA + LIOTA</a>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="rounded-3xl bg-white/5 border border-white/10 p-8 shadow-2xl"
            >
              <div className="text-white/50 text-xs font-bold uppercase tracking-widest mb-4">LIOTA Partner Information</div>
              <p className="text-white/75 text-sm leading-relaxed mb-6 text-center">
                Explore LIOTA’s language-learning information, resources, and current program details directly on the partner’s official website.
              </p>
              <div className="text-center">
                <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-red-300 text-sm font-bold hover:text-red-200 underline underline-offset-2">
                  Visit Language Institute of the Americas <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── ECOSYSTEM / PRICING ──────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-emerald-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Mic className="w-4 h-4" />
              Pricing · via LIOTA
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              Choose Your{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Learning Plan
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              Flexible plans for individual learners, families, and institutions — managed through the LIOTA platform. UOIA students receive special access as part of enrollment.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {pricingTiers.map((tier, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -8 }}
                className={`bg-white rounded-3xl shadow-lg p-8 flex flex-col text-center transition-all ${
                  tier.highlight
                    ? "ring-4 ring-[#e63946] shadow-red-200/50 shadow-2xl"
                    : ""
                }`}
              >
                {tier.highlight && (
                  <div className="bg-gradient-to-r from-[#e63946] to-[#c1121f] text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 mx-auto">
                    Most Popular
                  </div>
                )}
                <span className="text-5xl mb-4 block">{tier.icon}</span>
                <h3 className="text-xl font-black text-slate-900 mb-2">{tier.name}</h3>
                <div className="text-4xl font-black text-[#e63946] mb-1">{tier.price}</div>
                <div className="text-sm text-slate-400 mb-4">{tier.period}</div>
                <p className="text-sm text-slate-500 leading-relaxed mb-6 flex-grow">{tier.desc}</p>
                <ul className="flex flex-col gap-2 mb-8 text-left">
                  {tier.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild size="lg" className={`w-full font-bold ${tier.highlight ? "bg-gradient-to-r from-[#e63946] to-[#c1121f] hover:from-[#c1121f] hover:to-[#9d0208] text-white" : "bg-slate-900 hover:bg-slate-800 text-white"}`}>
                  <a href={tier.href} target={tier.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                    {tier.cta}
                  </a>
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="bg-gradient-to-br from-[#0d1b3e] via-[#1a3a6e] to-[#0a2a5e] rounded-3xl p-12 lg:p-16 text-center shadow-2xl overflow-hidden relative"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {/* Co-brand logos at top */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="flex items-center gap-2.5 bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5">
                <UoiaLogoMark size={32} />
                <div className="text-left">
                  <div className="text-white font-black text-xs">Universal One</div>
                  <div className="text-white/50 text-xs">Academy</div>
                </div>
              </div>
              <div className="text-white/30 text-2xl">×</div>
              <div className="flex items-center gap-2.5 bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5">
                <LiotaLogoMark size={32} />
                <div className="text-left">
                  <div className="text-white font-black text-xs">LIOTA</div>
                  <div className="text-white/50 text-xs">Language Institute</div>
                </div>
              </div>
            </div>

            <h2 className="text-4xl lg:text-5xl font-black text-white mb-5 leading-tight">
              Your Multilingual Future{" "}
              <span className="bg-gradient-to-r from-cyan-400 to-yellow-400 bg-clip-text text-transparent">
                Starts Today
              </span>
            </h2>
            <p className="text-white/75 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              Join thousands of learners who are already mastering new languages through the UOIA × LIOTA Polyglot Partnership. Enroll at Universal One Academy and get full access to the LIOTA language platform.
            </p>

            {/* Language flags */}
            <div className="flex justify-center gap-5 flex-wrap mb-10 text-xl font-bold text-cyan-400">
              {["🇺🇸 English", "🇲🇽 Español", "🇧🇷 Português", "🏛️ Maya", "🇨🇳 中文", "🇫🇷 Français"].map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-5 mb-6">
              <Button asChild size="lg" className="bg-gradient-to-r from-[#e63946] to-[#c1121f] hover:from-[#c1121f] hover:to-[#9d0208] text-white font-bold text-base shadow-lg shadow-red-500/30 px-8">
                <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                  Enroll at LIOTA <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
              <Button asChild size="lg" className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-bold text-base px-8">
                <a href="/apply">
                  Apply to UOIA
                </a>
              </Button>
              <Button asChild size="lg" className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 font-bold text-base px-8">
                <a href="https://liota.institute" target="_blank" rel="noopener noreferrer">
                  <BookOpen className="w-5 h-5 mr-2" />
                  LIOTA Book Library
                </a>
              </Button>
            </div>
            <p className="text-white/40 text-sm">
              Questions? Email{" "}
              <a href="mailto:info@liota.institute" className="text-white/60 hover:text-white underline">info@liota.institute</a>
              {" "}· Conkal, Mérida, Yucatán · Dallas, Texas
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
