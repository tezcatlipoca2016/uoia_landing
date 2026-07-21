import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Calendar, Clock, DollarSign, Users, Star, Zap, Code2,
  Gamepad2, FlaskConical, Music, ChevronRight, MapPin, ArrowRight
} from "lucide-react";

const SESSIONS = [
  {
    season: "Summer",
    emoji: "☀️",
    color: "from-yellow-500 to-orange-500",
    border: "border-yellow-400/40",
    bg: "bg-yellow-500/10",
    dates: "July 20 – August 21, 2026",
    status: "Enrolling Now",
    statusColor: "bg-green-500",
    spots: "Limited Spots Available!",
    description: "Our flagship summer session — the most popular camp of the year. Five weeks of intensive STEAM exploration, game development, robotics, and coding.",
  },
  {
    season: "Spring",
    emoji: "🌸",
    color: "from-pink-500 to-rose-500",
    border: "border-pink-400/40",
    bg: "bg-pink-500/10",
    dates: "April 6 – April 17, 2026",
    status: "Coming Soon",
    statusColor: "bg-blue-500",
    spots: "Pre-registration Open",
    description: "Spring break camp — two weeks of hands-on projects, game design, and STEAM challenges. Perfect for students who want to keep learning during the break.",
  },
  {
    season: "Fall",
    emoji: "🍂",
    color: "from-amber-500 to-orange-600",
    border: "border-amber-400/40",
    bg: "bg-amber-500/10",
    dates: "October 26 – November 7, 2025",
    status: "Coming Soon",
    statusColor: "bg-blue-500",
    spots: "Pre-registration Open",
    description: "Fall break camp — two weeks of creative technology projects. Students build, code, and compete in friendly STEAM challenges.",
  },
  {
    season: "Winter",
    emoji: "❄️",
    color: "from-cyan-500 to-blue-500",
    border: "border-cyan-400/40",
    bg: "bg-cyan-500/10",
    dates: "December 15 – December 19, 2025",
    status: "Coming Soon",
    statusColor: "bg-blue-500",
    spots: "Pre-registration Open",
    description: "Holiday week camp — one week of festive STEAM projects, game jams, and end-of-year showcases. A fun way to close out the year.",
  },
];

const ACTIVITIES = [
  { icon: Code2, label: "Coding & Programming", desc: "Python, Scratch, web development basics", color: "text-blue-400", bg: "bg-blue-500/10" },
  { icon: Gamepad2, label: "Game Development", desc: "Design and build your own video games", color: "text-purple-400", bg: "bg-purple-500/10" },
  { icon: FlaskConical, label: "Science & Robotics", desc: "Arduino, sensors, and hands-on experiments", color: "text-green-400", bg: "bg-green-500/10" },
  { icon: Zap, label: "AI & Technology", desc: "Introduction to artificial intelligence concepts", color: "text-yellow-400", bg: "bg-yellow-500/10" },
  { icon: Music, label: "Digital Music & Art", desc: "Create music and digital art with technology", color: "text-pink-400", bg: "bg-pink-500/10" },
  { icon: Users, label: "Team Challenges", desc: "Collaborative STEAM competitions and showcases", color: "text-teal-400", bg: "bg-teal-500/10" },
];

