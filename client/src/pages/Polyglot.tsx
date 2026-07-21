import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Users, BookOpen, Globe, Mic, Zap, Video, Star, Check } from "lucide-react";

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
    desc: "Master the world's most widely spoken business and academic language with AI-powered pronunciation coaching and real-time conversation practice.",
    levels: "A1 → C2",
    tag: "Most Popular",
    cls: "border-t-4 border-t-red-600",
  },
  {
    flag: "🇲🇽",
    name: "Español",
    desc: "Domina el español con metodología comunicativa, tutores nativos y práctica diaria adaptada a tu nivel y objetivos personales.",
    levels: "A1 → C2",
    tag: "Native Track",
    cls: "border-t-4 border-t-yellow-500",
  },
  {
    flag: "🇧🇷",
    name: "Português",
    desc: "Learn Brazilian Portuguese through immersive cultural content, music, and conversation with native speakers from Brazil.",
    levels: "A1 → B2",
    tag: "Growing Fast",
    cls: "border-t-4 border-t-green-600",
  },
  {
    flag: "🏛️",
    name: "Maya",
    desc: "Preserve and celebrate the living Maya language through culturally rich lessons developed with indigenous community experts.",
    levels: "Beginner → Advanced",
    tag: "Cultural Heritage",
    cls: "border-t-4 border-t-amber-700",
  },
  {
    flag: "🇨🇳",
    name: "中文",
    desc: "Learn Mandarin Chinese with tonal pronunciation AI, character writing practice, and business communication modules.",
    levels: "A1 → B2",
    tag: "Business Track",
    cls: "border-t-4 border-t-red-500",
  },
  {
    flag: "🇫🇷",
    name: "Français",
    desc: "Discover French language and culture through literature, cinema, and live conversation sessions with certified tutors.",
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

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export default function Polyglot() {
  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative pt-24 lg:pt-32 pb-24 bg-gradient-to-br from-[#0d1b3e] via-[#1a3a6e] to-[#0a2a5e] overflow-hidden">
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
        <div className="absolute bottom-12 left-12 w-72 h-72 bg-yellow-400 rounded-full opacity-10 blur-3xl" />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <motion.div variants={stagger} initial="initial" animate="animate">
              <motion.div
                variants={fadeInUp}
                className="inline-flex items-center gap-2 bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 px-4 py-2 rounded-full text-sm font-semibold mb-6"
              >
                <Globe className="w-4 h-4" />
                LIOTA Polyglot AI System
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="text-5xl lg:text-6xl font-black text-white leading-tight mb-5"
              >
                Master 6 Languages.{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-yellow-400 bg-clip-text text-transparent">
                  AI Empowers You.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-lg text-white/75 leading-relaxed mb-8 max-w-lg"
              >
                The world's most advanced blended language learning system — combining AI personalization, real-time tutors, communicative teaching, and a global peer community. Designed for students, professionals, and young learners.
              </motion.p>

              {/* Language pills */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-2 mb-8">
                {["🇺🇸 English", "🇲🇽 Español", "🇧🇷 Português", "🏛️ Maya", "🇨🇳 中文", "🇫🇷 Français"].map((l) => (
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
                <Button asChild size="lg" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold shadow-lg shadow-cyan-500/30">
                  <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                    Start Your Journey — $29 USD <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
                <Button asChild size="lg" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold">
                  <a href="https://languageinstituteoftheamericas.com/books" target="_blank" rel="noopener noreferrer">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Explore Books
                  </a>
                </Button>
              </motion.div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-8">
                {[
                  { num: "6", label: "Languages" },
                  { num: "3", label: "Learner Tracks" },
                  { num: "24/7", label: "AI Tutors" },
                  { num: "∞", label: "Community" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-3xl font-black text-cyan-400 leading-none">{s.num}</div>
                    <div className="text-xs text-white/60 uppercase tracking-widest mt-1">{s.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right — visual placeholder (replace with real image via CDN) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.7 } }}
              className="hidden lg:flex items-center justify-center"
            >
              <div className="w-full max-w-[520px] aspect-[4/3] rounded-3xl bg-gradient-to-br from-cyan-600/30 to-indigo-700/40 border border-white/10 flex flex-col items-center justify-center gap-4 shadow-2xl">
                <Globe className="w-20 h-20 text-cyan-300 opacity-60" />
                <p className="text-white/40 text-sm font-semibold uppercase tracking-widest">Polyglot AI Platform</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── METHODOLOGY ──────────────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Image placeholder */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-3xl bg-gradient-to-br from-cyan-100 to-blue-200 aspect-[4/3] flex items-center justify-center shadow-xl"
            >
              <Bot className="w-24 h-24 text-cyan-600 opacity-50" />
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
                Our Methodology
              </motion.div>
              <motion.h2 variants={fadeInUp} className="text-4xl lg:text-5xl font-black text-slate-900 mb-10 leading-tight">
                The Science Behind{" "}
                <span className="bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
                  Fluency
                </span>
              </motion.h2>

              <div className="flex flex-col gap-7">
                {methodSteps.map((step, i) => (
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
              6 Languages
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              One Platform.{" "}
              <span className="bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
                Six Worlds.
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              From the ancient Maya language to Mandarin Chinese — every language is taught with the same rigorous, communicative methodology.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {languages.map((lang, i) => (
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
                <span className="inline-block bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full tracking-wide">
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
              Whether you're a child, a professional, or an institution — we have a dedicated track built for your specific goals.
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
                  className={`bg-gradient-to-br ${track.gradient} min-h-[260px] flex items-center justify-center ${i % 2 === 1 ? "lg:order-2" : ""}`}
                >
                  <Users className="w-24 h-24 text-white opacity-30" />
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
                whileHover={{ y: -6, borderColor: "#00b4d8" }}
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
                Join a global community of language learners, native speakers, and cultural ambassadors. Practice with real people, share your progress, and celebrate milestones together.
              </p>
              <p className="text-white/75 text-lg leading-relaxed mb-8">
                From weekly conversation clubs to language exchange partnerships and cultural events — our community makes language learning a social, joyful experience.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold">
                  <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                    Join the Community <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
                <Button asChild size="lg" className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 font-semibold">
                  <a href="/about">Learn About LIOTA</a>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="rounded-3xl bg-white/5 border border-white/10 aspect-[4/3] flex items-center justify-center shadow-2xl"
            >
              <Video className="w-24 h-24 text-cyan-300 opacity-40" />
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
              Pricing
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              Choose Your{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Learning Plan
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              Flexible plans for individual learners, families, and institutions. All plans include AI-powered tools and access to the LIOTA book library.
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
                    ? "ring-4 ring-cyan-400 shadow-cyan-200/50 shadow-2xl"
                    : ""
                }`}
              >
                {tier.highlight && (
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 mx-auto">
                    Most Popular
                  </div>
                )}
                <span className="text-5xl mb-4 block">{tier.icon}</span>
                <h3 className="text-xl font-black text-slate-900 mb-2">{tier.name}</h3>
                <div className="text-4xl font-black text-cyan-600 mb-1">{tier.price}</div>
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
                <Button asChild size="lg" className={`w-full font-bold ${tier.highlight ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"}`}>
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
            className="bg-gradient-to-br from-[#0d1b3e] via-[#1a3a6e] to-[#0a2a5e] rounded-3xl p-16 text-center shadow-2xl"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-5 leading-tight">
              Your Multilingual Future{" "}
              <span className="bg-gradient-to-r from-cyan-400 to-yellow-400 bg-clip-text text-transparent">
                Starts Today
              </span>
            </h2>
            <p className="text-white/75 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              Join thousands of learners who are already mastering new languages with the LIOTA Polyglot AI System. Start your free trial today — no credit card required.
            </p>

            {/* Language flags */}
            <div className="flex justify-center gap-5 flex-wrap mb-10 text-xl font-bold text-cyan-400">
              {["🇺🇸 English", "🇲🇽 Español", "🇧🇷 Português", "🏛️ Maya", "🇨🇳 中文", "🇫🇷 Français"].map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-5 mb-6">
              <Button asChild size="lg" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold text-base shadow-lg shadow-cyan-500/30 px-8">
                <a href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                  Start Free Trial — $29/month <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
              <Button asChild size="lg" className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 font-bold text-base px-8">
                <a href="https://languageinstituteoftheamericas.com/books" target="_blank" rel="noopener noreferrer">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Explore LIOTA Books
                </a>
              </Button>
            </div>
            <p className="text-white/40 text-sm">No credit card required · Cancel anytime · 7-day free trial</p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
