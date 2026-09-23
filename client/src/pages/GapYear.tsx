import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import AthleticsAbroadProof from "@/components/AthleticsAbroadProof";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { gapYearGallery } from "@shared/gapYearGallery";
import { usaTravelGallery } from "@shared/usaTravelGallery";
import {
  ArrowRight,
  MapPin,
  Plane,
  Home,
  BookOpen,
  Users,
  Globe,
  Calendar,
  Star,
  Check,
  Building2,
  GraduationCap,
  Heart,
  Images,
  Maximize2,
} from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const fadeInUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

// ─── DATA ────────────────────────────────────────────────────────────────────

const destinations = [
  {
    city: "Dallas, TX",
    country: "United States",
    flag: "🇺🇸",
    gradient: "from-blue-600 to-indigo-700",
    image: "/manus-storage/dallas-texas-skyline-card_3c379217.jpg",
    imagePosition: "center 82%",
    badge: "USA Track",
    tagline: "Urban Innovation & Business",
    desc: "Immerse yourself in one of America's fastest-growing cities. Dallas offers a dynamic blend of tech, finance, arts, and international culture — the perfect environment for students seeking real-world professional experience in the United States.",
    highlights: [
      { icon: "🏙️", text: "Internship placements in Dallas-area companies" },
      { icon: "🎓", text: "English language immersion & academic support" },
      { icon: "🏠", text: "Host family or supervised student housing" },
      { icon: "⚽", text: "Athletics & STEAM enrichment activities" },
      { icon: "🌮", text: "Cultural excursions across North Texas" },
    ],
    duration: "3–12 months",
    startDates: "January, June, September",
    for: "International students (including Mexican nationals)",
  },
  {
    city: "Denver, CO",
    country: "United States",
    flag: "🇺🇸",
    gradient: "from-emerald-500 to-teal-700",
    image: "/manus-storage/denver-colorado-skyline-card_b4f18f73.jpg",
    imagePosition: "center 77%",
    badge: "USA Track",
    tagline: "Nature, Science & Sustainability",
    desc: "Nestled at the foot of the Rocky Mountains, Denver is a hub for environmental science, outdoor education, and innovation. Students gain hands-on experience in sustainability, STEAM fields, and outdoor leadership in one of the most livable cities in the US.",
    highlights: [
      { icon: "🏔️", text: "Outdoor education & environmental science programs" },
      { icon: "🔬", text: "STEAM lab access & research partnerships" },
      { icon: "🏠", text: "Host family or supervised student housing" },
      { icon: "🌿", text: "Sustainability & green-tech internships" },
      { icon: "🎿", text: "Rocky Mountain cultural & adventure excursions" },
    ],
    duration: "3–12 months",
    startDates: "January, June, September",
    for: "International students (including Mexican nationals)",
  },
  {
    city: "Mérida, Yucatán",
    country: "México",
    flag: "🇲🇽",
    gradient: "from-yellow-500 to-orange-600",
    image: "/manus-storage/merida-yucatan-skyline-card_03441b4e.jpg",
    imagePosition: "center 69%",
    badge: "México Track",
    tagline: "Culture, Language & Heritage",
    desc: "The cultural capital of southeastern Mexico, Mérida is a UNESCO Creative City and one of the safest cities in Latin America. Students live and study on our campus in Conkal, just minutes from Mérida's historic center — immersed in Maya heritage, bilingual education, and a vibrant international community.",
    highlights: [
      { icon: "🏛️", text: "Study at UOIA's Conkal campus" },
      { icon: "🌎", text: "Bilingual STEAM curriculum (English + Spanish)" },
      { icon: "🏠", text: "On-campus boarding or local host families" },
      { icon: "🏺", text: "Maya language & cultural immersion program" },
      { icon: "🌊", text: "Yucatán Peninsula excursions (cenotes, ruins, coast)" },
    ],
    duration: "3–12 months",
    startDates: "January, June, September",
    for: "International students AND Mexican nationals",
  },
];