export default function Camps() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-36 pb-24 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400 rounded-full blur-3xl -mr-48 -mt-48" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400 rounded-full blur-3xl -ml-48 -mb-48" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-teal-400 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30 text-sm px-4 py-2 mb-6 inline-flex items-center gap-2">
            <Star className="w-4 h-4" /> LIOTA Institute Curriculum · Powered by UOIA
          </Badge>
          <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-tight">
            STEAM &{" "}
            <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              Gamer Camps
            </span>
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto mb-10">
            Hands-on technology, coding, game development, and science — every school break.
            Monday to Friday, 9 AM – 1 PM. Open to all ages.
          </p>

          {/* Quick info pills */}
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-5 py-2.5">
              <Clock className="w-4 h-4 text-teal-400" />
              <span className="text-white font-semibold text-sm">9:00 AM – 1:00 PM</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-5 py-2.5">
              <Calendar className="w-4 h-4 text-yellow-400" />
              <span className="text-white font-semibold text-sm">Monday – Friday</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-5 py-2.5">
              <DollarSign className="w-4 h-4 text-green-400" />
              <span className="text-white font-semibold text-sm">MX$1,500 per week</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-5 py-2.5">
              <MapPin className="w-4 h-4 text-pink-400" />
              <span className="text-white font-semibold text-sm">Conkal, Yucatán Campus</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/apply">
              <Button size="lg" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-black text-base shadow-lg shadow-yellow-500/30 hover:scale-105 transition-all px-8">
                Register for Camp <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
            <a href="/contact">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold text-base px-8">
                Ask a Question
              </Button>
            </a>
          </div>
        </motion.div>
      </section>

      {/* Summer Camp Flyer Highlight */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Flyer image */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-3xl blur-xl" />
              <img
                src="/manus-storage/summer-steam-camp-2026_0935beba.jpeg"
                alt="Summer STEAM Camp 2026 — July 20 to August 21"
                className="relative z-10 w-full rounded-3xl shadow-2xl shadow-yellow-500/20 border border-yellow-400/20"
              />
            </motion.div>

            {/* Summer camp details */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30 mb-4 inline-flex items-center gap-1.5">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Enrolling Now — Summer 2026
              </Badge>
              <h2 className="text-4xl font-black text-white mb-4">
                Summer STEAM Camp 2026 ☀️
              </h2>
              <p className="text-white/70 text-lg mb-6 leading-relaxed">
                Our biggest camp of the year! Five weeks of immersive technology education at our Conkal campus. Students explore coding, game development, robotics, AI, and digital arts — all in a fun, collaborative environment.
              </p>

              <div className="space-y-3 mb-8">
                {[
                  { icon: Calendar, label: "Dates", value: "July 20 – August 21, 2026", color: "text-yellow-400" },
                  { icon: Clock, label: "Hours", value: "9:00 AM – 1:00 PM, Monday – Friday", color: "text-teal-400" },
                  { icon: DollarSign, label: "Tuition", value: "MX$1,500 per week · 5 weeks available", color: "text-green-400" },
                  { icon: Users, label: "Ages", value: "All ages welcome · Small group sizes", color: "text-purple-400" },
                  { icon: MapPin, label: "Location", value: "Calle 18 101, Conkal, Yucatán", color: "text-pink-400" },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
                      <item.icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <div>
                      <span className="text-white/40 text-xs uppercase tracking-wider">{item.label} · </span>
                      <span className="text-white font-semibold text-sm">{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 p-4 bg-yellow-500/10 border border-yellow-400/30 rounded-xl mb-6">
                <Star className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                <p className="text-yellow-200 text-sm font-semibold">
                  Limited spots available — register early to secure your child's place!
                </p>
              </div>

              <a href="/apply">
                <Button className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-black px-8 py-3 text-base shadow-lg hover:scale-105 transition-all">
                  Register for Summer Camp <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* First Day Video */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-400/20 rounded-3xl p-8"
          >
            <div className="flex flex-col lg:flex-row gap-8 items-center">
              {/* Text */}
              <div className="lg:w-1/2">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-500/20 border border-red-500/30 text-red-300 rounded-full text-xs font-bold mb-4">
                  <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                  🎬 Now Live on YouTube
                </span>
                <h3 className="text-3xl font-black text-white mb-3">
                  Our First Day! ☀️🚀
                </h3>
                <p className="text-white/70 text-lg leading-relaxed mb-4">
                  We kicked off Summer STEAM Camp 2026 and it was incredible! Watch the highlights from our very first day — students diving into coding, game development, and making new friends.
                </p>
                <a
                  href="https://www.youtube.com/shorts/YdtJ_gPRXW0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-colors text-sm"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                  Watch on YouTube Shorts
                </a>
                <a
                  href="https://www.youtube.com/@universalonemerida?sub_confirmation=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition-colors text-sm"
                >
                  <svg className="w-4 h-4 text-red-400" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                  Subscribe for Daily Camp Updates
                </a>
              </div>
              {/* Embedded Short */}
              <div className="lg:w-1/2 w-full flex justify-center">
                <div className="relative w-full max-w-xs">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-red-500/20 rounded-2xl blur-xl" />
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10" style={{ aspectRatio: '9/16', maxHeight: '480px' }}>
                    <iframe
                      src="https://www.youtube.com/embed/YdtJ_gPRXW0"
                      title="First Day of Summer STEAM Camp 2026"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                      style={{ border: 'none' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* All Sessions */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-black text-white mb-4">Four Sessions a Year</h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              We run camps every school break — Summer, Spring, Fall, and Winter. Each session is MX$1,500 per week.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {SESSIONS.map((session, i) => (
              <motion.div
                key={session.season}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative bg-slate-800/60 border ${session.border} rounded-2xl p-6 backdrop-blur-sm hover:bg-slate-800/80 transition-all group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{session.emoji}</span>
                    <div>
                      <h3 className="text-xl font-black text-white">{session.season} Camp</h3>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`w-2 h-2 rounded-full ${session.statusColor}`} />
                        <span className="text-white/50 text-xs font-semibold">{session.status}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`${session.bg} border ${session.border} rounded-xl px-3 py-1.5`}>
                    <span className={`text-xs font-black bg-gradient-to-r ${session.color} bg-clip-text text-transparent`}>
                      MX$1,500/wk
                    </span>
                  </div>
                </div>

                <p className="text-white/60 text-sm mb-4 leading-relaxed">{session.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white/70 text-sm">
                    <Calendar className="w-3.5 h-3.5 text-white/40" />
                    <span>{session.dates}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/70 text-sm">
                    <Clock className="w-3.5 h-3.5 text-white/40" />
                    <span>9:00 AM – 1:00 PM · Monday – Friday</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="w-3.5 h-3.5 text-yellow-400" />
                    <span className="text-yellow-300 font-semibold">{session.spots}</span>
                  </div>
                </div>

                <a href="/apply" className="mt-5 flex items-center gap-1.5 text-teal-400 hover:text-teal-300 text-sm font-bold transition-colors group-hover:gap-2.5">
                  Register for {session.season} Camp <ChevronRight className="w-4 h-4" />
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Activities */}
      <section className="py-20 px-6 bg-slate-800/30">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-black text-white mb-4">What Students Learn</h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Every camp session covers a mix of these activities — students choose their focus tracks each day.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ACTIVITIES.map((activity, i) => (
              <motion.div
                key={activity.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-slate-800/60 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all"
              >
                <div className={`w-11 h-11 ${activity.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <activity.icon className={`w-5 h-5 ${activity.color}`} />
                </div>
                <h3 className="text-white font-bold text-base mb-1">{activity.label}</h3>
                <p className="text-white/50 text-sm">{activity.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing breakdown */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-teal-500/30 rounded-3xl p-10 text-center backdrop-blur-sm"
          >
            <h2 className="text-3xl font-black text-white mb-3">Simple, Affordable Pricing</h2>
            <p className="text-white/60 mb-8">No hidden fees. Pay per week — enroll for one week or the whole session.</p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-8">
              <div className="bg-white/5 border border-white/10 rounded-2xl px-10 py-6">
                <div className="text-5xl font-black text-white mb-1">MX$1,500</div>
                <div className="text-white/50 text-sm">per week</div>
              </div>
              <div className="text-white/30 text-2xl font-light hidden sm:block">·</div>
              <div className="space-y-2 text-left">
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <Clock className="w-4 h-4 text-teal-400" /> 9:00 AM – 1:00 PM daily
                </div>
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <Calendar className="w-4 h-4 text-yellow-400" /> Monday – Friday only
                </div>
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <Users className="w-4 h-4 text-purple-400" /> All ages welcome
                </div>
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <MapPin className="w-4 h-4 text-pink-400" /> On-site at Conkal campus
                </div>
              </div>
            </div>

            <p className="text-white/40 text-sm mb-6">
              Multi-week discounts available. Contact admissions for sibling pricing.
            </p>

            <a href="/apply">
              <Button size="lg" className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black px-10 text-base shadow-lg hover:scale-105 transition-all">
                Register Now — Secure Your Spot <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
