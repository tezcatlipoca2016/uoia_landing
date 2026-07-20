import { useAuth } from "@/_core/hooks/useAuth";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Globe, Zap, Leaf, Users, Award, BookOpen, Tent, Sun, Snowflake, Dumbbell, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    }
  }
};

export default function Home() {
  const { t } = useLanguage();
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  return (
    <div className="w-full overflow-hidden">
      <NavBar />
      {/* Hero Section */}
      <section className="relative pt-36 pb-24 lg:pt-48 lg:pb-40 bg-gradient-to-br from-teal-50 via-white to-purple-50 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-teal-200 to-transparent rounded-full opacity-20 blur-3xl -mr-48 -mt-48 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-200 to-transparent rounded-full opacity-20 blur-3xl -ml-48 -mb-48 animate-pulse" style={{ animationDelay: "1s" }}></div>

        <div className="container relative z-10">
          <motion.div 
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {/* Left Content */}
            <motion.div variants={fadeInUp}>
              <motion.div 
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-100 to-emerald-100 text-teal-700 rounded-full text-sm font-semibold mb-6 border border-teal-200 shadow-sm"
                whileHover={{ scale: 1.05 }}
              >
                <span className="text-lg">✨</span>
                <span>{t("home.badge")}</span>
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight tracking-tight">
                {t("home.hero.title1")} <br />
                <span className="bg-gradient-to-r from-teal-600 via-emerald-500 to-purple-600 bg-clip-text text-transparent">
                  {t("home.hero.title2")} {t("home.hero.title3")}
                </span>
              </h1>

              <p className="text-lg lg:text-xl text-gray-700 mb-8 max-w-lg leading-relaxed font-medium">
                {t("home.hero.subtitle")}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-2xl transition-all font-semibold text-base"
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
                    className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 font-semibold text-base"
                  >
                    <a href="/apply">
                      {t("home.hero.cta2")}
                    </a>
                  </Button>
                </motion.div>
              </div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-8 pt-8 border-t border-gray-200">
                {[
                  { number: "150k+", label: t("home.stats.scholarships") },
                  { number: "50+", label: t("home.stats.countries") },
                  { number: "100%", label: t("home.stats.steam") },
                  { number: "4", label: t("home.stats.campuses") }
                ].map((stat, idx) => (
                  <motion.div key={idx} whileHover={{ scale: 1.1 }}>
                    <div className="text-3xl lg:text-4xl font-black bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">{stat.number}</div>
                    <div className="text-xs text-gray-600 uppercase tracking-widest font-bold">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right Image */}
            <motion.div 
              variants={fadeInUp}
              className="relative"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                <img
                  src="/manus-storage/uoia_beach_group_1d5b2854.webp"
                  alt="UOIA Global Citizens beach outing — students and families at the Yucatán coast"
                  className="w-full h-auto"
                />
              </div>
              <motion.div 
                className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-2xl border-2 border-teal-100 max-w-xs"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold">
                    🌍
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 uppercase tracking-widest font-bold">{t("home.hero.badge")}</div>
                    <div className="text-sm font-bold text-gray-900">{t("home.hero.badgeSub")}</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-b from-white to-teal-50 overflow-hidden">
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
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="/manus-storage/uoia_playground_nature_b2a3c2ae.webp"
                  alt="Students learning outdoors in the campus garden"
                  className="w-full h-auto"
                />
              </div>
            </motion.div>

            {/* Content */}
            <motion.div variants={fadeInUp} className="order-1 lg:order-2">
              <div className="text-teal-600 uppercase text-sm font-bold tracking-widest mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                {t("home.philosophy.label")}
              </div>
              <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight">
                {t("home.philosophy.title")}
              </h2>
              <p className="text-lg text-gray-700 mb-8 leading-relaxed font-medium">
                {t("home.philosophy.body")}
              </p>

              <ul className="space-y-5 mb-8">
                {[
                  { icon: Zap, text: t("home.philosophy.item1") },
                  { icon: Leaf, text: t("home.philosophy.item2") },
                  { icon: Globe, text: t("home.philosophy.item3") }
                ].map((item, idx) => (
                  <motion.li 
                    key={idx}
                    className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100"
                    whileHover={{ scale: 1.02, x: 10 }}
                  >
                    <item.icon className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                    <div>
                      <span className="text-gray-900 font-semibold">{item.text}</span>
                    </div>
                  </motion.li>
                ))}
              </ul>

              <Button
                asChild
                className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-base"
              >
                <a href="https://universaloneacademy.com/about" target="_blank" rel="noopener noreferrer">
                  {t("home.philosophy.cta")} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* STEAM Section */}
      <section className="relative py-24 lg:py-40 bg-white overflow-hidden">
        <div className="container relative z-10">
          <motion.div 
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {t("home.steam.title")}
            </h2>
            <p className="text-xl text-gray-600 font-medium">{t("home.steam.subtitle")}</p>
          </motion.div>

          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663029268014/kyH38nq6Wr9xQ6ZwAYWidG/uoia_steam_students-cqWQdNwuojwQCAQyQfVrCL.webp"
              alt="STEAM Education Integration"
              className="w-full h-auto"
            />
          </motion.div>
        </div>
      </section>

      {/* Pathways Section */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-b from-teal-50 to-white overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-200 to-transparent rounded-full opacity-20 blur-3xl -mr-48 -mt-48"></div>

        <div className="container relative z-10">
          <motion.div 
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {t("home.journey.title")}
            </h2>
            <p className="text-xl text-gray-600 font-medium">{t("home.journey.subtitle")}</p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              { 
                age: t("home.journey.early.age"), 
                title: t("home.journey.early.title"), 
                icon: "👶",
                desc: t("home.journey.early.desc") 
              },
              { 
                age: t("home.journey.primary.age"), 
                title: t("home.journey.primary.title"), 
                icon: "📚",
                desc: t("home.journey.primary.desc") 
              },
              { 
                age: t("home.journey.secondary.age"), 
                title: t("home.journey.secondary.title"), 
                icon: "🎓",
                desc: t("home.journey.secondary.desc") 
              }
            ].map((pathway, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 border-transparent hover:border-teal-200"
                whileHover={{ y: -10 }}
              >
                <div className="relative h-64 overflow-hidden bg-gradient-to-br from-teal-100 to-purple-100 flex items-center justify-center">
                  <span className="text-7xl">{pathway.icon}</span>
                  <div className="absolute top-4 right-4 bg-white text-teal-600 px-3 py-1 rounded-full text-xs font-bold shadow-md">
                    {pathway.age}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{pathway.title}</h3>
                  <p className="text-gray-700 mb-4 leading-relaxed">
                    {pathway.desc}
                  </p>
                  <a href="https://universaloneacademy.com/registration-2026" className="text-orange-500 font-bold hover:text-orange-600 flex items-center gap-2 group">
                    {t("home.journey.learnMore")} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Athletics Section */}
      <section className="relative py-24 lg:py-40 bg-white overflow-hidden">
        <div className="container relative z-10">
          <motion.div 
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {t("home.athletics.title")}
            </h2>
            <p className="text-xl text-gray-600 font-medium">{t("home.athletics.subtitle")}</p>
          </motion.div>

          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663029268014/kyH38nq6Wr9xQ6ZwAYWidG/uoia_athletics_students-ZtgNysgggVEa738RdMHmS4.webp"
              alt="Athletic Excellence"
              className="w-full h-auto"
            />
          </motion.div>
        </div>
      </section>

      {/* Liota Camps Section */}
      <section className="relative py-24 lg:py-32 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-amber-200 to-transparent rounded-full opacity-30 blur-3xl -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-orange-200 to-transparent rounded-full opacity-30 blur-3xl -ml-40 -mb-40"></div>

        <div className="container relative z-10">
          <motion.div
            className="text-center mb-12"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 rounded-full text-sm font-semibold mb-4 border border-amber-200">
              <Tent className="w-4 h-4" />
              <span>Partner Program</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-gray-900">
              Summer & Winter <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">Camps</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium max-w-2xl mx-auto">
              Liota Camps — 10 years of unforgettable experiences in Mérida, Yucatán. Art, STEM, sports, gaming & languages for ages 4–18.
            </p>
          </motion.div>

          {/* Camp cards */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                icon: Sun,
                color: "from-amber-400 to-orange-400",
                bg: "bg-amber-50 border-amber-200",
                label: "Summer Camp",
                desc: "2 or 5 weeks · Ages 4–18 · Art, STEM, Sports & Gaming",
                detail: "Starting July 20, 2026 · From MX$3,000",
                href: "https://liotacamps.com/#precios",
              },
              {
                icon: Snowflake,
                color: "from-sky-400 to-blue-400",
                bg: "bg-sky-50 border-sky-200",
                label: "Winter Camp 2026",
                desc: "Dec 17 – Jan 4 · 4 weeks of holiday creativity",
                detail: "Early bird MX$3,200 · Save MX$800",
                href: "https://liotacamps.com/#invierno",
              },
              {
                icon: Dumbbell,
                color: "from-emerald-400 to-teal-400",
                bg: "bg-emerald-50 border-emerald-200",
                label: "FTI Football Bowl",
                desc: "Dec 18–21 · USA vs México · 10U, 12U, 14U",
                detail: "MX$5,000/player · Kit included",
                href: "https://liotacamps.com/#futbol-americano",
              },
            ].map(({ icon: Icon, color, bg, label, desc, detail, href }) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                variants={fadeInUp}
                whileHover={{ y: -4, scale: 1.02 }}
                className={`block rounded-2xl border-2 p-6 ${bg} transition-all duration-300 shadow-sm hover:shadow-lg cursor-pointer`}
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${color} mb-4 shadow-md`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-black text-gray-900 mb-1">{label}</h3>
                <p className="text-sm text-gray-600 mb-2 leading-relaxed">{desc}</p>
                <p className="text-xs font-semibold text-gray-500">{detail}</p>
              </motion.a>
            ))}
          </motion.div>

          {/* CTA button */}
          <motion.div
            className="text-center"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <a href="https://liotacamps.com" target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold px-10 py-6 text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 gap-3"
              >
                <Tent className="w-5 h-5" />
                Explore All Camps at liotacamps.com
                <ExternalLink className="w-4 h-4 opacity-70" />
              </Button>
            </a>
            <p className="text-sm text-gray-500 mt-3">Opens in a new tab · Bilingual (EN/ES) · In-person &amp; Online</p>
          </motion.div>
        </div>
      </section>

      {/* Community Section */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-b from-white to-purple-50 overflow-hidden">
        <div className="container relative z-10">
          <motion.div 
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {t("home.community.title")}
            </h2>
            <p className="text-xl text-gray-600 font-medium">{t("home.community.subtitle")}</p>
          </motion.div>

          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.02 }}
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

      {/* Testimonials Section */}
      <section className="relative py-24 lg:py-40 bg-white overflow-hidden">
        <div className="container relative z-10">
          <motion.div 
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {t("home.testimonials.title")}
            </h2>
            <p className="text-xl text-gray-600 font-medium">{t("home.testimonials.subtitle")}</p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                text: "UOIA has completely transformed how my daughter views learning. She wakes up excited for school every single day.",
                author: "Sarah J.",
                role: "Parent of Year 4 Student"
              },
              {
                text: "The robotics program is amazing! I learned how to code and build my own solar-powered car. It's the best school ever.",
                author: "Michael T.",
                role: "Year 6 Student"
              },
              {
                text: "I enjoy participating in physical education and studying botany. There are so many incredible things we can do here at Universal One.",
                author: "Valentina Simón",
                role: "Student"
              }
            ].map((testimonial, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border-2 border-teal-100"
                whileHover={{ y: -5 }}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400">⭐</span>
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic text-lg leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div>
                  <p className="font-bold text-gray-900 text-lg">{testimonial.author}</p>
                  <p className="text-teal-600 font-semibold text-sm">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-48 -mt-48"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -ml-48 -mb-48"></div>
        </div>

        <motion.div 
          className="container relative z-10 text-center"
          variants={fadeInUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
        >
          <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
            {t("home.cta.title")}
          </h2>
          <p className="text-xl text-white/90 mb-8 font-medium max-w-2xl mx-auto">
            {t("home.cta.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                asChild
                size="lg"
                className="bg-white text-teal-600 hover:bg-gray-100 font-bold text-base shadow-lg"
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
                className="bg-white/20 text-white hover:bg-white/30 border-2 border-white font-bold text-base"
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
