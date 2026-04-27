import { useAuth } from "@/_core/hooks/useAuth";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Globe, Zap, Leaf, Users, Award, BookOpen } from "lucide-react";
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
                <span>Welcome to the Future of Education</span>
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight tracking-tight">
                Universal One <br />
                <span className="bg-gradient-to-r from-teal-600 via-emerald-500 to-purple-600 bg-clip-text text-transparent">
                  International Academy
                </span>
              </h1>

              <p className="text-lg lg:text-xl text-gray-700 mb-8 max-w-lg leading-relaxed font-medium">
                Empowering the next generation of Knowledge Seekers through <span className="font-bold text-teal-600">S.T.E.A.M.</span> innovation, global citizenship, and creative leadership.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-2xl transition-all font-semibold text-base"
                  >
                    <a href="/apply">
                      Apply for Admission <ArrowRight className="w-5 h-5 ml-2" />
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
                      Scholarship &amp; Admissions
                    </a>
                  </Button>
                </motion.div>
              </div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-8 pt-8 border-t border-gray-200">
                {[
                  { number: "150k+", label: "Scholarships" },
                  { number: "50+", label: "Countries" },
                  { number: "100%", label: "S.T.E.A.M. Focus" },
                  { number: "4", label: "Global Campuses" }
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
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310419663029268014/kyH38nq6Wr9xQ6ZwAYWidG/uoia_hero_solarpunk-iwzTwHSyMtzU8Pk8h8rGTY.webp"
                  alt="Students learning in a futuristic classroom"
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
                    <div className="text-xs text-gray-600 uppercase tracking-widest font-bold">Global Campus</div>
                    <div className="text-sm font-bold text-gray-900">Connecting Minds</div>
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
                  src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600https://images.unsplash.com/photo-1427504494785-cdab38d3b1e3?w=600&h=600&fit=croph=600https://images.unsplash.com/photo-1427504494785-cdab38d3b1e3?w=600&h=600&fit=cropfit=crop"
                  alt="Eco-friendly campus vision"
                  className="w-full h-auto"
                />
              </div>
            </motion.div>

            {/* Content */}
            <motion.div variants={fadeInUp} className="order-1 lg:order-2">
              <div className="text-teal-600 uppercase text-sm font-bold tracking-widest mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                Our Philosophy
              </div>
              <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight">
                Where <span className="text-teal-600">Nature</span> Meets <span className="text-orange-500">Technology</span>
              </h2>
              <p className="text-lg text-gray-700 mb-8 leading-relaxed font-medium">
                At UOIA, we believe in a <span className="font-bold text-emerald-600">Solarpunk future</span> where technology harmonizes with the natural world. Our curriculum is designed to foster:
              </p>

              <ul className="space-y-5 mb-8">
                {[
                  { icon: Zap, title: "Critical Thinking", desc: "Solving real-world problems." },
                  { icon: Leaf, title: "Creative Expression", desc: "Art as a catalyst for innovation." },
                  { icon: Globe, title: "Global Citizenship", desc: "Understanding our interconnected world." }
                ].map((item, idx) => (
                  <motion.li 
                    key={idx}
                    className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100"
                    whileHover={{ scale: 1.02, x: 10 }}
                  >
                    <item.icon className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                    <div>
                      <strong className="text-gray-900 text-lg">{item.title}:</strong>
                      <span className="text-gray-700"> {item.desc}</span>
                    </div>
                  </motion.li>
                ))}
              </ul>

              <Button
                asChild
                className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-base"
              >
                <a href="https://universaloneacademy.com/about" target="_blank" rel="noopener noreferrer">
                  Read Our Mission <ArrowRight className="w-5 h-5 ml-2" />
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
              A Holistic <span className="bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">S.T.E.A.M.</span> Approach
            </h2>
            <p className="text-xl text-gray-600 font-medium">Science, Technology, Engineering, Arts, and Mathematics integrated into every lesson.</p>
          </motion.div>

          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663029268014/kyH38nq6Wr9xQ6ZwAYWidG/uoia_steam_section-QYNYMWABGLuCnUEgTmRfTU.webp"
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
              Your Child's <span className="bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">Journey</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium">Tailored educational pathways for every stage of development.</p>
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
                age: "Ages 3-6", 
                title: "Early Years", 
                icon: "👶",
                desc: "Play-based learning that sparks curiosity and builds a strong foundation in S.T.E.A.M. concepts." 
              },
              { 
                age: "Ages 7-11", 
                title: "Primary", 
                icon: "📚",
                desc: "Hands-on projects, robotics, and environmental science to develop critical thinking skills." 
              },
              { 
                age: "Ages 12-18", 
                title: "Secondary", 
                icon: "🎓",
                desc: "Advanced curriculum preparing students for university and leadership in a global society." 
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
                    Learn More <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
              International <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Athletic Excellence</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium">Elite training programs with professional coaches and global opportunities.</p>
          </motion.div>

          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663029268014/kyH38nq6Wr9xQ6ZwAYWidG/uoia_athletic_section-FrqSzfuHdPWYzGjwRkNw9n.webp"
              alt="Athletic Excellence"
              className="w-full h-auto"
            />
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
              Global <span className="bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">Community</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium">Students from 50+ countries learning and growing together.</p>
          </motion.div>

          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663029268014/kyH38nq6Wr9xQ6ZwAYWidG/uoia_community_section-VLSnRXAkpnfvCqJBDz9zgK.webp"
              alt="Global Community"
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
              Voices of the <span className="bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">Future</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium">Hear from our community of parents and students.</p>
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
            Join the Knowledge Seekers
          </h2>
          <p className="text-xl text-white/90 mb-8 font-medium max-w-2xl mx-auto">
            Enrollment is open for the upcoming academic year. Secure your child's future today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                asChild
                size="lg"
                className="bg-white text-teal-600 hover:bg-gray-100 font-bold text-base shadow-lg"
              >
                    <a href="/apply">
                      Apply Now <ArrowRight className="w-5 h-5 ml-2" />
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
                      Scholarship Info
                    </a>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
