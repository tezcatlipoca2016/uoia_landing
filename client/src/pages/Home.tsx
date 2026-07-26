import { useAuth } from "@/_core/hooks/useAuth";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import {
  ArrowRight, Globe, Zap, Leaf, Users, Tent, Sun, Snowflake, Dumbbell,
  ExternalLink, Calculator, BookOpen, PenTool, Keyboard, Languages,
  Cpu, Music, ChevronRight, Star, Award,
} from "lucide-react";
import { motion } from "framer-motion";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

// ─── Day in the Life schedule blocks ─────────────────────────────────────────
const daySchedule = [
  {
    time: "8:00 – 8:20",
    type: "focus" as const,
    subject: "Mathematics",
    icon: Calculator,
    color: "from-blue-500 to-indigo-600",
    desc: "Adaptive AI math — arithmetic, algebra, geometry, problem-solving",
  },
  {
    time: "8:25 – 8:45",
    type: "focus" as const,
    subject: "Reading & Comprehension",
    icon: BookOpen,
    color: "from-purple-500 to-pink-600",
    desc: "AI-guided reading at your Lexile level with comprehension checks",
  },
  {
    time: "8:50 – 9:10",
    type: "focus" as const,
    subject: "Typing & Keyboarding",
    icon: Keyboard,
    color: "from-orange-500 to-red-600",
    desc: "Touch-typing mastery — from 20 WPM to 60+ WPM with accuracy drills",
  },
  {
    time: "9:15 – 9:35",
    type: "focus" as const,
    subject: "Writing & Expression",
    icon: PenTool,
    color: "from-teal-500 to-emerald-600",
    desc: "Creative writing, essays, journaling — AI feedback on structure & style",
  },
  {
    time: "9:40 – 10:00",
    type: "focus" as const,
    subject: "Languages (Polyglot)",
    icon: Languages,
    color: "from-yellow-500 to-orange-600",
    desc: "Spanish, English, or a 3rd language — powered by LIOTA Institute curriculum",
  },
];

