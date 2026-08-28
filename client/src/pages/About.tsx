import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import NavBar from "@/components/NavBar";
import { ArrowRight, Leaf, Globe, Zap, Award, Users, BookOpen } from "lucide-react";

const fadeInUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

const VALUES = [
  { icon: Leaf, title: "Solarpunk Vision", desc: "We believe in a future where technology and nature coexist in harmony. Our campuses are living laboratories of sustainable innovation.", color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/20", iconColor: "text-emerald-400" },
  { icon: Zap, title: "STEAM Excellence", desc: "Science, Technology, Engineering, Arts, and Mathematics are woven into every lesson, project, and experience at Universal One.", color: "from-amber-500/20 to-orange-500/10 border-amber-500/20", iconColor: "text-amber-400" },
  { icon: Globe, title: "Polyglot Culture", desc: "Students learn in multiple languages, building the cognitive flexibility and cultural empathy needed to thrive in a global society.", color: "from-blue-500/20 to-indigo-500/10 border-blue-500/20", iconColor: "text-blue-400" },
  { icon: Award, title: "Athletic Excellence", desc: "Our international athletic programs develop discipline, resilience, and teamwork — qualities that define leaders in every field.", color: "from-red-500/20 to-orange-500/10 border-red-500/20", iconColor: "text-red-400" },
  { icon: Users, title: "Global Community", desc: "With students from 50+ countries, Universal One is a microcosm of the world — diverse, inclusive, and united by curiosity.", color: "from-purple-500/20 to-violet-500/10 border-purple-500/20", iconColor: "text-purple-400" },
  { icon: BookOpen, title: "Knowledge Seekers", desc: "We don't just teach content — we cultivate the love of learning itself. Every student is a Knowledge Seeker on a lifelong journey.", color: "from-teal-500/20 to-cyan-500/10 border-teal-500/20", iconColor: "text-teal-400" },
];

const TEAM = [
  { name: "Bubba Dabis", role: "UOIA Leadership", desc: "Helping shape an international learning community where AI, STEAM, languages, creativity, and student growth work together.", image: "/manus-storage/uoia-avatar-bubba-dabis_a01af709.png", accent: "from-teal-400 to-emerald-400" },
  { name: "Elizabeth Lua", role: "School Administration", desc: "Supporting families and the UOIA community with thoughtful communication, organization, and a welcoming admissions experience.", image: "/manus-storage/uoia-avatar-elizabeth-lua-v2_064bb969.png", accent: "from-rose-400 to-orange-300" },
  { name: "Jessica Castillo", role: "Capoeira, Mathematics & Robotics Teacher", desc: "Bringing movement, problem-solving, and hands-on invention together through capoeira, mathematics, and robotics learning.", image: "/manus-storage/uoia-avatar-jessica-castillo-v2_34542f88.png", accent: "from-amber-300 to-teal-300" },
  { name: "Andrea Gamboa", role: "Coach & LIOTA Teacher", desc: "Coaching students with energy and care while supporting language learning through the LIOTA partnership.", image: "/manus-storage/uoia-avatar-andrea-gamboa-v2_d2662d56.png", accent: "from-emerald-300 to-cyan-300" },
  { name: "Fernando", role: "Music Teacher", desc: "Guiding students to explore rhythm, performance, collaboration, and creative expression through music.", image: "/manus-storage/uoia-avatar-fernando-v2_bcc06b6b.png", accent: "from-violet-300 to-fuchsia-300" },
  { name: "Capoeira Instructor", role: "Movement & Cultural Arts", desc: "Helping students build coordination, confidence, rhythm, and community through capoeira practice and cultural learning.", image: "/manus-storage/uoia-avatar-capoeira-instructor-v2_6b0830d8.png", accent: "from-emerald-300 to-amber-300" },
  { name: "Mathematics & Robotics Instructor", role: "Mathematics & Robotics", desc: "Guiding students through mathematical thinking, creative engineering challenges, and hands-on robotics exploration.", image: "/manus-storage/uoia-avatar-math-robotics-instructor_272ecc99.png", accent: "from-violet-300 to-teal-300" },
  { name: "Miss Felecia", role: "Botany Instructor", desc: "Helping students investigate plants, ecosystems, and the living systems that connect science with everyday life.", image: "/manus-storage/uoia-avatar-miss-felecia_168112f3.png", accent: "from-lime-300 to-emerald-300" },
  { name: "Alex", role: "Physical Education Instructor", desc: "Supporting healthy movement, teamwork, athletic confidence, and lifelong habits of well-being.", image: "/manus-storage/uoia-avatar-alex_c1a05761.png", accent: "from-cyan-300 to-amber-300" },
  { name: "Dixie Aragon", role: "International Director", location: "Dallas, Texas, USA", desc: "Coordinating international opportunities and supporting the academy's cross-campus learning community.", image: "/manus-storage/uoia-avatar-dixie-aragon_14a06cfd.png", accent: "from-teal-300 to-violet-300" },
  { name: "Bob Davis", role: "Director of Human Resources", desc: "Supporting the people, systems, and professional culture that help the UOIA community thrive.", image: "/manus-storage/uoia-avatar-bob-davis_544cdda6.png", accent: "from-coral-300 to-amber-300" },
  { name: "Earl Garland", role: "Denver Director of Administration", location: "Denver, Colorado, USA", desc: "Leading administrative coordination for UOIA's Denver operations and student-support experience.", image: "/manus-storage/uoia-avatar-earl-garland_b64f6bc0.png", accent: "from-cyan-300 to-blue-300" },
  { name: "Yosef Bennett", role: "Youth Programs Director", desc: "Developing youth experiences that build leadership, curiosity, belonging, and practical confidence.", image: "/manus-storage/uoia-avatar-yosef-bennett_751cf62c.png", accent: "from-emerald-300 to-amber-300" },
  { name: "Adan Aviles", role: "Director of Latin American Operations", location: "Baja California, Mexico", desc: "Supporting UOIA's programs, partnerships, and operations across Latin America.", image: "/manus-storage/uoia-avatar-adan-aviles_d18b95cb.png", accent: "from-coral-300 to-teal-300" },
  { name: "Wynton Bernard", role: "Director of Baseball International Camps", location: "USA & Mexico", desc: "Leading international baseball camp experiences that combine athletic development, discipline, and cultural exchange.", image: "/manus-storage/uoia-avatar-wynton-bernard_0dafa08b.png", accent: "from-blue-300 to-amber-300" },
  { name: "Walter Bernard", role: "Legal Counsel · North American Operations", location: "North America", desc: "Supporting legal coordination and operational guidance for UOIA's North American programs.", image: "/manus-storage/uoia-avatar-walter-bernard_2610d4cd.png", accent: "from-violet-300 to-slate-300" },
  { name: "Tonatiuh Xail Davis", role: "First Editor · Media & Video", desc: "Shaping visual stories, video editing, and media production across the UOIA community.", image: "/manus-storage/uoia-avatar-tonatiuh-xail-davis_46a498ce.png", accent: "from-fuchsia-300 to-teal-300" },
];

const STATS = [
  { number: "150k+", label: "Scholarships Awarded", icon: "🏆" },
  { number: "50+", label: "Countries Represented", icon: "🌍" },
  { number: "4", label: "Global Campuses", icon: "🏫" },
  { number: "100%", label: "STEAM Integrated", icon: "🔬" },
];

export default function About() {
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
              <Leaf className="w-4 h-4" /> Our Story
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-tight">
              Educating the{" "}
              <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Whole Child
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-3xl mx-auto leading-relaxed">
              Universal One International Academy was founded on a simple but radical belief: every child deserves a world-class education that nurtures their intellect, body, creativity, and global citizenship.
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
                <div className="text-white/50 text-xs uppercase tracking-wider mt-1">{stat.label}</div>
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
              <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">Our Mission</div>
              <h2 className="text-4xl font-black text-white mb-6 leading-tight">
                Where Nature Meets{" "}
                <span className="text-teal-400">Technology</span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed mb-6">
                At Universal One, we envision a Solarpunk future — one where advanced technology harmonizes with the natural world, and education prepares young people to build that future with wisdom, creativity, and compassion.
              </p>
              <p className="text-white/60 leading-relaxed mb-8">
                Our curriculum integrates STEAM disciplines with multilingual education, competitive athletics, and environmental stewardship. Students don't just learn about the world — they learn to shape it.
              </p>
              <a href="/apply">
                <Button className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold">
                  Join the Academy <ArrowRight className="w-4 h-4 ml-2" />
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
                { emoji: "🌱", title: "Sustainable Campuses", desc: "Solar-powered, eco-designed learning environments" },
                { emoji: "🤖", title: "AI Integration", desc: "Technology as a tool for human flourishing" },
                { emoji: "🎨", title: "Arts & Creativity", desc: "Expression as the foundation of innovation" },
                { emoji: "🏆", title: "Global Competition", desc: "International stages for every talent" },
              ].map(item => (
                <div key={item.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-3">{item.emoji}</div>
                  <div className="text-white font-bold text-sm mb-1">{item.title}</div>
                  <div className="text-white/40 text-xs">{item.desc}</div>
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
            <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">What We Stand For</div>
            <h2 className="text-4xl font-black text-white mb-4">Our Core Values</h2>
            <p className="text-white/50 max-w-2xl mx-auto">Six pillars that define every experience at Universal One International Academy.</p>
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
                <h3 className="text-white font-black text-lg mb-2">{v.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{v.desc}</p>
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
              alt="UOIA students painting a mural together — global community in action"
              className="w-full h-96 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <p className="text-teal-300 text-sm font-bold uppercase tracking-widest mb-2">Global Community</p>
              <h3 className="text-white text-3xl font-black mb-2">Students Creating Together</h3>
              <p className="text-white/70 text-base max-w-2xl">
                Art, culture, and collaboration — our students from 50+ countries express their shared vision for a better world through creativity.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-12">
            <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">Our Educators</div>
            <h2 className="text-4xl font-black text-white mb-4">Meet the Team</h2>
            <p className="text-white/50 max-w-2xl mx-auto">Educators, coaches, and administrators who help bring the UOIA learning experience to life.</p>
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
                  <img src={member.image} alt={`Illustrated avatar for ${member.name}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className={`absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t ${member.accent} opacity-45 mix-blend-overlay`} />
                </div>
                  <div className="p-6">
                    <div className="text-white font-black text-xl">{member.name}</div>
                    <div className="mt-1 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-3">{member.role}</div>
                    {member.location && <div className="mb-3 inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/60">{member.location}</div>}
                    <p className="text-white/55 text-sm leading-relaxed">{member.desc}</p>
                  </div>
              </motion.div>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-white/40">More UOIA educator profiles will be added as our team grows.</p>
        </div>
      </section>

      {/* Global Campuses */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-12">
            <div className="text-teal-400 uppercase text-xs font-bold tracking-widest mb-4">Where We Are</div>
            <h2 className="text-4xl font-black text-white mb-4">Three Global Campuses</h2>
            <p className="text-white/50 max-w-2xl mx-auto">From the tropical heart of Mexico to the cities of North America.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { flag: "🇲🇽", city: "Mérida", country: "Mexico", label: "Flagship Campus", desc: "The heart of UOIA in the Yucatán Peninsula, with day-student and residential learning options.", tuition: "MX$15,000–MX$25,000 / month", accent: "from-teal-400 to-emerald-300" },
              { flag: "🇺🇸", city: "Dallas", country: "USA", label: "U.S. Residency Hub", desc: "A Texas-based setting for athletic development, mentorship, and cross-campus opportunities.", tuition: "U.S. residency opportunities", accent: "from-amber-300 to-orange-400" },
              { flag: "🇺🇸", city: "Denver", country: "USA", label: "U.S. Residency Hub", desc: "A Colorado setting supporting gap-year learning, leadership development, and international connections.", tuition: "U.S. residency opportunities", accent: "from-sky-300 to-indigo-400" },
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
                    {campus.label}
                  </span>
                </div>
                <h3 className="text-2xl font-black text-white">{campus.city}</h3>
                <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-teal-300">{campus.country}</p>
                <p className="text-sm leading-relaxed text-white/60">{campus.desc}</p>
                <div className="mt-auto border-t border-white/10 pt-4 text-xs font-bold text-white/85">{campus.tuition}</div>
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
            <h2 className="text-4xl font-black text-white mb-4">Ready to Join the Family?</h2>
            <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
              Enrollment is open for the upcoming academic year. Every accepted student receives a named scholarship recognition award.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/apply">
                <Button size="lg" className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold shadow-lg hover:shadow-teal-500/30 transition-all">
                  Apply for Admission <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
              <a href="/contact">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent font-bold">
                  Contact an Advisor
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