const tracks = [
  {
    icon: <Plane className="w-8 h-8" />,
    color: "bg-blue-100 text-blue-700",
    title: "International Students → Mexico",
    subtitle: "Come to Mérida",
    desc: "If you are an international student — from the US, Europe, Latin America, or anywhere in the world — and want to experience life in Mexico, our Mérida track is your gateway. Live on campus at UOIA in Conkal, study in a bilingual STEAM environment, and immerse yourself in one of the world's most unique cultural landscapes.",
    cta: "Apply for Mérida",
    href: "/apply",
    bullets: [
      "Full English + Spanish academic program",
      "On-campus boarding available",
      "Maya cultural immersion module",
      "Student visa support & documentation guidance",
      "Airport pickup & orientation week",
    ],
  },
  {
    icon: <Home className="w-8 h-8" />,
    color: "bg-yellow-100 text-yellow-700",
    title: "Mexican Nationals → Stay in Mérida",
    subtitle: "Study at UOIA Conkal",
    desc: "If you are a Mexican student looking for a transformative gap year without leaving the country, Mérida is your home base. Live on campus at UOIA in Conkal, study alongside international peers, and build the bilingual skills and global mindset that will set you apart — all while staying close to family.",
    cta: "Apply as Nacional",
    href: "/apply",
    bullets: [
      "Bilingual STEAM curriculum in Conkal campus",
      "Boarding or day-student options",
      "International peer community",
      "Polyglot language program (English, Portuguese, Maya)",
      "University preparation & portfolio building",
    ],
  },
  {
    icon: <Globe className="w-8 h-8" />,
    color: "bg-indigo-100 text-indigo-700",
    title: "All Students → USA (Dallas or Denver)",
    subtitle: "Go to the United States",
    desc: "Whether you are Mexican or international, our USA tracks in Dallas and Denver offer a full immersion experience in American academic and professional culture. Students are placed with host families or in supervised housing, attend local enrichment programs, and build the English fluency and professional network that opens doors worldwide.",
    cta: "Apply for USA Track",
    href: "/apply",
    bullets: [
      "Host family or supervised student housing",
      "English language immersion program",
      "Internship & professional experience placement",
      "US student visa (J-1 / F-1) guidance",
      "UOIA academic credit transfer",
    ],
  },
];

const programIncludes = [
  { icon: <GraduationCap className="w-6 h-6" />, title: "Academic Credit", desc: "All gap year activities are documented and can be transferred as academic credit toward your UOIA or partner university record." },
  { icon: <BookOpen className="w-6 h-6" />, title: "LIOTA Language Program", desc: "Every student receives access to the LIOTA Polyglot AI System for language learning throughout their gap year." },
  { icon: <Users className="w-6 h-6" />, title: "Mentorship & Coaching", desc: "Dedicated academic advisors and life coaches support each student throughout their gap year journey." },
  { icon: <Building2 className="w-6 h-6" />, title: "Internship Placement", desc: "We partner with local businesses, NGOs, and schools to place students in meaningful internship experiences." },
  { icon: <Heart className="w-6 h-6" />, title: "Wellbeing Support", desc: "24/7 student support line, health insurance guidance, and regular check-ins with program coordinators." },
  { icon: <Star className="w-6 h-6" />, title: "Portfolio Building", desc: "Students graduate the gap year with a professional portfolio, reference letters, and a UOIA Gap Year Certificate." },
];

