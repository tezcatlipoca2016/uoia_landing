import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import NavBar from "@/components/NavBar";
import Uni1StarsFeature from "@/components/Uni1StarsFeature";
import SkateboardAcademyFeature from "@/components/SkateboardAcademyFeature";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight, Check, Zap, Clock, Users, Globe, Award } from "lucide-react";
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

export default function Athletics() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  return (
    <div className="w-full overflow-hidden" lang={language}>
      <NavBar />
      {/* Hero Section */}
      <section className="relative pt-36 pb-24 lg:pt-48 lg:pb-40 bg-gradient-to-br from-orange-50 via-white to-red-50 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-orange-200 to-transparent rounded-full opacity-20 blur-3xl -mr-48 -mt-48 animate-pulse"></div>

        <div className="container relative z-10">
          <motion.div 
            className="text-center max-w-3xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-100 to-red-100 text-orange-700 rounded-full text-sm font-semibold mb-6 border border-orange-200 shadow-sm">
              <span className="text-lg">⚡</span>
              <span>{isSpanish ? "Desarrollo integral para deportistas" : "Comprehensive Development for Athletes"}</span>
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black mb-6 leading-tight tracking-tight">
              {isSpanish ? "ENTRENA." : "TRAIN."} <br />
              <span className="text-orange-600">{isSpanish ? "COMPITE." : "COMPETE."}</span> <br />
              <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">{isSpanish ? "TRANSFÓRMATE." : "TRANSFORM."}</span>
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-xl lg:text-2xl text-gray-700 mb-8 font-medium">
              {isSpanish ? "Lleva tu desarrollo deportivo al siguiente nivel." : "Take your athletic development to the next level."}
            </motion.p>

            <motion.p variants={fadeInUp} className="text-lg text-gray-600 mb-8 leading-relaxed">
              {isSpanish ? "Un programa estructurado de desarrollo deportivo para estudiantes deportistas comprometidos, listos para mejorar su desempeño en el ámbito internacional." : "A structured athletic development program for dedicated student-athletes ready to elevate their game on a global stage."}
            </motion.p>

            <motion.div variants={fadeInUp}>
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-lg hover:shadow-2xl transition-all font-semibold text-base"
              >
                <a href="https://universaloneacademy.com/registration-2026" target="_blank" rel="noopener noreferrer">
                  {isSpanish ? "Comienza tu camino" : "Start Your Journey"} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Football-learning resource for student athletes, separate from the main student portal. */}
      <Uni1StarsFeature isSpanish={language === "es"} />
      <SkateboardAcademyFeature isSpanish={language === "es"} />

      {/* How It Works Section */}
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
              {isSpanish ? "Cómo funciona el " : "How the "}<span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">{isSpanish ? "programa" : "Program Works"}</span>
            </h2>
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
                icon: Zap,
                title: isSpanish ? "QUÉ HARÁS" : "DO THIS",
                items: [
                  isSpanish ? "Comprométete con el entrenamiento profesional diario" : "Commit to professional daily training",
                  isSpanish ? "Compite en partidos internacionales entre clubes" : "Compete in international club matches",
                  isSpanish ? "Participa en experiencias de inmersión cultural" : "Engage in cultural immersion"
                ]
              },
              {
                icon: Clock,
                title: isSpanish ? "EN ESTE TIEMPO" : "IN THIS TIME",
                items: [
                  isSpanish ? "6 MESES - México y Estados Unidos" : "6 MONTHS - Mexico & USA",
                  isSpanish ? "3 MESES - Denver" : "3 MONTHS - Denver",
                  isSpanish ? "Progreso estructurado" : "Structured progression"
                ]
              },
              {
                icon: Users,
                title: isSpanish ? "CON ESTE APOYO" : "WITH THIS SUPPORT",
                items: [
                  isSpanish ? "Alojamiento de primera incluido" : "Premium housing included",
                  isSpanish ? "Apoyo académico y orientación para el ingreso a la universidad" : "Academic & college placement support",
                  isSpanish ? "Acompañamiento presencial 24/7" : "24/7 on-site mentorship"
                ]
              }
            ].map((section, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border-2 border-orange-100"
                whileHover={{ y: -10 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white">
                    <section.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">{section.title}</h3>
                </div>
                <ul className="space-y-3">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700 font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Global Training Hubs */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-b from-white to-orange-50 overflow-hidden">
        <div className="container relative z-10">
          <motion.div 
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "Centros de " : "Global "}<span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">{isSpanish ? "entrenamiento internacional" : "Training Hubs"}</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium">{isSpanish ? "Elige tu sede. Toma las riendas de tu futuro." : "Choose your base. Own your future."}</p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                city: isSpanish ? "DENVER, ESTADOS UNIDOS" : "DENVER, USA",
                description: isSpanish ? "Entrenamiento de alto rendimiento en altitud." : "High-altitude performance training.",
                emoji: "⛰️"
              },
              {
                city: isSpanish ? "VIENA, AUSTRIA" : "VIENNA, AUSTRIA",
                description: isSpanish ? "Inmersión en la táctica europea." : "European tactical immersion.",
                emoji: "🏰"
              },
              {
                city: isSpanish ? "MÉRIDA, MÉXICO" : "MÉRIDA, MEXICO",
                description: isSpanish ? "Dominio técnico y estilo latinoamericano." : "Technical mastery & Latin flair.",
                emoji: "🌴"
              }
            ].map((hub, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border-2 border-orange-100"
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="text-4xl mb-4">{hub.emoji}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{hub.city}</h3>
                <p className="text-gray-600 font-medium">{hub.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Guarantee Section */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-r from-orange-600 to-red-600 overflow-hidden">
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
          <h2 className="text-4xl lg:text-5xl font-black mb-8 text-white">
            {isSpanish ? "Si te esfuerzas, garantizamos tu transformación:" : "If You Put In The Work, We Guarantee The Transformation:"}
          </h2>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              { icon: Globe, text: isSpanish ? "Experiencia en partidos internacionales" : "Global Match Experience" },
              { icon: Award, text: isSpanish ? "Apoyo para el reclutamiento deportivo universitario" : "College Recruitment Support" }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-white/20 backdrop-blur rounded-2xl p-6 border-2 border-white/30"
                whileHover={{ scale: 1.05 }}
              >
                <item.icon className="w-12 h-12 text-white mx-auto mb-4" />
                <p className="text-white font-bold text-lg">{item.text}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.p variants={fadeInUp} className="text-white/90 text-xl font-semibold mt-12 italic">
            {isSpanish ? '"Sin promesas vacías. Sin turismo. Solo desarrollo de élite."' : '"No fluff. No tourism. Just elite development."'}
          </motion.p>

          <motion.blockquote variants={fadeInUp} className="text-white text-2xl lg:text-3xl font-black mt-8 italic">
            {isSpanish ? '"NO SON VACACIONES. ES EL IMPULSO PARA TU CARRERA."' : '"THIS ISN\'T A VACATION. IT\'S A CAREER LAUNCHPAD."'}
          </motion.blockquote>
        </motion.div>
      </section>

      {/* Who Is This For */}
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
              {isSpanish ? "¿Para quién es " : "Who Is This "}<span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">{isSpanish ? "este programa?" : "For?"}</span>
            </h2>
          </motion.div>

          <motion.div 
            className="max-w-2xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              isSpanish ? "Egresados de preparatoria que buscan ingresar a la universidad" : "High school graduates seeking college placement",
              isSpanish ? "Deportistas que buscan experiencia en Europa o Latinoamérica" : "Athletes wanting European/Latin American exposure",
              isSpanish ? "Estudiantes que necesitan tiempo para madurar antes de la universidad" : "Students needing time to mature before university",
              isSpanish ? "Jugadores en recuperación de una lesión que necesitan un año de transición" : "Players recovering from injury needing a bridge year"
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="flex items-start gap-4 p-4 mb-4 rounded-xl bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-100"
                whileHover={{ scale: 1.02, x: 10 }}
              >
                <Check className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                <span className="text-gray-700 text-lg font-medium">{item}</span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            className="text-center mt-12"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <p className="text-gray-600 text-lg mb-6 font-medium">{isSpanish ? "Cupo limitado para la próxima temporada." : "Limited spots available for the upcoming season."}</p>
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-lg hover:shadow-2xl transition-all font-semibold text-base"
            >
              <a href="https://universaloneacademy.com/registration-2026" target="_blank" rel="noopener noreferrer">
                {isSpanish ? "Gana tu lugar. Toma las riendas de tu futuro." : "Earn Your Spot. Own Your Future."} <ArrowRight className="w-5 h-5 ml-2" />
              </a>
            </Button>
          </motion.div>
        </div>
      </section>
      {/* Campus Life in Action Photo Gallery */}
      <section className="relative py-24 lg:py-32 bg-gradient-to-b from-orange-50 to-white overflow-hidden">
        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "Vida en el campus" : "Campus Life"}{" "}
              <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                {isSpanish ? "en acción" : "in Action"}
              </span>
            </h2>
            <p className="text-xl text-gray-600 font-medium max-w-2xl mx-auto">
              {isSpanish ? "Estudiantes reales. Logros reales. Momentos reales de nuestro campus en Conkal." : "Real students. Real achievements. Real moments from our Conkal campus."}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.div
              variants={fadeInUp}
              className="relative rounded-3xl overflow-hidden shadow-2xl group"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src="/manus-storage/uoia_medal_girl_0bc5e00c.jpg"
                alt={isSpanish ? "Estudiante de UOIA mostrando con orgullo sus medallas de competencia" : "UOIA student proudly displaying her competition medals"}
                className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-white font-bold text-lg">{isSpanish ? "Deportistas premiados" : "Award-Winning Athletes"}</p>
                <p className="text-white/80 text-sm">{isSpanish ? "Nuestros estudiantes compiten — y ganan — en todos los niveles." : "Our students compete — and win — at every level."}</p>
              </div>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="relative rounded-3xl overflow-hidden shadow-2xl group"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src="/manus-storage/uoia_taekwondo_0fd1bdec.jpg"
                alt={isSpanish ? "Estudiantes de UOIA en una sesión grupal de entrenamiento de taekwondo" : "UOIA students in taekwondo group training session"}
                className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-white font-bold text-lg">{isSpanish ? "Artes marciales y disciplina" : "Martial Arts & Discipline"}</p>
                <p className="text-white/80 text-sm">{isSpanish ? "El taekwondo desarrolla concentración, respeto y excelencia física." : "Taekwondo builds focus, respect, and physical excellence."}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