// ─── Program cards ────────────────────────────────────────────────────────────
const programs = [
  {
    icon: Cpu,
    emoji: "🤖",
    title: "AI Academy",
    tag: "Flagship Program",
    tagColor: "bg-blue-500/20 text-blue-300",
    color: "from-blue-600 to-indigo-700",
    border: "border-blue-500/30",
    desc: "Pomodoro-based AI-powered learning for ages 5–18. Adaptive curriculum, real-world projects, and a 5-hour structured school day.",
    skills: ["Adaptive AI Curriculum", "Pomodoro Method", "STEAM Projects", "Coding & Robotics"],
    href: "/ai-academy",
  },
  {
    icon: Languages,
    emoji: "🌍",
    title: "Polyglot Institute",
    tag: "LIOTA Partner",
    tagColor: "bg-yellow-500/20 text-yellow-300",
    color: "from-yellow-500 to-orange-600",
    border: "border-yellow-500/30",
    desc: "Master Spanish, English, French, or Mandarin using the Polyglot Magic curriculum. Become truly multilingual in 12 months.",
    skills: ["Spanish", "English", "French", "Magic Languages Key"],
    href: "/polyglot",
  },
  {
    icon: Globe,
    emoji: "✈️",
    title: "Gap Year Program",
    tag: "Ages 16–22",
    tagColor: "bg-emerald-500/20 text-emerald-300",
    color: "from-emerald-500 to-teal-600",
    border: "border-emerald-500/30",
    desc: "A structured international gap year combining academics, travel, entrepreneurship, and community service across 3 continents.",
    skills: ["International Travel", "Entrepreneurship", "Community Service", "Leadership"],
    href: "/gap-year",
  },
  {
    icon: Dumbbell,
    emoji: "🏆",
    title: "Athletics & Leadership",
    tag: "Elite Sports",
    tagColor: "bg-red-500/20 text-red-300",
    color: "from-red-500 to-rose-600",
    border: "border-red-500/30",
    desc: "Football, basketball, track & field, and martial arts combined with leadership development and academic excellence.",
    skills: ["Football", "Basketball", "Track & Field", "Leadership"],
    href: "/athletics",
  },
  {
    icon: Music,
    emoji: "🎸",
    title: "Arts & Music",
    tag: "Creative Studio",
    tagColor: "bg-pink-500/20 text-pink-300",
    color: "from-pink-500 to-purple-600",
    border: "border-pink-500/30",
    desc: "Learn guitar, keyboard, drums, or vocals. Students form real bands, write original songs, and perform at school events.",
    skills: ["Guitar", "Keyboard", "Drums", "Songwriting"],
    href: "/ai-academy",
  },
  {
    icon: Tent,
    emoji: "⛺",
    title: "Liota Camps",
    tag: "Partner Program",
    tagColor: "bg-amber-500/20 text-amber-300",
    color: "from-amber-500 to-orange-500",
    border: "border-amber-500/30",
    desc: "Summer & winter camps in Mérida, Yucatán. Art, STEM, sports, gaming & languages for ages 4–18. 10 years of unforgettable experiences.",
    skills: ["Summer Camp", "Winter Camp", "FTI Football Bowl", "Ages 4–18"],
    href: "https://liotacamps.com",
    external: true,
  },
];

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="w-full overflow-hidden bg-[#0a0f1a]">
      <NavBar />

      {/* ═══════════════════════════════════════════════════════════════════════
          HERO — dark gradient, asymmetric layout
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center pt-24 pb-20 overflow-hidden">
        {/* Background mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f1a] via-[#0d1a2e] to-[#0a1628]" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-teal-600/20 to-transparent rounded-full blur-3xl -mr-64 -mt-64" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-purple-600/15 to-transparent rounded-full blur-3xl -ml-48 -mb-48" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-teal-900/10 to-transparent rounded-full blur-3xl" />

        {/* Floating grid dots */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        <div className="container relative z-10">
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {/* Left — copy */}
            <motion.div variants={fadeInUp}>
              {/* Badge row */}
              <div className="flex flex-wrap gap-2 mb-8">
                {[
                  { icon: "🤖", label: "AI-Powered Learning" },
                  { icon: "🌍", label: "50+ Countries" },
                  { icon: "🏆", label: "10 Years Strong" },
                ].map((b) => (
                  <motion.span
                    key={b.label}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-white/80 border border-white/10 backdrop-blur-sm"
                    whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                  >
                    <span>{b.icon}</span> {b.label}
                  </motion.span>
                ))}
              </div>

              <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-[1.05] tracking-tight text-white">
                {t("home.hero.title1")}{" "}
                <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent block">
                  {t("home.hero.title2")}
                </span>
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {t("home.hero.title3")}
                </span>
              </h1>

              <p className="text-lg lg:text-xl text-white/70 mb-10 max-w-lg leading-relaxed">
                {t("home.hero.subtitle")}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 font-bold text-base px-8"
                  >
                    <a href="/apply">
                      {t("home.hero.cta1")} <ArrowRight className="w-5 h-5 ml-2" />
                    </a>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10 font-semibold text-base px-8 bg-white/5"
                  >
                    <a href="/apply">
                      {t("home.hero.cta2")}
                    </a>
                  </Button>
                </motion.div>
              </div>

              {/* Stat row */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-8 pt-8 border-t border-white/10">
                {[
                  { number: "150k+", label: t("home.stats.scholarships") },
                  { number: "50+", label: t("home.stats.countries") },
                  { number: "100%", label: t("home.stats.steam") },
                  { number: "4", label: t("home.stats.campuses") },
                ].map((stat, idx) => (
                  <motion.div key={idx} whileHover={{ scale: 1.1 }}>
                    <div className="text-3xl lg:text-4xl font-black bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                      {stat.number}
                    </div>
                    <div className="text-xs text-white/50 uppercase tracking-widest font-bold mt-0.5">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right — hero image with floating card */}
            <motion.div
              variants={fadeInUp}
              className="relative"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <img
                  src="/manus-storage/uoia_beach_group_1d5b2854.webp"
                  alt="UOIA Global Citizens — students and families at the Yucatán coast"
                  className="w-full h-auto"
                />
                {/* Gradient overlay at bottom */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0a0f1a]/80 to-transparent" />
              </div>

              {/* Floating badge */}
              <motion.div
                className="absolute -bottom-6 -left-6 bg-[#111827] rounded-2xl p-4 shadow-2xl ring-1 ring-white/10 max-w-xs"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-xl shadow-lg">
                    🌍
                  </div>
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-widest font-bold">
                      {t("home.hero.badge")}
                    </div>
                    <div className="text-sm font-bold text-white">{t("home.hero.badgeSub")}</div>
                  </div>
                </div>
              </motion.div>

              {/* Second floating badge — AI */}
              <motion.div
                className="absolute -top-4 -right-4 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl p-3 shadow-2xl"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                <div className="text-white text-center">
                  <div className="text-2xl font-black">AI</div>
                  <div className="text-xs font-bold opacity-90">Powered</div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          DAY IN THE LIFE — Pomodoro schedule preview
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-36 bg-[#0d1117] overflow-hidden">
        {/* Subtle top border glow */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-500/50 to-transparent" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl -mr-48 -mt-48" />

        <div className="container relative z-10">
          {/* Header */}
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-sm font-semibold mb-6">
              <Zap className="w-4 h-4" />
              A Day in the Life at UOIA
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              Your Child's Morning,{" "}
              <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                Reimagined
              </span>
            </h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              Our Pomodoro-based AI Academy runs five focused 20-minute sessions every morning — each one adaptive, engaging, and purposeful.
            </p>
          </motion.div>

          {/* Schedule grid */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {daySchedule.map((block, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                whileHover={{ y: -6, scale: 1.02 }}
                className="relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 p-5 group cursor-default"
              >
                {/* Gradient top bar */}
                <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${block.color}`} />

                {/* Session number */}
                <div className="text-xs text-white/30 font-bold uppercase tracking-widest mb-3">
                  Session {idx + 1}
                </div>

                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${block.color} flex items-center justify-center mb-3 shadow-lg`}>
                  <block.icon className="w-5 h-5 text-white" />
                </div>

                <div className="text-xs font-mono text-white/40 mb-1">{block.time}</div>
                <h3 className="text-sm font-black text-white mb-2 leading-tight">{block.subject}</h3>
                <p className="text-xs text-white/50 leading-relaxed">{block.desc}</p>

                {/* Hover glow */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br ${block.color} opacity-0 group-hover:opacity-5`} />
              </motion.div>
            ))}
          </motion.div>

          {/* Afternoon teaser */}
          <motion.div
            className="rounded-2xl bg-gradient-to-r from-teal-900/40 to-emerald-900/40 border border-teal-500/20 p-6 flex flex-col md:flex-row items-center justify-between gap-6"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div>
              <div className="text-xs text-teal-400 font-bold uppercase tracking-widest mb-1">10:00 AM – 1:00 PM</div>
              <h3 className="text-lg font-black text-white mb-1">STEAM Workshop Electives</h3>
              <p className="text-white/60 text-sm">
                Business & Finance · Music & Band · Chess · Robotics · Athletics · Visual Arts — students choose their passion.
              </p>
            </div>
            <Button
              asChild
              className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-bold shrink-0 shadow-lg shadow-teal-500/25"
            >
              <a href="/ai-academy">
                See Full Schedule <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          PROGRAM CARDS — vivid gradient cards
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-36 bg-[#0a0f1a] overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -ml-48 -mb-48" />

        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-semibold mb-6">
              <Star className="w-4 h-4" />
              Our Programs
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              Find Your{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Perfect Path
              </span>
            </h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              Six distinct programs built around your child's strengths, passions, and goals — all under one roof.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {programs.map((prog, idx) => (
              <motion.a
                key={idx}
                href={prog.href}
                target={prog.external ? "_blank" : undefined}
                rel={prog.external ? "noopener noreferrer" : undefined}
                variants={fadeInUp}
                whileHover={{ y: -8, scale: 1.01 }}
                className={`group block rounded-2xl bg-white/5 border ${prog.border} border-opacity-50 p-6 hover:bg-white/8 transition-all duration-300 cursor-pointer relative overflow-hidden`}
              >
                {/* Top gradient accent */}
                <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${prog.color} opacity-80 group-hover:opacity-100 transition-opacity`} />

                {/* Icon + tag row */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${prog.color} flex items-center justify-center shadow-lg text-xl`}>
                    {prog.emoji}
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${prog.tagColor} border border-white/10`}>
                    {prog.tag}
                  </span>
                </div>

                <h3 className="text-xl font-black text-white mb-2">{prog.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed mb-5">{prog.desc}</p>

                {/* Skills chips */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {prog.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-white/70 font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* CTA link */}
                <div className="flex items-center gap-1.5 text-sm font-bold text-white/60 group-hover:text-white transition-colors">
                  {prog.external ? (
                    <>Visit liotacamps.com <ExternalLink className="w-4 h-4" /></>
                  ) : (
                    <>Learn more <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </div>

                {/* Hover glow */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${prog.color} pointer-events-none`}
                  style={{ opacity: 0 }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.04")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
                />
              </motion.a>
            ))}
          </motion.div>

          {/* Bottom CTA */}
          <motion.div
            className="text-center mt-12"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-bold px-10 shadow-lg shadow-purple-500/25"
            >
              <a href="/apply">
                Apply to Any Program <ArrowRight className="w-5 h-5 ml-2" />
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          PHILOSOPHY — kept, restyled for dark theme
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-36 bg-[#0d1117] overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl -mr-48 -mt-48" />

        <div className="container relative z-10">
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {/* Image */}
            <motion.div variants={fadeInUp} className="order-2 lg:order-1">
              <div className="rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <img
                  src="/manus-storage/uoia_playground_nature_b2a3c2ae.webp"
                  alt="Students learning outdoors in the campus garden"
                  className="w-full h-auto"
                />
              </div>
            </motion.div>

            {/* Content */}
            <motion.div variants={fadeInUp} className="order-1 lg:order-2">
              <div className="text-emerald-400 uppercase text-sm font-bold tracking-widest mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                {t("home.philosophy.label")}
              </div>
              <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight text-white">
                {t("home.philosophy.title")}
              </h2>
              <p className="text-lg text-white/70 mb-8 leading-relaxed">
                {t("home.philosophy.body")}
              </p>

              <ul className="space-y-4 mb-8">
                {[
                  { icon: Zap, text: t("home.philosophy.item1") },
                  { icon: Leaf, text: t("home.philosophy.item2") },
                  { icon: Globe, text: t("home.philosophy.item3") },
                ].map((item, idx) => (
                  <motion.li
                    key={idx}
                    className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10"
                    whileHover={{ scale: 1.02, x: 6 }}
                  >
                    <item.icon className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span className="text-white/80 font-medium">{item.text}</span>
                  </motion.li>
                ))}
              </ul>

              <Button
                asChild
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold"
              >
                <a href="https://universaloneacademy.com/about" target="_blank" rel="noopener noreferrer">
                  {t("home.philosophy.cta")} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          COMMUNITY IMAGE
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-32 bg-[#0a0f1a] overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="container relative z-10">
          <motion.div
            className="text-center mb-12"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              {t("home.community.title")}
            </h2>
            <p className="text-xl text-white/60">{t("home.community.subtitle")}</p>
          </motion.div>
          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10"
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="/manus-storage/uoia_mural_art_7cebb486.jpg"
              alt="UOIA students painting a colorful mural together"
              className="w-full h-auto"
            />
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          TESTIMONIALS — dark cards
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-36 bg-[#0d1117] overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              {t("home.testimonials.title")}
            </h2>
            <p className="text-xl text-white/60">{t("home.testimonials.subtitle")}</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                text: "UOIA has completely transformed how my daughter views learning. She wakes up excited for school every single day.",
                author: "Sarah J.",
                role: "Parent of Year 4 Student",
                color: "from-teal-500/20 to-emerald-500/10",
                border: "border-teal-500/20",
              },
              {
                text: "The robotics program is amazing! I learned how to code and build my own solar-powered car. It's the best school ever.",
                author: "Michael T.",
                role: "Year 6 Student",
                color: "from-purple-500/20 to-pink-500/10",
                border: "border-purple-500/20",
              },
              {
                text: "I enjoy participating in physical education and studying botany. There are so many incredible things we can do here at Universal One.",
                author: "Valentina Simón",
                role: "Student",
                color: "from-orange-500/20 to-amber-500/10",
                border: "border-orange-500/20",
              },
            ].map((t2, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className={`rounded-2xl p-8 bg-gradient-to-br ${t2.color} border ${t2.border} hover:scale-[1.02] transition-transform duration-300`}
                whileHover={{ y: -4 }}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400 text-sm">⭐</span>
                  ))}
                </div>
                <p className="text-white/80 mb-6 italic text-base leading-relaxed">
                  "{t2.text}"
                </p>
                <div>
                  <p className="font-bold text-white">{t2.author}</p>
                  <p className="text-white/50 text-sm font-medium">{t2.role}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-36 overflow-hidden bg-gradient-to-br from-teal-900 via-emerald-900 to-teal-800">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -ml-48 -mb-48" />

        <motion.div
          className="container relative z-10 text-center"
          variants={fadeInUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-semibold mb-8">
            <Award className="w-4 h-4" />
            Enrolment Open for 2026
          </div>
          <h2 className="text-4xl lg:text-6xl font-black mb-4 text-white">
            {t("home.cta.title")}
          </h2>
          <p className="text-xl text-white/80 mb-10 font-medium max-w-2xl mx-auto">
            {t("home.cta.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                asChild
                size="lg"
                className="bg-white text-teal-700 hover:bg-gray-100 font-bold text-base shadow-xl px-10"
              >
                <a href="/apply">
                  {t("home.cta.apply")} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                asChild
                size="lg"
                className="bg-white/15 text-white hover:bg-white/25 border-2 border-white/30 font-bold text-base px-10"
              >
                <a href="/apply">
                  {t("home.cta.contact")}
                </a>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