const timeline = [
  { step: "01", title: "Apply Online", desc: "Submit your application, personal statement, and academic records through our admissions portal." },
  { step: "02", title: "Interview & Acceptance", desc: "A 30-minute video interview with our admissions team. Acceptance letters issued within 2 weeks." },
  { step: "03", title: "Choose Your Destination", desc: "Select Dallas, Denver, or Mérida based on your goals, language level, and program dates." },
  { step: "04", title: "Pre-Departure Preparation", desc: "Visa guidance, host family matching, packing lists, and a virtual orientation session." },
  { step: "05", title: "Arrival & Orientation Week", desc: "Airport pickup, campus tour, city orientation, and peer bonding activities in your first week." },
  { step: "06", title: "Your Gap Year Begins", desc: "Classes, internships, cultural excursions, language labs, and community life — your transformation starts." },
];

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export default function GapYear() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const travelGallery = [...gapYearGallery, ...usaTravelGallery];
  const galleryCopy = isSpanish
    ? {
        eyebrow: "VIDA ESTUDIANTIL Y VIAJES",
        titleLead: "Un año sabático que se puede ",
        titleAccent: "vivir",
        body: "Explora momentos reales de descubrimiento, deporte, creatividad, comunidad y viajes de estudio. Selecciona una imagen para verla con más detalle.",
        cardEyebrow: "Experiencia UOIA",
        viewLabel: "Ver foto de",
      }
    : {
        eyebrow: "STUDENT LIFE & TRAVEL",
        titleLead: "A Gap Year You Can ",
        titleAccent: "Feel",
        body: "Explore real moments of discovery, sport, creativity, community, and study travel. Select any image to view it in detail.",
        cardEyebrow: "UOIA Experience",
        viewLabel: "View",
      };
  const localizedDestinations = destinations.map((destination, index) => {
    if (!isSpanish) return destination;
    const translations = [
      { tagline: "Innovación urbana y negocios", desc: "Dallas combina tecnología, negocios, arte y cultura internacional. Es una opción para estudiantes que buscan explorar experiencias académicas y profesionales en Estados Unidos.", highlights: ["Experiencias profesionales sujetas a disponibilidad", "Inmersión en inglés y apoyo académico", "Familia anfitriona o alojamiento supervisado sujeto a colocación", "Actividades deportivas y STEAM", "Excursiones culturales en el norte de Texas"] },
      { tagline: "Naturaleza, ciencia y sostenibilidad", desc: "Denver ofrece un entorno para explorar ciencias ambientales, educación al aire libre, sostenibilidad y proyectos STEAM, con acompañamiento académico durante la experiencia.", highlights: ["Educación al aire libre y ciencia ambiental", "Proyectos STEAM y alianzas de aprendizaje sujetas a disponibilidad", "Familia anfitriona o alojamiento supervisado sujeto a colocación", "Exploración de sostenibilidad y tecnología verde", "Experiencias culturales y de aventura en las Montañas Rocosas"] },
      { tagline: "Cultura, idioma y patrimonio", desc: "Mérida y el campus UOIA en Conkal ofrecen una experiencia bilingüe que conecta herencia maya, aprendizaje STEAM y una comunidad internacional.", highlights: ["Estudia en el campus UOIA Conkal", "Currículo bilingüe STEAM", "Residencia en campus o familias anfitrionas locales sujetas a disponibilidad", "Inmersión lingüística y cultural maya", "Excursiones en la península de Yucatán"] },
    ][index];
    return { ...destination, tagline: translations.tagline, desc: translations.desc, highlights: translations.highlights.map((text, itemIndex) => ({ ...destination.highlights[itemIndex], text })), duration: "3–12 meses", startDates: "Enero, junio o septiembre", for: "Estudiantes internacionales (incluye nacionales mexicanos)" };
  });

  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative pt-24 lg:pt-32 pb-24 bg-gradient-to-br from-[#0d1b3e] via-[#1a3a6e] to-[#0a2a5e] overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,200,0,0.5) 1px, transparent 0)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="absolute top-20 right-16 w-80 h-80 bg-yellow-400 rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-16 left-16 w-64 h-64 bg-cyan-400 rounded-full opacity-10 blur-3xl" />

        <div className="container relative z-10">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            variants={stagger}
            initial="initial"
            animate="animate"
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 bg-yellow-400/20 border border-yellow-400/30 text-yellow-300 px-4 py-2 rounded-full text-sm font-semibold mb-6"
            >
              <Plane className="w-4 h-4" />
              {isSpanish ? "Programa de Año Sabático" : "Gap Year Program"}
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-5xl lg:text-7xl font-black text-white leading-tight mb-6"
            >
              {isSpanish ? "Viaja. Estudia. " : "Travel. Study. "}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                {isSpanish ? "Transfórmate." : "Transform."}
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-xl text-white/75 leading-relaxed mb-8 max-w-3xl mx-auto"
            >
              {isSpanish ? <>Pasa de 3 a 12 meses viviendo, estudiando y creciendo en <strong className="text-white">Dallas</strong>, <strong className="text-white">Denver</strong> o <strong className="text-white">Mérida</strong>. Abierto a estudiantes internacionales que vienen a México y a nacionales mexicanos listos para explorar el mundo.</> : <>Spend 3 to 12 months living, studying, and growing in one of three world-class destinations — <strong className="text-white">Dallas</strong>, <strong className="text-white">Denver</strong>, or <strong className="text-white">Mérida</strong>. Open to international students coming to Mexico and Mexican nationals ready to explore the world.</>}
            </motion.p>

            {/* Destination pills */}
            <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-3 mb-10">
              {[
                { flag: "🇺🇸", city: "Dallas, TX" },
                { flag: "🇺🇸", city: "Denver, CO" },
                { flag: "🇲🇽", city: "Mérida, Yucatán" },
              ].map((d) => (
                <span
                  key={d.city}
                  className="flex items-center gap-2 bg-white/10 border border-white/20 text-white px-5 py-2.5 rounded-full text-base font-semibold"
                >
                  <span>{d.flag}</span>
                  <MapPin className="w-4 h-4 opacity-60" />
                  {d.city}
                </span>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-4 mb-12">
              <Button asChild size="lg" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-base shadow-lg shadow-yellow-500/30 px-8">
                <a href="/apply">
                  {isSpanish ? "Solicita ahora" : "Apply Now"} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
              <Button asChild size="lg" className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 font-semibold text-base px-8">
                <a href="/contact">{isSpanish ? "Contactar a Admisiones" : "Contact Admissions"}</a>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-10">
              {[
                { num: "3", label: isSpanish ? "Destinos" : "Destinations" },
                { num: "3–12", label: isSpanish ? "Meses" : "Months" },
                { num: "2", label: isSpanish ? "Países" : "Countries" },
                { num: isSpanish ? "Ene / Jun / Sep" : "Jan / Jun / Sep", label: isSpanish ? "Fechas de inicio" : "Start Dates" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-3xl font-black text-yellow-400 leading-none">{s.num}</div>
                  <div className="text-xs text-white/60 uppercase tracking-widest mt-1">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── WHO IS THIS FOR ──────────────────────────────────────────────── */}
      <section className="py-20 bg-slate-50">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-yellow-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Users className="w-4 h-4" />
              Who Is This For?
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              Two Paths.{" "}
              <span className="bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
                One Vision.
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              Whether you want to come to Mexico or go to the United States, there is a gap year track designed specifically for you.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {tracks.map((track, i) => (
              <motion.div
                key={i}
                className="bg-white rounded-3xl shadow-lg p-8 flex flex-col"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6, boxShadow: "0 24px 48px rgba(0,0,0,0.12)" }}
              >
                <div className={`w-14 h-14 rounded-2xl ${track.color} flex items-center justify-center mb-5`}>
                  {track.icon}
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">{track.subtitle}</div>
                <h3 className="text-xl font-black text-slate-900 mb-4 leading-snug">{track.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-6 flex-grow">{track.desc}</p>
                <ul className="flex flex-col gap-2 mb-8">
                  {track.bullets.map((b, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
                <Button asChild className="bg-slate-900 hover:bg-slate-800 text-white font-bold w-full">
                  <a href={track.href}>
                    {track.cta} <ArrowRight className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DESTINATION CARDS ────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-indigo-600 uppercase text-sm font-bold tracking-widest mb-4">
              <MapPin className="w-4 h-4" />
              {isSpanish ? "Destinos" : "Destinations"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              {isSpanish ? "Elige tu " : "Choose Your "}
              <span className="bg-gradient-to-r from-indigo-600 to-blue-700 bg-clip-text text-transparent">
                {isSpanish ? "destino" : "Destination"}
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              {isSpanish ? "Cada ciudad ofrece un entorno, una cultura y oportunidades diferentes. Las tres comparten el marco académico y el sistema de acompañamiento de UOIA." : "Each city offers a distinct environment, culture, and set of opportunities. All three share the same UOIA academic framework and student support system."}
            </p>
          </motion.div>

          <div className="flex flex-col gap-12">
            {localizedDestinations.map((dest, i) => (
              <motion.div
                key={i}
                className="bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                {/* Visual panel */}
                <div
                  className={`relative min-h-[360px] overflow-hidden bg-cover bg-center flex flex-col items-center justify-center p-10 ${i % 2 === 1 ? "lg:order-2" : ""}`}
                  style={{ backgroundImage: `url(${dest.image})`, backgroundPosition: dest.imagePosition }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${dest.gradient} opacity-75 mix-blend-multiply`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <span className="text-7xl mb-4 drop-shadow-lg">{dest.flag}</span>
                    <div className="text-white/75 text-xs font-bold uppercase tracking-widest mb-2">{dest.badge}</div>
                    <h3 className="text-4xl font-black text-white text-center mb-1 drop-shadow-md">{dest.city}</h3>
                    <p className="text-white/90 text-base font-semibold">{dest.country}</p>
                    <div className="mt-6 bg-slate-950/35 backdrop-blur-sm border border-white/25 rounded-2xl px-6 py-3 text-center shadow-lg">
                      <div className="text-white font-bold text-sm">{dest.tagline}</div>
                    </div>
                  </div>
                </div>

                {/* Content panel */}
                <div className={`p-10 flex flex-col justify-center ${i % 2 === 1 ? "lg:order-1" : ""}`}>
                  <p className="text-slate-600 text-base leading-relaxed mb-7">{dest.desc}</p>

                  <div className="flex flex-col gap-3 mb-7">
                    {dest.highlights.map((h, j) => (
                      <div key={j} className="flex items-center gap-3 text-sm text-slate-700">
                        <span className="text-xl">{h.icon}</span>
                        {h.text}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-7">
                    <div className="bg-slate-50 rounded-2xl p-4">
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {isSpanish ? "Duración" : "Duration"}
                      </div>
                      <div className="text-slate-900 font-bold text-sm">{dest.duration}</div>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-4">
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">
                        <Star className="w-3.5 h-3.5" />
                        {isSpanish ? "Fechas de inicio" : "Start Dates"}
                      </div>
                      <div className="text-slate-900 font-bold text-sm">{dest.startDates}</div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-3 mb-7">
                    <span className="text-emerald-700 text-sm font-semibold">
                      ✅ {isSpanish ? "Abierto a:" : "Open to:"} {dest.for}
                    </span>
                  </div>

                  <Button asChild className="bg-slate-900 hover:bg-slate-800 text-white font-bold w-fit">
                    <a href="/apply">
                      {isSpanish ? `Solicita para ${dest.city}` : `Apply for ${dest.city}`} <ArrowRight className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-4xl rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-xs leading-relaxed text-slate-500">
            {isSpanish ? "Las experiencias de colocación, alojamiento, créditos académicos y apoyo para viajes o documentación dependen de la disponibilidad, de socios y de la elegibilidad individual. UOIA no garantiza visas, colocaciones ni transferencia de créditos; Admisiones confirma los detalles por escrito antes de la inscripción." : "Placement experiences, housing, academic credit, and travel or documentation support depend on availability, partners, and individual eligibility. UOIA does not guarantee visas, placements, or credit transfer; Admissions confirms details in writing before enrollment."}
          </p>
        </div>
      </section>

      {/* ── STUDENT LIFE GALLERY ─────────────────────────────────────────── */}
      <section className="border-y border-slate-100 bg-slate-50 py-24">
        <div className="container">
          <motion.div className="mx-auto mb-12 max-w-3xl text-center" variants={fadeInUp} initial="initial" whileInView="animate" viewport={{ once: true }}>
            <div className="mb-4 inline-flex items-center gap-2 text-indigo-600"><Images className="h-4 w-4" /><span className="text-sm font-bold uppercase tracking-widest">{galleryCopy.eyebrow}</span></div>
            <h2 className="text-4xl font-black text-slate-900 lg:text-5xl">{galleryCopy.titleLead}<span className="bg-gradient-to-r from-indigo-600 to-teal-600 bg-clip-text text-transparent">{galleryCopy.titleAccent}</span></h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-500">{galleryCopy.body}</p>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {travelGallery.map((photo, index) => {
              const caption = "captionEs" in photo && isSpanish ? photo.captionEs : photo.caption;
              return <motion.button key={photo.src} type="button" onClick={() => setActivePhotoIndex(index)} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(index, 8) * 0.06 }} whileHover={{ y: -4 }} className={`group relative overflow-hidden rounded-2xl bg-slate-900 text-left shadow-sm transition-shadow hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/40 ${index === 0 || index === 3 || index === 12 || index === 20 ? "md:col-span-2" : ""}`} aria-label={`${galleryCopy.viewLabel} ${caption}`}>
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="h-48 w-full bg-slate-950 object-contain object-center transition duration-500 group-hover:scale-[1.02] md:h-60" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white md:p-5"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-white/65">{galleryCopy.cardEyebrow}</p><p className="mt-1 font-black">{caption}</p></div><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-sm"><Maximize2 className="h-4 w-4" /></span></div>
              </motion.button>;
            })}
          </div>
        </div>
      </section>

      <Dialog open={activePhotoIndex !== null} onOpenChange={(open) => !open && setActivePhotoIndex(null)}>
        {activePhotoIndex !== null && (() => {
          const photo = travelGallery[activePhotoIndex];
          const caption = "captionEs" in photo && isSpanish ? photo.captionEs : photo.caption;
          const detail = "detailEs" in photo && isSpanish ? photo.detailEs : photo.detail;
          return <DialogContent className="max-w-4xl overflow-hidden border-0 bg-slate-950 p-0 text-white"><img src={photo.src} alt={photo.alt} className="max-h-[70vh] w-full object-contain object-center" /><DialogHeader className="p-6 text-left"><DialogTitle className="text-2xl font-black">{caption}</DialogTitle><DialogDescription className="text-sm leading-relaxed text-slate-300">{detail}</DialogDescription></DialogHeader></DialogContent>;
        })()}
      </Dialog>

      {/* ── ATHLETIC CONTINUITY PROOF ───────────────────────────────────── */}
      <AthleticsAbroadProof isSpanish={isSpanish} />

      {/* ── WHAT'S INCLUDED ──────────────────────────────────────────────── */}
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
              <Check className="w-4 h-4" />
              What's Included
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              Every Gap Year Includes{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Full Support
              </span>
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              You focus on growing. We handle the rest — from academic credit to housing, mentorship to language learning.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {programIncludes.map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="bg-white rounded-2xl p-7 shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-200 transition-all"
              >
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mb-5">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW TO APPLY ─────────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-indigo-600 uppercase text-sm font-bold tracking-widest mb-4">
              <GraduationCap className="w-4 h-4" />
              How to Apply
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4">
              6 Steps to Your{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Gap Year
              </span>
            </h2>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {timeline.map((step, i) => (
                <motion.div
                  key={i}
                  className="flex gap-5 items-start bg-slate-50 rounded-2xl p-6"
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-2xl flex items-center justify-center font-black text-sm flex-shrink-0">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">{step.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container">
          <motion.div
            className="bg-gradient-to-br from-[#0d1b3e] via-[#1a3a6e] to-[#0a2a5e] rounded-3xl p-16 text-center shadow-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute top-0 right-0 w-72 h-72 bg-yellow-400 rounded-full opacity-10 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-56 h-56 bg-cyan-400 rounded-full opacity-10 blur-3xl" />

            <div className="relative z-10">
              <div className="flex justify-center gap-4 text-4xl mb-6">
                🇺🇸 🇲🇽
              </div>
              <h2 className="text-4xl lg:text-5xl font-black text-white mb-5 leading-tight">
                Your Gap Year Starts{" "}
                <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  With One Application
                </span>
              </h2>
              <p className="text-white/75 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
                Dallas, Denver, or Mérida — wherever you choose, you will return home with new languages, real-world skills, lifelong friendships, and a UOIA Gap Year Certificate. Applications are open now for January, June, and September start dates.
              </p>

              <div className="flex flex-wrap justify-center gap-3 mb-10 text-white/80 text-sm font-semibold">
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-yellow-400" /> Dallas, TX</span>
                <span className="text-white/30">·</span>
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-yellow-400" /> Denver, CO</span>
                <span className="text-white/30">·</span>
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-yellow-400" /> Mérida, Yucatán</span>
              </div>

              <div className="flex flex-wrap justify-center gap-5 mb-6">
                <Button asChild size="lg" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-base shadow-lg shadow-yellow-500/30 px-8">
                  <a href="/apply">
                    Apply Now — Free Application <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
                <Button asChild size="lg" className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 font-bold text-base px-8">
                  <a href="/contact">
                    Talk to an Advisor
                  </a>
                </Button>
              </div>
              <p className="text-white/40 text-sm">Open to ages 15–25 · International & Mexican nationals welcome · 3, 6, or 12-month programs</p>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
