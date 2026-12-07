import { PARENT_STORIES, storyPath } from "@shared/parentStories";
import Footer from "@/components/Footer";
import CommunitySlideshow from "@/components/CommunitySlideshow";
import FirstWeekLearningProof from "@/components/FirstWeekLearningProof";
import HomeMerchSlider from "@/components/HomeMerchSlider";
import MicroAcademyPathways from "@/components/MicroAcademyPathways";
import ParentRecommendationsCarousel from "@/components/ParentRecommendationsCarousel";
import ParentStoriesFeature from "@/components/ParentStoriesFeature";
import { useLanguage } from "@/contexts/LanguageContext";
import NavBar from "@/components/NavBar";
import ProgramStats from "@/components/ProgramStats";
import SocialMediaHub from "@/components/SocialMediaHub";
import StudyTravelFeature from "@/components/StudyTravelFeature";
import UniversalOneOrigin from "@/components/UniversalOneOrigin";
import SkateboardAcademyFeature from "@/components/SkateboardAcademyFeature";
import UniForexCourseCard from "@/components/UniForexCourseCard";
import EdTechToolsFeature from "@/components/EdTechToolsFeature";
import UOIASeekerFeature from "@/components/UOIASeekerFeature";
import UniversityToursCarousel from "@/components/UniversityToursCarousel";
import VideoCarousel from "@/components/VideoCarousel";
import WorldschoolCommunityFeature from "@/components/WorldschoolCommunityFeature";
import { Button } from "@/components/ui/button";
import {
  ArrowRight, Globe, Zap, Leaf, Users, Tent, Sun, Snowflake, Dumbbell,
  ExternalLink, Calculator, BookOpen, PenTool, Keyboard, Languages,
  Cpu, Music, ChevronRight, Star, Award,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

// ─── Day in the Life schedule blocks ─────────────────────────────────────────
const dayScheduleEnglish = [
  {
    time: "8:00 – 8:20",
    subject: "Mathematics",
    icon: Calculator,
    color: "from-blue-500 to-indigo-600",
    lightBg: "bg-blue-50 border-blue-200",
    desc: "Adaptive AI math — arithmetic, algebra, geometry, problem-solving",
  },
  {
    time: "8:25 – 8:45",
    subject: "Reading & Comprehension",
    icon: BookOpen,
    color: "from-purple-500 to-pink-600",
    lightBg: "bg-purple-50 border-purple-200",
    desc: "AI-guided reading at your Lexile level with comprehension checks",
  },
  {
    time: "8:50 – 9:10",
    subject: "Typing & Keyboarding",
    icon: Keyboard,
    color: "from-orange-500 to-red-600",
    lightBg: "bg-orange-50 border-orange-200",
    desc: "Touch-typing mastery — from 20 WPM to 60+ WPM with accuracy drills",
  },
  {
    time: "9:15 – 9:35",
    subject: "Writing & Expression",
    icon: PenTool,
    color: "from-teal-500 to-emerald-600",
    lightBg: "bg-teal-50 border-teal-200",
    desc: "Creative writing, essays, journaling — AI feedback on structure & style",
  },
  {
    time: "9:40 – 10:00",
    subject: "Languages (Polyglot)",
    icon: Languages,
    color: "from-yellow-500 to-orange-600",
    lightBg: "bg-yellow-50 border-yellow-200",
    desc: "Spanish, English, or a 3rd language — powered by LIOTA Institute curriculum",
  },
];

// ─── Program cards ────────────────────────────────────────────────────────────
const programsEnglish = [
  {
    emoji: "🤖",
    title: "AI Academy",
    tag: "Flagship Program",
    tagColor: "bg-blue-100 text-blue-700 border-blue-200",
    color: "from-blue-500 to-indigo-600",
    cardBg: "bg-white border-blue-100 hover:border-blue-300",
    desc: "Pomodoro-based AI-powered learning for ages 5–18. Adaptive curriculum, real-world projects, and a structured 5-hour school day.",
    skills: ["Adaptive AI Curriculum", "Pomodoro Method", "STEAM Projects", "Coding & Robotics"],
    href: "/ai-academy",
  },
  {
    emoji: "🌍",
    title: "Polyglot Institute",
    tag: "LIOTA Partner",
    tagColor: "bg-yellow-100 text-yellow-700 border-yellow-200",
    color: "from-yellow-500 to-orange-500",
    cardBg: "bg-white border-yellow-100 hover:border-yellow-300",
    desc: "Master Spanish, English, French, or Mandarin using the Polyglot Magic curriculum. Become truly multilingual in 12 months.",
    skills: ["Spanish", "English", "French", "Magic Languages Key"],
    href: "/polyglot",
  },
  {
    emoji: "🏆",
    title: "Athletics & Leadership",
    tag: "Elite Sports",
    tagColor: "bg-red-100 text-red-700 border-red-200",
    color: "from-red-500 to-rose-600",
    cardBg: "bg-white border-red-100 hover:border-red-300",
    desc: "Football, basketball, track & field, and martial arts combined with leadership development and academic excellence.",
    skills: ["Football", "Basketball", "Track & Field", "Leadership"],
    href: "/athletics",
  },
  {
    emoji: "🎸",
    title: "Arts & Music",
    tag: "Creative Studio",
    tagColor: "bg-pink-100 text-pink-700 border-pink-200",
    color: "from-pink-500 to-purple-600",
    cardBg: "bg-white border-pink-100 hover:border-pink-300",
    desc: "Learn guitar, keyboard, drums, or vocals. Students form real bands, write original songs, and perform at school events.",
    skills: ["Guitar", "Keyboard", "Drums", "Songwriting"],
    href: "/ai-academy",
  },
  {
    emoji: "⛺",
    title: "Liota Camps",
    tag: "Partner Program",
    tagColor: "bg-amber-100 text-amber-700 border-amber-200",
    color: "from-amber-500 to-orange-500",
    cardBg: "bg-white border-amber-100 hover:border-amber-300",
    desc: "Summer & winter camps in Mérida, Yucatán. Art, STEM, sports, gaming & languages for ages 4–18. 10 years of unforgettable experiences.",
    skills: ["Summer Camp", "Winter Camp", "FTI Football Bowl", "Ages 4–18"],
    href: "https://liotacamps.com",
    external: true,
  },
  {
    emoji: "SK",
    title: "Skateboard Academy",
    tag: "NIIK Skate Partner",
    tagColor: "bg-orange-100 text-orange-800 border-orange-200",
    color: "from-orange-500 to-emerald-700",
    cardBg: "bg-white border-orange-100 hover:border-orange-300",
    desc: "Build balance, board skills, confidence, and creativity. Friday and Saturday classes in Conkal / Mérida welcome children from the public, from first-timers to developing riders.",
    skills: ["Friday & Saturday", "Open to the Public", "Board Skills", "Teamwork"],
    href: "/skateboard-academy",
  },
];

export default function Home() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const featuredStory = PARENT_STORIES[0];
  const homeCopy = isSpanish ? {
    campusBadge: "Campus global",
    campusBadgeSub: "Conectando mentes",
    aiBadge: "Con",
    aiPowered: "IA",
    philosophyLabel: "Nuestra filosofía",
    philosophyTitle: "Donde la naturaleza se encuentra con la tecnología",
    philosophyBody: "En UOIA, creemos en un futuro Solarpunk donde la tecnología está en armonía con el mundo natural. Nuestro currículo está diseñado para fomentar:",
    philosophyItems: [
      "Pensamiento crítico: resolver problemas del mundo real.",
      "Expresión creativa: el arte como catalizador de la innovación.",
      "Ciudadanía global: comprender nuestro mundo interconectado.",
    ],
    philosophyCta: "Conoce nuestra misión",
    gardenAlt: "Estudiantes aprendiendo al aire libre en el jardín del campus",
    communityTitle: "Comunidad global",
    communitySubtitle: "Estudiantes de 50+ países aprendiendo y creciendo juntos.",
    muralAlt: "Estudiantes de UOIA pintando juntos un mural lleno de color",
    storiesTitle: "Descubre UOIA en acción",
    storiesSubtitle: "Explora historias grabadas de la comunidad, la vida en el campus y los próximos pasos para tu familia.",
    enrollment: "Inscripciones abiertas para 2026",
    ctaTitle: "Comienza tu camino",
    ctaSubtitle: "Únete a miles de familias que han elegido Universal One International Academy para el futuro de sus hijos.",
    ctaApply: "Solicita admisión ahora",
    ctaContact: "Contáctanos",
  } : {
    campusBadge: "Global Campus",
    campusBadgeSub: "Connecting Minds",
    aiBadge: "AI",
    aiPowered: "Powered",
    philosophyLabel: "Our Philosophy",
    philosophyTitle: "Where Nature Meets Technology",
    philosophyBody: "At UOIA, we believe in a Solarpunk future where technology harmonizes with the natural world. Our curriculum is designed to foster:",
    philosophyItems: [
      "Critical Thinking: Solving real-world problems.",
      "Creative Expression: Art as a catalyst for innovation.",
      "Global Citizenship: Understanding our interconnected world.",
    ],
    philosophyCta: "Read Our Mission",
    gardenAlt: "Students learning outdoors in the campus garden",
    communityTitle: "Global Community",
    communitySubtitle: "Students from 50+ countries learning and growing together.",
    muralAlt: "UOIA students painting a colorful mural together",
    storiesTitle: "See UOIA in Motion",
    storiesSubtitle: "Explore recorded community stories, campus life, and the next steps for your family.",
    enrollment: "Enrolment Open for 2026",
    ctaTitle: "Begin Your Journey",
    ctaSubtitle: "Join thousands of families who have chosen Universal One International Academy for their children's future.",
    ctaApply: "Apply Now",
    ctaContact: "Contact Us",
  };
  const featuredCopy = isSpanish ? {
    badge: "Programa destacado", titleLead: "Conoce la", titleAccent: "Academia de IA", body: "Una ruta de aprendizaje enfocada que combina práctica adaptativa, acompañamiento y exploración STEAM práctica para desarrollar habilidades duraderas.",
    core: "Base adaptativa", coreText: "Práctica guiada en matemáticas, lectura, escritura, teclado e idiomas.", steam: "Estudio STEAM", steamText: "Tardes de programación, robótica, diseño, medios y más.", growth: "Crecimiento acompañado", growthText: "Educadores apoyan la reflexión, la colaboración y proyectos reales.", explore: "Explora la Academia de IA", apply: "Solicitar admisión", rhythm: "Tu ritmo de aprendizaje", points: ["Bloques de aprendizaje de 20 minutos", "Retroalimentación adaptada al progreso", "Optativas STEAM creativas y proyectos", "Una ruta equilibrada de 5 a 18 años"], full: "Conoce la experiencia completa de la Academia de IA",
  } : {
    badge: "Featured Program", titleLead: "Meet the", titleAccent: "AI Academy", body: "A focused learning pathway that combines adaptive core practice, coaching, and hands-on STEAM exploration—so students build durable skills and follow their curiosity.",
    core: "Adaptive Core", coreText: "Responsive practice in math, reading, writing, typing, and languages.", steam: "STEAM Studio", steamText: "Afternoons shaped by coding, robotics, design, media, and more.", growth: "Guided Growth", growthText: "Educators support reflection, collaboration, and real-world projects.", explore: "Explore AI Academy", apply: "Apply for Admission", rhythm: "Your learning rhythm", points: ["Focused 20-minute learning blocks", "Feedback that adapts to student progress", "Creative STEAM electives and project time", "A balanced path for ages 5–18"], full: "See the full AI Academy experience",
  };
  const positioningCopy = isSpanish ? {
    badgeLabels: ["Núcleo académico de 2 horas", "Idiomas todos los días", "Comunidad internacional"],
    heroLead: "La escuela debe avanzar", heroAccent: "al ritmo de tu hijo.", heroEnd: "No al ritmo de una multitud.",
    heroBody: "Dos horas de práctica académica con apoyo de IA y acompañamiento docente. Más espacio durante el día para idiomas, proyectos STEAM, creatividad y movimiento. En Universal One, el aprendizaje parte del nivel de tu hijo y se conecta con una comunidad internacional.",
    tour: "Agenda una visita al campus", explore: "Explora la Academia de IA", aiLabel: "Academia de IA", aiCore: "Núcleo académico de tecnología educativa de 2 horas",
    differenceLabel: "La diferencia de Universal One", differenceTitle: "De menos tiempo sentado a más aprendizaje con propósito.", differenceBody: "En lugar de tratar a todos los estudiantes de la misma manera, partimos de la pregunta más importante: ¿qué necesita tu hijo para crecer hoy?",
    pillars: [
      { title: "Progreso que puedes comprender", body: "Las familias tienen conversaciones frecuentes sobre fortalezas, prioridades y el siguiente paso de aprendizaje de su hijo." },
      { title: "Bloques académicos enfocados", body: "La práctica adaptativa, la retroalimentación y el acompañamiento ayudan a los estudiantes a concentrarse y construir bases sólidas." },
      { title: "Idiomas y comunidad todos los días", body: "Los estudiantes conviven con compañeros internacionales mientras integran idiomas, creatividad, colaboración y proyectos reales." },
    ],
    comparison: [
      { traditional: "Un ritmo único para toda una clase", uoia: "Una ruta que se ajusta al progreso, intereses y necesidades del estudiante" },
      { traditional: "Los idiomas se limitan a algunas clases", uoia: "La práctica lingüística se integra en la experiencia diaria y la comunidad" },
      { traditional: "Las familias esperan la siguiente evaluación", uoia: "Las familias conversan de forma continua sobre el desarrollo y los próximos pasos" },
    ],
    pathwayLabel: "Tu familia. Tu ruta.", pathwayTitle: "Una comunidad internacional, desde Mérida o donde estés.", pathwayBody: "Ya sea que quieras trasladarte a México para sumarte a la vida del campus o continuar una trayectoria de aprendizaje flexible en línea, UOIA te ayuda a construir un plan con propósito.",
    meridaTitle: "Únete a nosotros en Mérida", meridaBody: "Vive una experiencia escolar internacional con aprendizaje académico, idiomas diarios, STEAM y comunidad en Yucatán.", meridaCta: "Conoce el campus de Mérida",
    onlineTitle: "Conecta mediante aprendizaje flexible", onlineBody: "Mantén a tu hijo conectado con una comunidad internacional y una experiencia de aprendizaje guiada, aun cuando tu familia no pueda mudarse ahora.", onlineCta: "Habla con Admisiones",
  } : {
    badgeLabels: ["2-hour academic core", "Daily languages", "International community"],
    heroLead: "School should move", heroAccent: "at your child’s pace.", heroEnd: "Not at the pace of a crowd.",
    heroBody: "Two hours of AI-supported academic practice, guided by teachers. More room across the day for languages, STEAM projects, creativity, and movement. At Universal One, learning starts at your child’s level and connects them with an international community.",
    tour: "Schedule a campus tour", explore: "Explore AI Academy", aiLabel: "AI Academy", aiCore: "Focused 2-hour ed-tech academic core",
    differenceLabel: "The Universal One difference", differenceTitle: "Less time sitting. More time learning with purpose.", differenceBody: "Instead of treating every student the same, we begin with the question that matters most: what does your child need to grow today?",
    pillars: [
      { title: "Progress you can understand", body: "Families have regular conversations about their child’s strengths, priorities, and next learning steps." },
      { title: "Focused academic blocks", body: "Adaptive practice, feedback, and educator guidance help students concentrate and build strong foundations." },
      { title: "Languages and community every day", body: "Students learn alongside international peers while integrating languages, creativity, collaboration, and real projects." },
    ],
    comparison: [
      { traditional: "One pace for an entire classroom", uoia: "A pathway shaped by a student’s progress, interests, and needs" },
      { traditional: "Languages limited to occasional classes", uoia: "Language practice woven into daily learning and community" },
      { traditional: "Families wait for the next report", uoia: "Families have ongoing conversations about growth and next steps" },
    ],
    pathwayLabel: "Your family. Your pathway.", pathwayTitle: "An international community—from Mérida or from where you are.", pathwayBody: "Whether you want to relocate to Mexico and join campus life or continue a flexible online learning path, UOIA can help your family build a purposeful plan.",
    meridaTitle: "Join us in Mérida", meridaBody: "Experience an international school community with focused academics, daily languages, STEAM, and campus life in Yucatán.", meridaCta: "Explore the Mérida campus",
    onlineTitle: "Connect through flexible learning", onlineBody: "Keep your child connected to an international community and guided learning experience, even when relocation is not the right step yet.", onlineCta: "Talk with Admissions",
  };
  const daySchedule = isSpanish ? [
    { time: "8:00 – 8:20", subject: "Matemáticas", icon: Calculator, color: "from-blue-500 to-indigo-600", lightBg: "bg-blue-50 border-blue-200", desc: "Matemáticas adaptativas con IA: aritmética, álgebra, geometría y resolución de problemas" },
    { time: "8:25 – 8:45", subject: "Lectura y comprensión", icon: BookOpen, color: "from-purple-500 to-pink-600", lightBg: "bg-purple-50 border-purple-200", desc: "Lectura guiada con IA a tu nivel Lexile, con ejercicios de comprensión" },
    { time: "8:50 – 9:10", subject: "Mecanografía y teclado", icon: Keyboard, color: "from-orange-500 to-red-600", lightBg: "bg-orange-50 border-orange-200", desc: "Domina la mecanografía sin mirar el teclado: de 20 WPM a 60+ WPM, con ejercicios de precisión" },
    { time: "9:15 – 9:35", subject: "Escritura y expresión", icon: PenTool, color: "from-teal-500 to-emerald-600", lightBg: "bg-teal-50 border-teal-200", desc: "Escritura creativa, ensayos y diarios, con retroalimentación de IA sobre estructura y estilo" },
    { time: "9:40 – 10:00", subject: "Idiomas (Políglota)", icon: Languages, color: "from-yellow-500 to-orange-600", lightBg: "bg-yellow-50 border-yellow-200", desc: "Español, inglés o un tercer idioma, con el currículo de LIOTA Institute" },
  ] : dayScheduleEnglish;
  const programs = isSpanish ? [
    { emoji: "🤖", title: "Academia de IA", tag: "Programa insignia", tagColor: "bg-blue-100 text-blue-700 border-blue-200", color: "from-blue-500 to-indigo-600", cardBg: "bg-white border-blue-100 hover:border-blue-300", desc: "Aprendizaje con IA basado en el método Pomodoro para edades de 5 a 18 años. Currículo adaptativo, proyectos reales y una jornada escolar estructurada de 5 horas.", skills: ["Currículo de IA adaptativa", "Método Pomodoro", "Proyectos STEAM", "Programación y robótica"], href: "/ai-academy" },
    { emoji: "🌍", title: "Instituto Políglota", tag: "Socio LIOTA", tagColor: "bg-yellow-100 text-yellow-700 border-yellow-200", color: "from-yellow-500 to-orange-500", cardBg: "bg-white border-yellow-100 hover:border-yellow-300", desc: "Domina español, inglés, francés o mandarín con el currículo Polyglot Magic. Conviértete en una persona verdaderamente multilingüe en 12 meses.", skills: ["Español", "Inglés", "Francés", "Magic Languages Key"], href: "/polyglot" },
    { emoji: "🏆", title: "Deportes y liderazgo", tag: "Deportes de alto nivel", tagColor: "bg-red-100 text-red-700 border-red-200", color: "from-red-500 to-rose-600", cardBg: "bg-white border-red-100 hover:border-red-300", desc: "Fútbol americano, baloncesto, atletismo y artes marciales junto con desarrollo del liderazgo y excelencia académica.", skills: ["Fútbol americano", "Baloncesto", "Atletismo", "Liderazgo"], href: "/athletics" },
    { emoji: "🎸", title: "Artes y música", tag: "Estudio creativo", tagColor: "bg-pink-100 text-pink-700 border-pink-200", color: "from-pink-500 to-purple-600", cardBg: "bg-white border-pink-100 hover:border-pink-300", desc: "Aprende guitarra, teclado, batería o canto. Los estudiantes forman bandas reales, escriben canciones originales y se presentan en eventos escolares.", skills: ["Guitarra", "Teclado", "Batería", "Composición"], href: "/ai-academy" },
    { emoji: "⛺", title: "Liota Camps", tag: "Programa asociado", tagColor: "bg-amber-100 text-amber-700 border-amber-200", color: "from-amber-500 to-orange-500", cardBg: "bg-white border-amber-100 hover:border-amber-300", desc: "Campamentos de verano e invierno en Mérida, Yucatán, con arte, STEM, deportes, videojuegos e idiomas para edades de 4 a 18 años. 10 años de experiencias inolvidables.", skills: ["Campamento de verano", "Campamento de invierno", "FTI Football Bowl", "Edades 4–18"], href: "https://liotacamps.com", external: true },
    { emoji: "SK", title: "Academia de Skate", tag: "En alianza con NIIK Skate", tagColor: "bg-orange-100 text-orange-800 border-orange-200", color: "from-orange-500 to-emerald-700", cardBg: "bg-white border-orange-100 hover:border-orange-300", desc: "Equilibrio, técnica, confianza y creatividad sobre la tabla. Clases de viernes y sábados en Conkal / Mérida para niños del público, desde principiantes hasta quienes ya practican.", skills: ["Viernes y sábados", "Abierto al público", "Técnica de skate", "Trabajo en equipo"], href: "/skateboard-academy" },
  ] : programsEnglish;
  const dayCopy = isSpanish ? {
    label: "Un día en la vida en UOIA", lead: "La mañana de tu hijo,", accent: "reinventada", body: "La Academia de IA, basada en el método Pomodoro, combina cinco sesiones enfocadas de 20 minutos cada mañana: adaptativas, dinámicas y con propósito.", session: "Sesión", electives: "Optativas de talleres STEAM", electiveBody: "Negocios y finanzas · Música y banda · Ajedrez · Robótica · Deportes · Artes visuales: los estudiantes eligen sus intereses.", fullSchedule: "Ver el horario completo",
    programsLabel: "Nuestros programas", programsLead: "Encuentra tu", programsAccent: "camino ideal", programsBody: "Explora programas académicos, idiomas, creatividad y deporte según los intereses de tu hijo, con opciones de fin de semana abiertas a nuestra comunidad.", learnMore: "Conoce más", visitCamps: "Visita liotacamps.com", apply: "Solicita admisión a cualquier programa",
  } : {
    label: "A Day in the Life at UOIA", lead: "Your Child's Morning,", accent: "Reimagined", body: "Our Pomodoro-based AI Academy runs five focused 20-minute sessions every morning — each one adaptive, engaging, and purposeful.", session: "Session", electives: "STEAM Workshop Electives", electiveBody: "Business & Finance · Music & Band · Chess · Robotics · Athletics · Visual Arts — students choose their passion.", fullSchedule: "See Full Schedule",
    programsLabel: "Our Programs", programsLead: "Find Your", programsAccent: "Perfect Path", programsBody: "Explore academics, languages, creativity, and sport around your child's interests, including weekend opportunities open to our wider community.", learnMore: "Learn more", visitCamps: "Visit liotacamps.com", apply: "Apply to Any Program",
  };

  return (
    <MotionConfig reducedMotion="user"><div className="public-home w-full bg-white">
      <NavBar />

      <main id="main-content" onClick={event => {
        const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        if (!anchor) return;
        const target = document.getElementById(anchor.hash.slice(1));
        if (target instanceof HTMLDetailsElement) target.open = true;
        let parent = target?.parentElement;
        while (parent) {
          if (parent instanceof HTMLDetailsElement) parent.open = true;
          parent = parent.parentElement;
        }
      }}>
      {/* Image-first editorial hero — original community media, native copy. */}
      <section className="homepage-editorial-hero" aria-labelledby="homepage-hero-title">
        <div className="container relative z-10">
          <div className="homepage-hero-layout">
            <div className="homepage-hero-copy">
              <p className="homepage-hero-kicker">{isSpanish ? "UNA MICROACADEMIA. UN MUNDO DE POSIBILIDADES." : "A MICRO ACADEMY. A WORLD OF POSSIBILITY."}</p>
              <div className="homepage-hero-badges">
                {positioningCopy.badgeLabels.map(label => <span key={label} className="homepage-hero-badge">{label}</span>)}
              </div>
              <h1 id="homepage-hero-title" className="homepage-hero-heading">
                {positioningCopy.heroLead}{" "}
                <span className="homepage-hero-heading-accent">{positioningCopy.heroAccent}</span>
                <span className="homepage-hero-heading-end">{positioningCopy.heroEnd}</span>
              </h1>
              <p className="homepage-hero-body">{positioningCopy.heroBody}</p>
              <div className="homepage-hero-cta">
                <a href="/apply">{isSpanish ? "Conoce Admisiones" : "Explore admissions"}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
                <a href="#programs">{isSpanish ? "Conoce nuestros programas" : "Explore programs"}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
              </div>
              <a href="#academic-highlights" className="public-text-link">{isSpanish ? "Cómo aprovechamos las 2 horas y qué muestran los datos" : "How we use two hours—and what the data shows"}<ArrowRight aria-hidden="true" className="ml-2 h-4 w-4 shrink-0" /></a>
              <div className="homepage-hero-facts">
                {[
                  { number: isSpanish ? "IA" : "AI", label: isSpanish ? "Apoyo adaptativo" : "Adaptive support" },
                  { number: "ES / EN", label: isSpanish ? "Enfoque bilingüe" : "Bilingual focus" },
                  { number: "S.T.E.A.M.", label: isSpanish ? "Aprendizaje práctico" : "Hands-on learning" },
                  { number: "1:1", label: isSpanish ? "Revisión individual" : "Individual review" },
                ].map(stat => <div key={stat.number} className="min-w-0"><span className="homepage-hero-fact-value">{stat.number}</span><span className="homepage-hero-fact-label">{stat.label}</span></div>)}
              </div>
            </div>
            <div className="homepage-hero-media">
              <CommunitySlideshow isSpanish={isSpanish} />
              <a href="/media" className="public-gallery-link">{isSpanish ? "Explora la galería completa y los videos" : "Explore the full photo and video gallery"}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
      </section>

      {/* Core academic proof stays visible, rather than hidden behind an accordion. */}
      <div id="academic-highlights" lang={language} translate="no" className="notranslate scroll-mt-24">
        <ProgramStats />
        <FirstWeekLearningProof isSpanish={isSpanish} compact />
      </div>
      <section id="programs" className="public-home-section public-program-choice" aria-labelledby="program-choice-title">
        <div className="container">
          <p className="public-eyebrow">{isSpanish ? "Elige por dónde empezar" : "Choose where to begin"}</p>
          <h2 id="program-choice-title">{isSpanish ? "Aprendizaje que parte de tu hijo." : "Learning that starts with your child."}</h2>
          <p>{isSpanish ? "Conoce las rutas principales y confirma con Admisiones cuál se adapta a los intereses y necesidades de tu familia." : "Explore the main pathways, then talk with Admissions about what fits your family’s interests and needs."}</p>
          <div className="public-choice-grid">{[
            { title: isSpanish ? "Academia de IA" : "AI Academy", body: isSpanish ? "Práctica académica adaptativa, acompañamiento humano y proyectos STEAM de 5 a 18 años." : "Adaptive academic practice, human guidance, and STEAM projects for ages 5–18.", href: "/ai-academy" },
            { title: isSpanish ? "Idiomas y LIOTA" : "Languages & LIOTA", body: isSpanish ? "Explora el aprendizaje de idiomas y nuestra colaboración con LIOTA." : "Explore language learning and our LIOTA partnership.", href: "/polyglot" },
            { title: isSpanish ? "Deporte y creatividad" : "Sport & creativity", body: isSpanish ? "Conoce las opciones deportivas y las optativas STEAM que complementan el aprendizaje." : "Discover athletics and STEAM electives that complement academic learning.", href: "/athletics" },
          ].map(item => <a key={item.href} href={item.href} className="public-choice-card"><h3>{item.title}</h3><p>{item.body}</p><span>{isSpanish ? "Conoce la ruta" : "Explore the pathway"}<ArrowRight aria-hidden="true" className="h-4 w-4" /></span></a>)}</div>
          <a href="#learning-details" className="public-text-link">{isSpanish ? "Ver todos los programas, el horario y las herramientas" : "See all programs, the daily rhythm, and learning tools"}</a>
        </div>
      </section>

      <section id="campuses" className="public-home-section public-campus-choice" aria-labelledby="campus-choice-title"><div className="container">
        <p className="public-eyebrow">{isSpanish ? "Nuestros campus" : "Our campuses"}</p>
        <h2 id="campus-choice-title">{isSpanish ? "Mérida o Denver. Un siguiente paso con orientación." : "Mérida or Denver. A guided next step."}</h2>
        <div className="public-campus-grid">
          <article id="campus-merida" className="public-campus-card"><h3>Mérida</h3><p>Conkal, Yucatán, {isSpanish ? "México" : "Mexico"}</p><p>{isSpanish ? "Conoce el aprendizaje, los idiomas y la vida de nuestra comunidad en Yucatán." : "Explore learning, languages, and community life in Yucatán."}</p><a href="/schedule-visit">{isSpanish ? "Solicita una visita a Mérida" : "Request a Mérida visit"}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a></article>
          <article id="campus-denver" className="public-campus-card"><h3>Denver</h3><p>Colorado, {isSpanish ? "EE. UU." : "USA"}</p><p>{isSpanish ? "Consulta con Admisiones las opciones, los requisitos y la disponibilidad en Denver." : "Ask Admissions about Denver options, requirements, and availability."}</p><a href="/contact">{isSpanish ? "Pregunta por Denver" : "Ask about Denver"}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a></article>
        </div>
        <a href="#campus-experiences" className="public-text-link">{isSpanish ? "Conoce más sobre campus, comunidad y experiencias" : "More campus, community, and travel experiences"}</a>
      </div></section>

      <section id="admissions-steps" className="public-home-section" aria-labelledby="admissions-steps-title"><div className="container">
        <p className="public-eyebrow">{isSpanish ? "Admisiones, paso a paso" : "Admissions, step by step"}</p>
        <h2 id="admissions-steps-title">{isSpanish ? "Empieza con preguntas, no con un compromiso." : "Start with questions, not a commitment."}</h2>
        <ol className="public-admissions-steps">
          <li><span>1</span><div><h3>{isSpanish ? "Explora y elige" : "Explore and choose"}</h3><p>{isSpanish ? "Revisa programas y campus. Si necesitas orientación, habla con Admisiones." : "Review programs and campuses. Ask Admissions if you need help choosing."}</p></div></li>
          <li><span>2</span><div><h3>{isSpanish ? "Conversa o solicita admisión" : "Talk or apply"}</h3><p>{isSpanish ? "Una visita o consulta es opcional. También puedes iniciar tu solicitud directamente." : "A visit or consultation is optional. You can also start your application directly."}</p><a href="/schedule-visit">{isSpanish ? "Solicitar una visita" : "Request a visit"}</a></div></li>
          <li><span>3</span><div><h3>{isSpanish ? "Revisión y próximos pasos" : "Review and next steps"}</h3><p>{isSpanish ? "Admisiones revisa tu solicitud y te orienta sobre los requisitos y la verificación de la inscripción." : "Admissions reviews your application and guides you through requirements and verified enrollment."}</p></div></li>
        </ol>
        <p className="public-visit-caveat">{isSpanish ? "Una solicitud de visita no es una cita confirmada. Admisiones confirmará la disponibilidad." : "A visit request is not a confirmed appointment. Admissions will confirm availability."}</p>
        <div className="public-journey-actions"><a className="public-nav-admissions" href="/apply">{isSpanish ? "Conoce Admisiones" : "Explore admissions"}</a><a href="/portal">{isSpanish ? "¿Ya enviaste tu solicitud? Consulta su estado" : "Already applied? Check application status"}</a></div>
      </div></section>

      <section className="public-home-section public-featured-proof" aria-labelledby="featured-proof-title"><div className="container">
        <p className="public-eyebrow">{isSpanish ? "Una familia, en sus propias palabras" : "One family, in their own words"}</p>
        <div className="public-featured-story"><a href={storyPath(featuredStory.slug)} aria-label={featuredStory.title[language]}><img src={featuredStory.poster} width={featuredStory.posterWidth} height={featuredStory.posterHeight} loading="lazy" decoding="async" alt={featuredStory.posterAlt[language]} /></a><div>
          <h2 id="featured-proof-title">{featuredStory.title[language]}</h2><blockquote>{isSpanish ? featuredStory.quoteEs : featuredStory.quoteEn}</blockquote><p>{featuredStory.parent} · {featuredStory.role[language]}</p>
          <p className="public-proof-note">{isSpanish ? "Entrevista original en español. Experiencia personal, no garantía de resultados." : "Original interview in Spanish. A personal experience, not a guarantee of results."}</p>
          <a href={storyPath(featuredStory.slug)} className="public-text-link">{isSpanish ? "Ver la entrevista completa" : "Watch the full interview"}</a>
          <a href="/parent-stories" className="public-text-link">{isSpanish ? "Ver las cuatro historias de familias" : "Explore all four parent stories"}</a>
        </div></div>
        <div className="public-proof-links"><a href="/academy-data">{isSpanish ? "Consulta los reportes académicos públicos" : "Explore the public academic reports"}</a><a href="#community-stories">{isSpanish ? "Todas las recomendaciones, entrevistas y videos" : "All recommendations, interviews, and videos"}</a></div>
      </div></section>

      <section className="public-home-section public-faq" aria-labelledby="home-faq-title"><div className="container">
        <p className="public-eyebrow">{isSpanish ? "Para tu familia" : "For your family"}</p><h2 id="home-faq-title">{isSpanish ? "Preguntas frecuentes" : "Frequently asked questions"}</h2>
        {[
          { q: isSpanish ? "¿Necesito visitar el campus antes de solicitar admisión?" : "Do we need to visit before applying?", a: isSpanish ? "No. La visita o consulta es opcional. Puedes explorar las opciones e iniciar tu solicitud directamente." : "No. A visit or consultation is optional. You can explore the options and start your application directly.", href: "/apply", action: isSpanish ? "Conoce Admisiones" : "Explore admissions" },
          { q: isSpanish ? "¿Dónde puedo consultar colegiaturas y becas?" : "Where can I explore tuition and scholarships?", a: isSpanish ? "Consulta las opciones por campus y programa en Admisiones. Los importes se muestran solo cuando eliges verlos; confirma los requisitos y las cuotas aplicables con la academia." : "Explore campus and program options in Admissions. Amounts appear only when you choose to view them; confirm requirements and applicable fees with the academy.", href: "/apply#tuition", action: isSpanish ? "Ver opciones de colegiatura y cuotas" : "View tuition and fee options" },
          { q: isSpanish ? "¿Cómo consulto el estado de mi solicitud?" : "How do I check my application?", a: isSpanish ? "El portal de solicitudes da seguimiento a Admisiones. Es distinto del panel de cursos para estudiantes inscritos." : "The application portal tracks admissions. It is separate from the course dashboard for enrolled students.", href: "/portal", action: isSpanish ? "Consultar mi solicitud" : "Check application status" },
          { q: isSpanish ? "¿Ya somos parte de la comunidad?" : "Already part of the community?", a: isSpanish ? "En Familias actuales encontrarás cursos, recursos, votación estudiantil y acceso con código escolar a Typebridge, StarNet Quest y Amoxcalli." : "Existing families can find courses, resources, student voting, and school-code access to Typebridge, StarNet Quest, and Amoxcalli.", href: "#existing-families", action: isSpanish ? "Ir a Familias actuales" : "Go to Existing families" },
        ].map(item => <details key={item.href}><summary>{item.q}</summary><div><p>{item.a}</p><a href={item.href}>{item.action}</a></div></details>)}
      </div></section>

      <section className="public-home-section public-in-depth" aria-labelledby="home-depth-title"><div className="container"><p className="public-eyebrow">{isSpanish ? "Explora a tu ritmo" : "Explore at your own pace"}</p><h2 id="home-depth-title">{isSpanish ? "Más de Universal One" : "More of Universal One"}</h2><p>{isSpanish ? "Abre los temas que te interesen: conservamos aquí nuestros programas, evidencia, testimonios y galerías completos." : "Open the topics that interest you: our full programs, evidence, testimonials, and galleries are all here."}</p></div>
      <details className="public-home-expander" id="academic-evidence"><summary>{isSpanish ? "Informe completo de septiembre y contexto de los datos" : "Full September report and reporting context"}</summary><div>
      {/* The full monthly board supplements the always-visible annual and September highlights above. */}
      <FirstWeekLearningProof isSpanish={isSpanish} />

      </div></details>
      <details className="public-home-expander" id="learning-details"><summary>{isSpanish ? "Todos los programas, horarios y herramientas" : "All programs, schedules, and learning tools"}</summary><div>
      {/* ═══════════════════════════════════════════════════════════════════════
          DAY IN THE LIFE — Pomodoro schedule preview
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-36 bg-white overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-300 to-transparent" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-50 rounded-full blur-3xl -mr-48 -mt-48" />

        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-100 border border-teal-200 text-teal-700 text-sm font-semibold mb-6">
              <Zap className="w-4 h-4" />
              {dayCopy.label}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              {dayCopy.lead}{" "}
              <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
                {dayCopy.accent}
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {dayCopy.body}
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
                className={`relative rounded-2xl overflow-hidden border-2 p-5 group cursor-default ${block.lightBg}`}
              >
                {/* Gradient top bar */}
                <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${block.color}`} />

                <div className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-3">
                  {dayCopy.session} {idx + 1}
                </div>

                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${block.color} flex items-center justify-center mb-3 shadow-md`}>
                  <block.icon className="w-5 h-5 text-white" />
                </div>

                <div className="text-xs font-mono text-gray-400 mb-1">{block.time}</div>
                <h3 className="text-sm font-black text-gray-900 mb-2 leading-tight">{block.subject}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{block.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Afternoon teaser */}
          <motion.div
            className="rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 border-2 border-teal-200 p-6 flex flex-col md:flex-row items-center justify-between gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div>
              <div className="text-xs text-teal-600 font-bold uppercase tracking-widest mb-1">10:00 AM – 1:00 PM</div>
              <h3 className="text-lg font-black text-gray-900 mb-1">{dayCopy.electives}</h3>
              <p className="text-gray-600 text-sm">
                {dayCopy.electiveBody}
              </p>
            </div>
            <Button
              asChild
              className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold shrink-0 shadow-md"
            >
              <a href="/ai-academy">
                {dayCopy.fullSchedule} <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </motion.div>
          <div id="student-financial-literacy" className="mt-6 scroll-mt-24">
            <UniForexCourseCard isSpanish={isSpanish} />
          </div>
        </div>
      </section>

      <EdTechToolsFeature isSpanish={isSpanish} />

      {/* ═══════════════════════════════════════════════════════════════════════
          PROGRAM CARDS
      ═══════════════════════════════════════════════════════════════════════ */}
      <section id="all-programs" className="relative scroll-mt-24 py-24 lg:py-36 bg-gradient-to-b from-teal-50 to-white overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-100 to-transparent rounded-full opacity-60 blur-3xl -mr-48 -mt-48" />

        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 border border-purple-200 text-purple-700 text-sm font-semibold mb-6">
              <Star className="w-4 h-4" />
              {dayCopy.programsLabel}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              {dayCopy.programsLead}{" "}
              <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                {dayCopy.programsAccent}
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {dayCopy.programsBody}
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
                className={`group block rounded-2xl border-2 p-6 transition-all duration-300 cursor-pointer relative overflow-hidden shadow-sm hover:shadow-xl ${prog.cardBg}`}
              >
                {/* Top gradient accent */}
                <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${prog.color}`} />

                {/* Icon + tag row */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${prog.color} flex items-center justify-center shadow-md text-xl`}>
                    {prog.emoji}
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${prog.tagColor}`}>
                    {prog.tag}
                  </span>
                </div>

                <h3 className="text-xl font-black text-gray-900 mb-2">{prog.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-5">{prog.desc}</p>

                {/* Skills chips */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {prog.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* CTA link */}
                <div className="flex items-center gap-1.5 text-sm font-bold text-gray-400 group-hover:text-teal-600 transition-colors">
                  {prog.external ? (
                    <>{dayCopy.visitCamps} <ExternalLink className="w-4 h-4" /></>
                  ) : (
                    <>{dayCopy.learnMore} <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </div>
              </motion.a>
            ))}
          </motion.div>

          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-bold px-10 shadow-lg"
            >
              <a href="/apply">
                {dayCopy.apply} <ArrowRight className="w-5 h-5 ml-2" />
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      </div></details>
      <details className="public-home-expander" id="community-stories"><summary>{isSpanish ? "Todas las historias, recomendaciones y videos" : "All parent stories, recommendations, and videos"}</summary><div>
      {/* Recorded family and community recommendations reinforce the program decision before supporting experiences. */}
      <ParentStoriesFeature />
      <ParentRecommendationsCarousel isSpanish={isSpanish} />
      <VideoCarousel />
      </div></details>
      <details className="public-home-expander" id="campus-experiences"><summary>{isSpanish ? "Campus, deporte, comunidad y experiencias internacionales" : "Campuses, sport, community, and international experiences"}</summary><div>

      {/* Public weekend skating follows the core program decision and community recommendations. */}
      <SkateboardAcademyFeature isSpanish={isSpanish} />

      {/* Our eco-community pathway connects families with the proposed Conkal Worldschool Hub. */}
      <WorldschoolCommunityFeature isSpanish={isSpanish} />

      {/* Premium study-travel feature follows the academic proof for early discovery. */}
      <StudyTravelFeature isSpanish={isSpanish} />

      {/* ═══════════════════════════════════════════════════════════════════════
          VIDEO CAROUSEL — student & director testimonials
      ═══════════════════════════════════════════════════════════════════════ */}
      </div></details>
      <details className="public-home-expander" id="our-approach"><summary>{isSpanish ? "Nuestro enfoque, historia y vida en la academia" : "Our approach, story, and academy life"}</summary><div>
      {/* Future-ready family positioning */}
      <section id="family-pathways" className="relative overflow-hidden bg-slate-950 py-24 lg:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(20,184,166,0.22),transparent_30%),radial-gradient(circle_at_88%_75%,rgba(168,85,247,0.18),transparent_28%)]" />
        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }} className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-teal-300">{positioningCopy.differenceLabel}</p>
            <h2 className="mt-5 text-4xl font-black leading-tight text-white lg:text-6xl">{positioningCopy.differenceTitle}</h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">{positioningCopy.differenceBody}</p>
          </motion.div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {positioningCopy.pillars.map((pillar, index) => {
              const Icon = [Users, Cpu, Languages][index];
              return <motion.div key={pillar.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-400/15 text-teal-200"><Icon className="h-6 w-6" /></div>
                <h3 className="mt-6 text-xl font-black text-white">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{pillar.body}</p>
              </motion.div>;
            })}
          </div>

          <div className="mt-14 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045]">
            <div className="grid border-b border-white/10 bg-white/[0.06] px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-300 sm:grid-cols-2 sm:px-8">
              <span>{isSpanish ? "Modelo escolar tradicional" : "Traditional school model"}</span>
              <span className="mt-2 text-teal-300 sm:mt-0">{isSpanish ? "El enfoque de Universal One" : "The Universal One approach"}</span>
            </div>
            {positioningCopy.comparison.map((row) => <div key={row.traditional} className="grid gap-2 border-b border-white/10 px-6 py-5 last:border-0 sm:grid-cols-2 sm:gap-8 sm:px-8"><p className="text-sm leading-relaxed text-slate-400">{row.traditional}</p><p className="text-sm font-semibold leading-relaxed text-white">{row.uoia}</p></div>)}
          </div>
        </div>
      </section>

      <UniversityToursCarousel />

      <HomeMerchSlider isSpanish={isSpanish} />

      {/* Campus and flexible learning pathways */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-violet-50 py-24 lg:py-32">
        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-teal-700">{positioningCopy.pathwayLabel}</p>
            <h2 className="mt-5 text-4xl font-black leading-tight text-slate-900 lg:text-5xl">{positioningCopy.pathwayTitle}</h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">{positioningCopy.pathwayBody}</p>
          </motion.div>
          <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
            <motion.div initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-3xl border border-teal-200 bg-white p-8 shadow-xl shadow-teal-950/5">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-100 text-2xl">🌿</div>
              <h3 className="mt-6 text-2xl font-black text-slate-900">{positioningCopy.meridaTitle}</h3>
              <p className="mt-3 min-h-20 text-sm leading-relaxed text-slate-600">{positioningCopy.meridaBody}</p>
              <Button asChild className="mt-7 bg-teal-600 font-bold hover:bg-teal-700"><a href="/schedule-visit">{positioningCopy.meridaCta} <ArrowRight className="ml-2 h-4 w-4" /></a></Button>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-3xl border border-violet-200 bg-white p-8 shadow-xl shadow-violet-950/5">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-2xl">🌐</div>
              <h3 className="mt-6 text-2xl font-black text-slate-900">{positioningCopy.onlineTitle}</h3>
              <p className="mt-3 min-h-20 text-sm leading-relaxed text-slate-600">{positioningCopy.onlineBody}</p>
              <Button asChild variant="outline" className="mt-7 border-violet-300 text-violet-800 hover:bg-violet-50"><a href="/contact">{positioningCopy.onlineCta} <ArrowRight className="ml-2 h-4 w-4" /></a></Button>
            </motion.div>
          </div>
        </div>
      </section>

      <UniversalOneOrigin isSpanish={isSpanish} />

      <UOIASeekerFeature isSpanish={isSpanish} />

      {/* ═══════════════════════════════════════════════════════════════════════
          FEATURED AI ACADEMY
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 py-24 lg:py-32">
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.35)_1px,transparent_0)] [background-size:26px_26px]" />
        <div className="absolute -right-20 top-0 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="container relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
            <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-sm font-bold text-amber-200"><Star className="h-4 w-4 fill-current" /> {featuredCopy.badge}</div>
              <h2 className="max-w-2xl text-4xl font-black leading-tight text-white lg:text-6xl">{featuredCopy.titleLead} <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">{featuredCopy.titleAccent}</span></h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{featuredCopy.body}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Cpu, title: featuredCopy.core, text: featuredCopy.coreText },
                  { icon: Zap, title: featuredCopy.steam, text: featuredCopy.steamText },
                  { icon: Users, title: featuredCopy.growth, text: featuredCopy.growthText },
                ].map((item) => <div key={item.title} className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur-sm"><item.icon className="h-5 w-5 text-teal-300" /><h3 className="mt-3 text-sm font-black text-white">{item.title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-400">{item.text}</p></div>)}
              </div>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Button asChild size="lg" className="bg-teal-400 px-7 font-black text-slate-950 hover:bg-teal-300"><a href="/ai-academy">{featuredCopy.explore} <ArrowRight className="ml-2 h-4 w-4" /></a></Button><Button asChild size="lg" variant="outline" className="border-white/30 bg-white/5 px-7 font-bold text-white hover:bg-white/15 hover:text-white"><a href="/apply">{featuredCopy.apply}</a></Button></div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.55, delay: 0.1 }} className="relative">
              <div className="rounded-[2rem] border border-teal-300/25 bg-gradient-to-br from-teal-300/15 via-slate-900 to-indigo-500/20 p-6 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">{positioningCopy.aiLabel}</p><p className="mt-1 text-xl font-black text-white">{featuredCopy.rhythm}</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 shadow-lg shadow-teal-500/20"><Cpu className="h-6 w-6 text-slate-950" /></div></div>
                <div className="mt-6 space-y-3">{featuredCopy.points.map((point, index) => <div key={point} className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/30 px-4 py-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-teal-400/15 text-xs font-black text-teal-200">{index + 1}</span><span className="text-sm font-medium text-slate-200">{point}</span></div>)}</div>
                <a href="/ai-academy" className="mt-6 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-black text-slate-900 transition hover:bg-teal-50">{featuredCopy.full} <ChevronRight className="h-4 w-4" /></a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <SocialMediaHub isSpanish={isSpanish} />

      {/* The micro-academy pathways show where students learn, camp, play, and graduate after the model proof. */}
      <MicroAcademyPathways isSpanish={isSpanish} />

      {/* ═══════════════════════════════════════════════════════════════════════
          PHILOSOPHY
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-b from-white to-teal-50 overflow-hidden">
        <div className="container relative z-10">
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeInUp} className="order-2 lg:order-1">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="/manus-storage/uoia_playground_nature_b2a3c2ae.webp"
                  alt={homeCopy.gardenAlt}
                  loading="lazy" decoding="async"
                  className="w-full h-auto"
                />
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="order-1 lg:order-2">
              <div className="text-teal-600 uppercase text-sm font-bold tracking-widest mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                {homeCopy.philosophyLabel}
              </div>
              <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight text-gray-900">
                {homeCopy.philosophyTitle}
              </h2>
              <p className="text-lg text-gray-700 mb-8 leading-relaxed font-medium">
                {homeCopy.philosophyBody}
              </p>

              <ul className="space-y-4 mb-8">
                {[
                  { icon: Zap, text: homeCopy.philosophyItems[0] },
                  { icon: Leaf, text: homeCopy.philosophyItems[1] },
                  { icon: Globe, text: homeCopy.philosophyItems[2] },
                ].map((item, idx) => (
                  <motion.li
                    key={idx}
                    className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100"
                    whileHover={{ scale: 1.02, x: 8 }}
                  >
                    <item.icon className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-900 font-semibold">{item.text}</span>
                  </motion.li>
                ))}
              </ul>

              <Button
                asChild
                className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold"
              >
                <a href="https://universaloneacademy.com/about" target="_blank" rel="noopener noreferrer">
                  {homeCopy.philosophyCta} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          COMMUNITY IMAGE
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-32 bg-white overflow-hidden">
        <div className="container relative z-10">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              {homeCopy.communityTitle}
            </h2>
            <p className="text-xl text-gray-600">{homeCopy.communitySubtitle}</p>
          </motion.div>
          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src="/manus-storage/uoia_mural_art_7cebb486.jpg"
              alt={homeCopy.muralAlt}
              loading="lazy" decoding="async"
              className="w-full h-auto"
            />
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          COMMUNITY STORIES & FAMILY PATHWAYS
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-b from-white to-purple-50 overflow-hidden">
        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              {homeCopy.storiesTitle}
            </h2>
            <p className="text-xl text-gray-600">{homeCopy.storiesSubtitle}</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                label: isSpanish ? "Recomendaciones verificadas" : "Verified recommendations",
                title: isSpanish ? "Consulta recomendaciones reales en Facebook." : "Read real recommendations on Facebook.",
                body: isSpanish ? "La página oficial de Universal One muestra recomendaciones públicas de familias y miembros de la comunidad. Consulta la fuente original para conocer el contexto completo." : "Universal One’s official Facebook page shares public recommendations from families and community members. Visit the source for the full context.",
                action: isSpanish ? "Abrir recomendaciones de Facebook" : "Open Facebook recommendations",
                href: "https://www.facebook.com/universaloneacademy/reviews",
                external: true,
              },
              {
                label: isSpanish ? "Historias en video" : "Recorded stories",
                title: isSpanish ? "Conoce la vida en UOIA desde nuestra comunidad." : "See UOIA life through our community stories.",
                body: isSpanish ? "Mira las conversaciones grabadas con estudiantes, el consejo estudiantil y el equipo escolar en nuestro canal oficial." : "Watch recorded conversations with students, the student council, and the school team on our official channel.",
                action: isSpanish ? "Ver historias de la comunidad" : "Watch community stories",
                href: "https://www.youtube.com/@universalonemerida",
                external: true,
              },
              {
                label: isSpanish ? "Visita al campus" : "Campus visit",
                title: isSpanish ? "Observa el ambiente de aprendizaje en Mérida." : "Experience the learning environment in Mérida.",
                body: isSpanish ? "Programa una visita para conversar sobre las necesidades, intereses y ruta de aprendizaje de tu estudiante con Admisiones." : "Schedule a visit to discuss your student’s needs, interests, and learning path with Admissions.",
                action: isSpanish ? "Programar una visita" : "Schedule a visit",
                href: "/schedule-visit",
              },
              {
                label: isSpanish ? "Tu próximo paso" : "Your next step",
                title: isSpanish ? "Explora una ruta que se adapte a tu familia." : "Explore a pathway that fits your family.",
                body: isSpanish ? "Revisa opciones de admisión, becas y modalidades de aprendizaje flexible antes de elegir el siguiente paso." : "Review admissions, scholarship, and flexible-learning options before choosing your next step.",
                action: isSpanish ? "Explorar admisiones" : "Explore admissions",
                href: "/apply",
              },
            ].map((card, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border-2 border-teal-100"
                whileHover={{ y: -5 }}
              >
                <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-700">{card.label}</p>
                <h3 className="mt-3 text-xl font-black leading-tight text-gray-900">{card.title}</h3>
                <p className="mt-4 text-base leading-relaxed text-gray-700">{card.body}</p>
                <a href={card.href} {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="mt-6 inline-flex items-center font-bold text-teal-700 transition-colors hover:text-teal-900">
                  {card.action} <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      </div></details>
      </section>
      <details className="public-home-expander public-home-final-details"><summary>{isSpanish ? "Información para comenzar tu camino" : "Information for beginning your journey"}</summary><div>
      {/* ═══════════════════════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 lg:py-40 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-48 -mt-48" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -ml-48 -mb-48" />
        </div>

        <motion.div
          className="container relative z-10 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 border border-white/30 text-white text-sm font-semibold mb-8">
            <Award className="w-4 h-4" />
            {homeCopy.enrollment}
          </div>
          <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
            {homeCopy.ctaTitle}
          </h2>
          <p className="text-xl text-white/90 mb-10 font-medium max-w-2xl mx-auto">
            {homeCopy.ctaSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                asChild
                size="lg"
                className="bg-white text-teal-600 hover:bg-gray-100 font-bold text-base shadow-xl px-10"
              >
                <a href="/apply">
                  {homeCopy.ctaApply} <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                asChild
                size="lg"
                className="bg-white/20 text-white hover:bg-white/30 border-2 border-white/40 font-bold text-base px-10"
              >
                <a href="/contact">
                  {homeCopy.ctaContact}
                </a>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      </div></details>
      </main>
      <Footer />
    </div></MotionConfig>
  );
}
