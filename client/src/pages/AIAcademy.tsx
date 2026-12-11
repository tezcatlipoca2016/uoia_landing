import Footer from "@/components/Footer";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, BookOpen, Globe, Leaf, Cpu, ChevronRight, Wifi, Users, Star, Zap, Calculator, PenTool, Keyboard, Languages, RotateCw, ShieldCheck, AlertTriangle, Check } from "lucide-react";
import NavBar from "@/components/NavBar";
import ProgramStats from "@/components/ProgramStats";
import UniForexCourseCard from "@/components/UniForexCourseCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { LearningToolsDirectory } from "@/pages/LearningSoftware";
import AcademyBotanySection from "@/components/AcademyBotanySection";
import AcademyParentResources from "@/components/AcademyParentResources";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";

// Pomodoro session data
const morningSchedule = [
  { time: "8:00 – 8:20", type: "focus", subject: "Mathematics", icon: Calculator, color: "from-blue-500 to-indigo-600", desc: "Adaptive AI math: arithmetic, algebra, geometry, problem-solving" },
  { time: "8:20 – 8:25", type: "break", subject: "Movement Break", icon: Zap, color: "from-green-400 to-teal-500", desc: "Stretch, breathe, reset" },
  { time: "8:25 – 8:45", type: "focus", subject: "Reading & Comprehension", icon: BookOpen, color: "from-purple-500 to-pink-600", desc: "AI-guided reading at your Lexile level with comprehension checks" },
  { time: "8:45 – 8:50", type: "break", subject: "Hydration Break", icon: Zap, color: "from-green-400 to-teal-500", desc: "Water, snack, recharge" },
  { time: "8:50 – 9:10", type: "focus", subject: "Typing & Keyboarding", icon: Keyboard, color: "from-orange-500 to-red-600", desc: "Touch typing mastery — from 20 WPM to 60+ WPM with accuracy drills" },
  { time: "9:10 – 9:15", type: "break", subject: "Brain Break", icon: Zap, color: "from-green-400 to-teal-500", desc: "Mindfulness minute or quick game" },
  { time: "9:15 – 9:35", type: "focus", subject: "Writing & Expression", icon: PenTool, color: "from-teal-500 to-emerald-600", desc: "Creative writing, essays, journaling — AI feedback on structure and style" },
  { time: "9:35 – 9:40", type: "break", subject: "Transition Break", icon: Zap, color: "from-green-400 to-teal-500", desc: "Prepare for next session" },
  { time: "9:40 – 10:00", type: "focus", subject: "Languages (Polyglot)", icon: Languages, color: "from-yellow-500 to-orange-600", desc: "Spanish, English, or a 3rd language — powered by LIOTA Institute curriculum" },
];

// Elementary 6-week rotation wheel subjects
const elementaryElectives = [
  { icon: "🎨", title: "Graphic Design", tag: "Arts + Tech", color: "from-pink-500 to-rose-600" },
  { icon: "🎬", title: "Video Production", tag: "Media", color: "from-red-500 to-orange-600" },
  { icon: "📸", title: "Photography", tag: "Arts", color: "from-amber-500 to-yellow-600" },
  { icon: "🎵", title: "Music & Band", tag: "Arts", color: "from-pink-500 to-purple-600" },
  { icon: "♟️", title: "Chess", tag: "Critical Thinking", color: "from-slate-600 to-gray-800" },
  { icon: "💻", title: "Coding (Scratch)", tag: "Technology", color: "from-blue-500 to-cyan-600" },
  { icon: "🤖", title: "Robotics", tag: "Engineering", color: "from-teal-600 to-blue-600" },
  { icon: "🌿", title: "Botany & Nature", tag: "Science", color: "from-green-600 to-lime-600" },
  { icon: "🎭", title: "Public Speaking", tag: "Leadership", color: "from-indigo-500 to-violet-600" },
  { icon: "🍳", title: "Cooking & Nutrition", tag: "Life Skills", color: "from-orange-400 to-amber-500" },
  { icon: "🧘", title: "Mindfulness", tag: "Wellness", color: "from-teal-400 to-emerald-500" },
  { icon: "🏦", title: "Business Basics", tag: "Entrepreneurship", color: "from-green-500 to-emerald-600" },
];

// Middle School student-selected electives
const middleElectives = [
  {
    icon: "🎨",
    title: "Graphic Design",
    tag: "Arts + Technology",
    color: "from-pink-500 to-rose-600",
    desc: "From Canva to Adobe Illustrator — logo design, posters, brand identity, and social media graphics. Build a real design portfolio.",
    skills: ["Canva", "Illustrator", "Typography", "Brand Identity"],
  },
  {
    icon: "🎬",
    title: "Video Production & Editing",
    tag: "Media + Technology",
    color: "from-red-500 to-orange-600",
    desc: "Shoot, script, and edit short films, YouTube Shorts, and school documentaries using DaVinci Resolve or CapCut.",
    skills: ["Scripting", "Filming", "DaVinci Resolve", "Storytelling"],
  },
  {
    icon: "✨",
    title: "Animation & Motion Graphics",
    tag: "Media + Design",
    color: "from-fuchsia-500 to-violet-600",
    desc: "Bring ideas to life through storyboards, digital animation, title sequences, and motion design for real student projects.",
    skills: ["Storyboarding", "Animation", "Motion Design", "Visual Storytelling"],
  },
  {
    icon: "📺",
    title: "YouTube Channel Management",
    tag: "Media + Entrepreneurship",
    color: "from-red-600 to-rose-700",
    desc: "Build and run a real school YouTube channel — thumbnails, SEO, analytics, scripting, and presenting on camera.",
    skills: ["SEO", "Thumbnails", "Analytics", "On-Camera Presence"],
  },
  {
    icon: "🎙️",
    title: "Podcast & Blog Studio",
    tag: "Media + Writing",
    color: "from-violet-500 to-purple-700",
    desc: "Write blog posts, record podcast episodes, learn audio editing, and build a personal brand online.",
    skills: ["Audio Editing", "Blog Writing", "Personal Branding", "Publishing"],
  },
  {
    icon: "✨",
    title: "Vibe Coding",
    tag: "Technology + Creativity",
    color: "from-cyan-500 to-blue-600",
    desc: "Build real apps and websites using AI tools and natural language prompts. Code by feel — describe what you want and make it happen.",
    skills: ["AI Prompting", "App Building", "No-Code Tools", "Prototyping"],
    featured: true,
  },
  {
    icon: "🤖",
    title: "AI & Prompt Engineering",
    tag: "Technology",
    color: "from-indigo-500 to-violet-600",
    desc: "Learn how AI tools work, write effective prompts, and build simple AI-powered projects. The skill of the next decade.",
    skills: ["Prompt Design", "ChatGPT", "AI Tools", "Ethics"],
  },
  {
    icon: "💻",
    title: "Coding & Programming",
    tag: "Technology",
    color: "from-blue-600 to-cyan-600",
    desc: "Python, JavaScript, and Scratch. Students build real projects — from websites to scripts — with AI pair-programming support.",
    skills: ["Python", "JavaScript", "Scratch", "Algorithms"],
  },
  {
    icon: "🎮",
    title: "Game Development",
    tag: "Technology + Arts",
    color: "from-violet-600 to-purple-700",
    desc: "Design and build video games using Unity and Godot. Covers game design, 2D/3D art, physics, and storytelling.",
    skills: ["Unity", "Godot", "Game Design", "Level Building"],
  },
  {
    icon: "🎸",
    title: "Music — Learn to Play in a Band",
    tag: "Arts",
    color: "from-pink-500 to-purple-600",
    desc: "Learn guitar, keyboard, drums, or vocals. Students form real bands, write original songs, and perform at school events.",
    skills: ["Guitar", "Keyboard", "Drums", "Songwriting"],
  },
  {
    icon: "♟️",
    title: "Chess & Strategic Thinking",
    tag: "Critical Thinking",
    color: "from-slate-600 to-gray-800",
    desc: "From beginner to tournament level. Chess builds patience, pattern recognition, and deep strategic thinking across all subjects.",
    skills: ["Openings", "Tactics", "Endgames", "Tournament Play"],
  },
  {
    icon: "🎭",
    title: "Public Speaking & Debate",
    tag: "Leadership",
    color: "from-indigo-500 to-violet-600",
    desc: "TED-style talks, Oxford debates, and Model UN. Builds confidence, critical thinking, and the ability to persuade any audience.",
    skills: ["Debate", "TED Talks", "Model UN", "Persuasion"],
  },
  {
    icon: "🏦",
    title: "Business & Financial Literacy",
    tag: "Entrepreneurship",
    color: "from-green-500 to-emerald-600",
    desc: "Build a business plan, manage a budget, understand investing, and pitch ideas. Real-world simulations with virtual companies.",
    skills: ["Budgeting", "Entrepreneurship", "Investing", "Pitch Decks"],
  },
];

// High School student-selected electives
const highSchoolElectives = [
  {
    icon: "🎬",
    title: "Video Production & Film",
    tag: "Media + Technology",
    color: "from-red-500 to-orange-600",
    desc: "Professional-level filmmaking: cinematography, color grading, sound design, and documentary production. Build a reel for college applications.",
    skills: ["Cinematography", "Color Grading", "Sound Design", "Documentary"],
  },
  {
    icon: "📺",
    title: "YouTube Channel & Creator Economy",
    tag: "Media + Entrepreneurship",
    color: "from-red-600 to-rose-700",
    desc: "Monetize a real channel. Learn the creator economy — sponsorships, memberships, merchandise, and brand deals.",
    skills: ["Monetization", "Brand Deals", "Analytics", "Audience Growth"],
  },
  {
    icon: "✨",
    title: "Vibe Coding — Advanced",
    tag: "Technology + Creativity",
    color: "from-cyan-500 to-blue-600",
    desc: "Ship real products using AI-assisted development. Build full-stack apps, automate workflows, and launch to real users.",
    skills: ["Full-Stack", "AI Dev Tools", "Product Launch", "Automation"],
    featured: true,
  },
  {
    icon: "🤖",
    title: "AI & Machine Learning",
    tag: "Technology",
    color: "from-indigo-500 to-violet-600",
    desc: "Train models, work with datasets, and build AI-powered tools. Introduction to machine learning concepts with real Python projects.",
    skills: ["Python", "ML Basics", "Datasets", "Model Training"],
  },
  {
    icon: "🎨",
    title: "Graphic Design & Branding",
    tag: "Arts + Technology",
    color: "from-pink-500 to-rose-600",
    desc: "Professional brand identity, UI/UX design, and portfolio development. Students graduate with a real design portfolio.",
    skills: ["Adobe Suite", "UI/UX", "Brand Identity", "Portfolio"],
  },
  {
    icon: "🖨️",
    title: "3D Printing & Engineering Design",
    tag: "Engineering",
    color: "from-orange-500 to-amber-600",
    desc: "Design and print real objects in Tinkercad and Fusion 360. Bridges, prosthetics, architecture models, and functional prototypes.",
    skills: ["Tinkercad", "Fusion 360", "Prototyping", "Engineering Design"],
  },
  {
    icon: "🚁",
    title: "Drone Piloting & Aerial Photography",
    tag: "Technology + Engineering",
    color: "from-sky-500 to-blue-600",
    desc: "FAA Part 107 concepts, flight physics, and aerial video capture and editing. The course builds foundational knowledge; external certification requirements, eligibility, testing, and outcomes are separate and are not guaranteed by UOIA.",
    skills: ["Flight Physics", "FAA Concepts", "Aerial Video", "Certification Concepts"],
  },
  {
    icon: "🤖",
    title: "Robotics & Arduino",
    tag: "Engineering",
    color: "from-teal-600 to-blue-600",
    desc: "Build and program real robots using Arduino microcontrollers. Sensors, motors, autonomous systems, and competition prep.",
    skills: ["Arduino", "Sensors", "Autonomous Systems", "Competition"],
  },
  {
    icon: "🎙️",
    title: "Podcast & Blog Studio",
    tag: "Media + Writing",
    color: "from-violet-500 to-purple-700",
    desc: "Launch a real podcast or blog. Audio production, content strategy, SEO, and building an audience from zero.",
    skills: ["Audio Production", "Content Strategy", "SEO", "Audience Building"],
  },
  {
    icon: "🎭",
    title: "Public Speaking & Debate",
    tag: "Leadership",
    color: "from-indigo-500 to-violet-600",
    desc: "Competitive debate, Model UN, and TEDx-style presentations. Prepares students for college interviews and leadership roles.",
    skills: ["Competitive Debate", "Model UN", "TEDx", "Leadership"],
  },
  {
    icon: "🏦",
    title: "Business & Entrepreneurship",
    tag: "Entrepreneurship",
    color: "from-green-500 to-emerald-600",
    desc: "Launch a real micro-business. Business plans, investor pitches, market research, and financial modeling with real money simulations.",
    skills: ["Business Plan", "Investor Pitch", "Market Research", "Financial Modeling"],
  },
  {
    icon: "🌍",
    title: "Polyglot Multi-Language Studies",
    tag: "Languages",
    color: "from-yellow-500 to-orange-500",
    desc: "Build Spanish, French, or Mandarin skills using the LIOTA Institute's Polyglot Magic curriculum. Progress and assessment outcomes vary with starting level, attendance, practice, and course pathway.",
    skills: ["Spanish", "French", "Mandarin", "Progress Assessment"],
  },
];

// Online program features
const onlineFeatures = [
  { icon: Wifi, title: "Live Virtual Classes", desc: "Real-time sessions with the same teachers — not pre-recorded videos." },
  { icon: Users, title: "Full Online Team Support", desc: "Dedicated online coordinators, tutors, and counselors available daily." },
  { icon: Globe, title: "International Peers", desc: "Connect with international peers through shared learning and projects. Ask Admissions about the current cohort." },
  { icon: BookOpen, title: "Your Online Pathway", desc: "Confirm your elective pathway and hands-on arrangements with Admissions; availability depends on the activity and location." },
  { icon: Clock, title: "Flexible Scheduling", desc: "Timezone-aware scheduling for families in any region." },
  { icon: Cpu, title: "AI Learning Tools", desc: "Personalized AI tutors adapt to each student's pace and learning style." },
];

// Native, page-local catalog copy. The English catalogs retain the program facts
// and visual metadata; only visitor-facing labels change with the shared language.
const elementaryElectivesEs = [
  { title: "Diseño gráfico", tag: "Artes + Tecnología" },
  { title: "Producción de video", tag: "Medios" },
  { title: "Fotografía", tag: "Artes" },
  { title: "Música y banda", tag: "Artes" },
  { title: "Ajedrez", tag: "Pensamiento crítico" },
  { title: "Programación (Scratch)", tag: "Tecnología" },
  { title: "Robótica", tag: "Ingeniería" },
  { title: "Botánica y naturaleza", tag: "Ciencias" },
  { title: "Oratoria", tag: "Liderazgo" },
  { title: "Cocina y nutrición", tag: "Habilidades para la vida" },
  { title: "Atención plena", tag: "Bienestar" },
  { title: "Fundamentos de negocios", tag: "Emprendimiento" },
] satisfies Pick<(typeof elementaryElectives)[number], "title" | "tag">[];

const middleElectivesEs = [
  {
    title: "Diseño gráfico", tag: "Artes + Tecnología",
    desc: "De Canva a Adobe Illustrator: diseño de logotipos, carteles, identidad de marca y gráficos para redes sociales. Crea un portafolio de diseño con trabajos reales.",
    skills: ["Canva", "Illustrator", "Tipografía", "Identidad de marca"],
  },
  {
    title: "Producción y edición de video", tag: "Medios + Tecnología",
    desc: "Graba, escribe guiones y edita cortometrajes, YouTube Shorts y documentales escolares con DaVinci Resolve o CapCut.",
    skills: ["Escritura de guiones", "Grabación", "DaVinci Resolve", "Narrativa"],
  },
  {
    title: "Animación y gráficos en movimiento", tag: "Medios + Diseño",
    desc: "Da vida a tus ideas mediante guiones gráficos, animación digital, secuencias de títulos y diseño en movimiento para proyectos estudiantiles reales.",
    skills: ["Guion gráfico", "Animación", "Diseño en movimiento", "Narrativa visual"],
  },
  {
    title: "Gestión de canales de YouTube", tag: "Medios + Emprendimiento",
    desc: "Crea y administra un canal escolar real de YouTube: miniaturas, SEO, análisis de datos, guiones y presentación frente a cámara.",
    skills: ["SEO", "Miniaturas", "Análisis de datos", "Presencia frente a cámara"],
  },
  {
    title: "Estudio de podcast y blog", tag: "Medios + Escritura",
    desc: "Escribe entradas de blog, graba episodios de podcast, aprende edición de audio y desarrolla tu marca personal en línea.",
    skills: ["Edición de audio", "Escritura para blogs", "Marca personal", "Publicación"],
  },
  {
    title: "Vibe Coding", tag: "Tecnología + Creatividad",
    desc: "Crea aplicaciones y sitios web reales con herramientas de IA e instrucciones en lenguaje natural. Programa de forma intuitiva: describe lo que quieres y hazlo realidad.",
    skills: ["Instrucciones para IA", "Creación de aplicaciones", "Herramientas sin código", "Creación de prototipos"],
  },
  {
    title: "IA e ingeniería de instrucciones", tag: "Tecnología",
    desc: "Aprende cómo funcionan las herramientas de IA, redacta instrucciones eficaces y crea proyectos sencillos con IA. Una habilidad clave para la próxima década.",
    skills: ["Diseño de instrucciones", "ChatGPT", "Herramientas de IA", "Ética"],
  },
  {
    title: "Código y programación", tag: "Tecnología",
    desc: "Python, JavaScript y Scratch. El alumnado crea proyectos reales, desde sitios web hasta scripts, con apoyo de IA para la programación en pareja.",
    skills: ["Python", "JavaScript", "Scratch", "Algoritmos"],
  },
  {
    title: "Desarrollo de videojuegos", tag: "Tecnología + Artes",
    desc: "Diseña y crea videojuegos con Unity y Godot. Incluye diseño de juegos, arte 2D/3D, física y narrativa.",
    skills: ["Unity", "Godot", "Diseño de videojuegos", "Creación de niveles"],
  },
  {
    title: "Música — aprende a tocar en una banda", tag: "Artes",
    desc: "Aprende guitarra, teclado, batería o canto. El alumnado forma bandas reales, escribe canciones originales y se presenta en eventos escolares.",
    skills: ["Guitarra", "Teclado", "Batería", "Composición de canciones"],
  },
  {
    title: "Ajedrez y pensamiento estratégico", tag: "Pensamiento crítico",
    desc: "Desde nivel principiante hasta nivel de torneo. El ajedrez desarrolla paciencia, reconocimiento de patrones y pensamiento estratégico profundo en todas las materias.",
    skills: ["Aperturas", "Tácticas", "Finales", "Juego en torneos"],
  },
  {
    title: "Oratoria y debate", tag: "Liderazgo",
    desc: "Charlas al estilo TED, debates Oxford y Modelo de Naciones Unidas. Desarrolla confianza, pensamiento crítico y la capacidad de persuadir a cualquier audiencia.",
    skills: ["Debate", "Charlas TED", "Modelo de Naciones Unidas", "Persuasión"],
  },
  {
    title: "Negocios y educación financiera", tag: "Emprendimiento",
    desc: "Crea un plan de negocios, administra un presupuesto, comprende las inversiones y presenta tus ideas. Simulaciones del mundo real con empresas virtuales.",
    skills: ["Presupuestos", "Emprendimiento", "Inversiones", "Presentaciones de negocios"],
  },
] satisfies Pick<(typeof middleElectives)[number], "title" | "tag" | "desc" | "skills">[];

const highSchoolElectivesEs = [
  {
    title: "Producción de video y cine", tag: "Medios + Tecnología",
    desc: "Producción cinematográfica de nivel profesional: cinematografía, corrección de color, diseño sonoro y producción documental. Crea una muestra audiovisual para tus solicitudes universitarias.",
    skills: ["Cinematografía", "Corrección de color", "Diseño sonoro", "Documental"],
  },
  {
    title: "Canal de YouTube y economía de creadores", tag: "Medios + Emprendimiento",
    desc: "Monetiza un canal real. Conoce la economía de creadores: patrocinios, membresías, productos y acuerdos con marcas.",
    skills: ["Monetización", "Acuerdos con marcas", "Análisis de datos", "Crecimiento de audiencia"],
  },
  {
    title: "Vibe Coding — avanzado", tag: "Tecnología + Creatividad",
    desc: "Lanza productos reales con desarrollo asistido por IA. Crea aplicaciones full-stack, automatiza flujos de trabajo y llega a usuarios reales.",
    skills: ["Desarrollo full-stack", "Herramientas de desarrollo con IA", "Lanzamiento de productos", "Automatización"],
  },
  {
    title: "IA y aprendizaje automático", tag: "Tecnología",
    desc: "Entrena modelos, trabaja con conjuntos de datos y crea herramientas con IA. Introducción a los conceptos de aprendizaje automático mediante proyectos reales en Python.",
    skills: ["Python", "Fundamentos de aprendizaje automático", "Conjuntos de datos", "Entrenamiento de modelos"],
  },
  {
    title: "Diseño gráfico e identidad de marca", tag: "Artes + Tecnología",
    desc: "Identidad de marca profesional, diseño UI/UX y desarrollo de portafolio. El alumnado egresa con un portafolio de diseño con trabajos reales.",
    skills: ["Adobe Suite", "UI/UX", "Identidad de marca", "Portafolio"],
  },
  {
    title: "Impresión 3D y diseño de ingeniería", tag: "Ingeniería",
    desc: "Diseña e imprime objetos reales en Tinkercad y Fusion 360. Puentes, prótesis, modelos arquitectónicos y prototipos funcionales.",
    skills: ["Tinkercad", "Fusion 360", "Creación de prototipos", "Diseño de ingeniería"],
  },
  {
    title: "Pilotaje de drones y fotografía aérea", tag: "Tecnología + Ingeniería",
    desc: "Conceptos de FAA Part 107, física del vuelo y captura y edición de video aéreo. El curso desarrolla conocimientos fundamentales; los requisitos de certificación externa, la elegibilidad, los exámenes y los resultados son independientes y UOIA no los garantiza.",
    skills: ["Física del vuelo", "Conceptos de la FAA", "Video aéreo", "Conceptos de certificación"],
  },
  {
    title: "Robótica y Arduino", tag: "Ingeniería",
    desc: "Construye y programa robots reales con microcontroladores Arduino. Sensores, motores, sistemas autónomos y preparación para competencias.",
    skills: ["Arduino", "Sensores", "Sistemas autónomos", "Competencias"],
  },
  {
    title: "Estudio de podcast y blog", tag: "Medios + Escritura",
    desc: "Lanza un podcast o blog real. Producción de audio, estrategia de contenido, SEO y creación de una audiencia desde cero.",
    skills: ["Producción de audio", "Estrategia de contenido", "SEO", "Creación de audiencia"],
  },
  {
    title: "Oratoria y debate", tag: "Liderazgo",
    desc: "Debate competitivo, Modelo de Naciones Unidas y presentaciones al estilo TEDx. Prepara al alumnado para entrevistas universitarias y funciones de liderazgo.",
    skills: ["Debate competitivo", "Modelo de Naciones Unidas", "TEDx", "Liderazgo"],
  },
  {
    title: "Negocios y emprendimiento", tag: "Emprendimiento",
    desc: "Lanza un micronegocio real. Planes de negocios, presentaciones ante inversionistas, investigación de mercado y modelación financiera con simulaciones de dinero real.",
    skills: ["Plan de negocios", "Presentación ante inversionistas", "Investigación de mercado", "Modelación financiera"],
  },
  {
    title: "Estudios multilingües Polyglot", tag: "Idiomas",
    desc: "Desarrolla tus habilidades en español, francés o mandarín con el currículo Polyglot Magic de LIOTA Institute. El progreso y los resultados de las evaluaciones varían según el nivel inicial, la asistencia, la práctica y la ruta del curso.",
    skills: ["Español", "Francés", "Mandarín", "Evaluación del progreso"],
  },
] satisfies Pick<(typeof highSchoolElectives)[number], "title" | "tag" | "desc" | "skills">[];

export default function AIAcademy() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const reducedMotion = useReducedMotion();
  const fadeInUp = {
    initial: { opacity: 1, y: 0 },
    animate: { opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.2 } },
  };
  const staggerContainer = {
    animate: { transition: { staggerChildren: reducedMotion ? 0 : 0.04 } },
  };
  const activeElementaryElectives = elementaryElectives.map((elective, idx) => ({
    ...elective, ...(isSpanish ? elementaryElectivesEs[idx] : {}),
  }));
  const activeMiddleElectives = middleElectives.map((elective, idx) => ({
    ...elective, ...(isSpanish ? middleElectivesEs[idx] : {}),
  }));
  const activeHighSchoolElectives = highSchoolElectives.map((elective, idx) => ({
    ...elective, ...(isSpanish ? highSchoolElectivesEs[idx] : {}),
  }));
  const nativeSchedule = isSpanish ? [
    ["Matemáticas", "Matemáticas adaptativas con IA: aritmética, álgebra, geometría y resolución de problemas."],
    ["Pausa de movimiento", "Estírate, respira y vuelve a enfocarte."],
    ["Lectura y comprensión", "Lectura guiada por IA según tu nivel Lexile, con actividades para verificar la comprensión."],
    ["Pausa para hidratarse", "Agua, refrigerio y recarga."],
    ["Mecanografía y teclado", "Dominio de la mecanografía al tacto: de 20 WPM a 60+ WPM con ejercicios de precisión."],
    ["Pausa mental", "Un minuto de atención plena o una actividad breve."],
    ["Escritura y expresión", "Escritura creativa, ensayos y diarios: retroalimentación de IA sobre estructura y estilo."],
    ["Pausa de transición", "Prepárate para la siguiente sesión."],
    ["Idiomas (Políglota)", "Español, inglés o un tercer idioma con el currículo de LIOTA Institute."],
  ] : morningSchedule.map((session) => [session.subject, session.desc]);
  const activeOnlineFeatures = isSpanish ? [
    { icon: Wifi, title: "Clases virtuales en vivo", desc: "Sesiones en tiempo real con el mismo equipo docente, no videos pregrabados." },
    { icon: Users, title: "Acompañamiento del equipo en línea", desc: "Coordinadores, tutores y consejeros dedicados al programa en línea, disponibles diariamente." },
    { icon: Globe, title: "Compañeros internacionales", desc: "Conecta con compañeros internacionales mediante aprendizaje y proyectos compartidos. Consulta a Admisiones sobre el grupo actual." },
    { icon: BookOpen, title: "Tu ruta en línea", desc: "Confirma tu ruta de optativas y los acuerdos para actividades prácticas con Admisiones; la disponibilidad depende de la actividad y la ubicación." },
    { icon: Clock, title: "Horarios flexibles", desc: "Coordinación consciente de zonas horarias para familias en distintas regiones." },
    { icon: Cpu, title: "Herramientas de aprendizaje con IA", desc: "Tutores de IA personalizados que se ajustan al ritmo y estilo de aprendizaje de cada estudiante." },
  ] : onlineFeatures;
  const dailyBlocks = isSpanish ? [
    { time: "8:00 AM – 10:00 AM", title: "Bloque central con IA", icon: Cpu, items: ["Matemáticas (20 min)", "Lectura (20 min)", "Mecanografía (20 min)", "Escritura (20 min)", "Idiomas (20 min)", "4 pausas de 5 min"] },
    { time: "10:00 AM – 10:30 AM", title: "Recreo y nutrición", icon: Leaf, items: ["Juego al aire libre", "Refrigerio saludable", "Tiempo social", "Movimiento y ejercicio"] },
    { time: "10:30 AM – 2:30 PM", title: "Talleres S.T.E.A.M.", icon: PenTool, items: ["Elige tus optativas", "Aprendizaje basado en proyectos", "Colaboración en equipo", "Docentes especialistas", "Entregables reales"] },
  ] : [
    { time: "8:00 AM – 10:00 AM", title: "AI Core Block", icon: Cpu, items: ["Math (20 min)", "Reading (20 min)", "Typing (20 min)", "Writing (20 min)", "Languages (20 min)", "4 × 5-min breaks"] },
    { time: "10:00 AM – 10:30 AM", title: "Recess & Nutrition", icon: Leaf, items: ["Outdoor play", "Healthy snack", "Social time", "Movement & exercise"] },
    { time: "10:30 AM – 2:30 PM", title: "STEAM Workshops", icon: PenTool, items: ["Choose your electives", "Project-based learning", "Team collaboration", "Expert instructors", "Real deliverables"] },
  ];

  return (
    <div className="min-h-screen bg-[#f8f5ec] text-emerald-950">
      <NavBar />
      <main lang={language} translate="no" className="notranslate">

      {/* Hero */}
      <section aria-labelledby="academy-title" className="pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="container">
          <div className="grid items-start gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-14">
            <div className="lg:pt-6">
              <p className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[.18em] text-emerald-800"><span className="h-2 w-2 bg-[#b83c37]" aria-hidden="true" />{isSpanish ? "Universal One · Conkal y en línea" : "Universal One · Conkal & online"}</p>
              <h1 id="academy-title" className="font-serif text-5xl leading-[1.03] tracking-tight sm:text-6xl xl:text-7xl">{isSpanish ? "Academia de IA." : "AI Academy."}<span className="mt-3 block italic text-emerald-700">{isSpanish ? "Enfoque para crecer. Espacio para crear." : "Focus to grow. Room to create."}</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-emerald-950/80">{isSpanish ? "Dos horas de habilidades fundamentales con apoyo de IA por la mañana. Talleres STEAM prácticos por la tarde. Una jornada con objetivos claros, acompañamiento docente y espacio para la curiosidad." : "Two hours of AI-supported core skills in the morning. Hands-on STEAM workshops in the afternoon. A day with clear goals, teacher support and room for curiosity."}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="/contact" className={`inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#b83c37] px-5 py-3 text-sm font-bold text-white hover:bg-[#96312e] ${focus}`}>{isSpanish ? "Agenda una visita en familia" : "Book a parent tour"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
                <a href="#parent-resources" className={`inline-flex min-h-12 items-center justify-center rounded-lg border border-emerald-900/25 px-5 py-3 text-sm font-bold text-emerald-900 hover:bg-white ${focus}`}>{isSpanish ? "Guía para familias" : "Parent guide & resources"}</a>
              </div>
              <p className="mt-4 text-sm leading-6 text-emerald-950/65">{isSpanish ? "Conoce el campus, conversa con el equipo y confirma la ruta de tu estudiante antes de solicitar admisión." : "See the campus, meet the team and confirm your child’s pathway before applying."}</p>
              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-emerald-900/20 pt-5">
                {[
                  { num: "5", label: isSpanish ? "Sesiones de enfoque / día" : "Focus sessions / day" },
                  { num: "20 min", label: isSpanish ? "Bloques de enfoque" : "Focus blocks" },
                  { num: "3", label: isSpanish ? "Rutas por edad" : "Age pathways" },
                ].map(stat => <div key={stat.label}><dt className="text-xs leading-5 text-emerald-950/65">{stat.label}</dt><dd className="mt-1 font-serif text-3xl text-emerald-900">{stat.num}</dd></div>)}
              </dl>
            </div>
            <div className="grid grid-cols-2 items-start gap-4">
              <figure className="col-span-2">
                <div className="rounded-t-[4rem] rounded-b-xl border border-emerald-900/15 bg-[#eaf1df] p-2 sm:p-3"><img src="/manus-storage/uoia_botany_garden_def8d4d5.jpg" alt={isSpanish ? "Estudiantes de UOIA trabajando en el jardín botánico escolar" : "UOIA students working in the school botany garden"} width="1200" height="800" fetchPriority="high" className="h-auto w-full max-h-[400px] rounded-t-[3.5rem] object-contain" /></div>
                <figcaption className="mt-3 flex items-start gap-2 text-sm leading-6"><Leaf className="mt-1 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /><span><strong>{isSpanish ? "Botánica y ciencias ambientales." : "Botany & Environmental Science."}</strong> {isSpanish ? "Principios Solarpunk en nuestro jardín escolar." : "Solarpunk principles in our school garden."}</span></figcaption>
              </figure>
              <figure className="mt-3"><div className="rounded-xl border border-emerald-900/15 bg-white p-2"><img src="/manus-storage/uoia_chess_tournament_e0534a1c.jpg" alt={isSpanish ? "Estudiantes de UOIA compitiendo en un torneo de ajedrez" : "UOIA students competing in chess tournament"} width="800" height="600" className="h-auto w-full max-h-52 object-contain" /></div><figcaption className="mt-2 text-xs leading-5"><strong>{isSpanish ? "Ajedrez y pensamiento estratégico." : "Chess & Strategic Thinking."}</strong> {isSpanish ? "Aprender a pensar antes de actuar." : "Learning to think before the next move."}</figcaption></figure>
              <figure><div className="rounded-xl border border-emerald-900/15 bg-white p-2"><img src="/manus-storage/uoia_guitar_music_351546ac.jpg" alt={isSpanish ? "Estudiante de UOIA tocando la guitarra en clase de música" : "UOIA student playing guitar in music class"} width="800" height="600" className="h-auto w-full max-h-52 object-contain" /></div><figcaption className="mt-2 text-xs leading-5"><strong>{isSpanish ? "Música y banda." : "Music & Band."}</strong> {isSpanish ? "El alumnado crea y se presenta en eventos escolares." : "Students create and perform at school events."}</figcaption></figure>
              <p className="col-span-2 text-xs text-emerald-950/60">{isSpanish ? "Fotos reales del campus de Conkal · Imágenes completas, sin recortes." : "Real photos from the Conkal campus · Full frames, uncropped."}</p>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label={isSpanish ? "En esta página" : "On this page"} className="border-y border-emerald-900/15 bg-[#edeedf]">
        <div className="container flex flex-wrap gap-x-6 gap-y-1 py-2">
          {[
            { href: "#focus-method", label: isSpanish ? "El método" : "The method" },
            { href: "#schedule", label: isSpanish ? "Horario" : "Schedule" },
            { href: "#learning-tools", label: isSpanish ? "7 herramientas" : "7 learning tools" },
            { href: "#parent-resources", label: isSpanish ? "Para familias" : "For parents" },
            { href: "#electives", label: isSpanish ? "Optativas" : "Electives" },
            { href: "#online", label: isSpanish ? "En línea" : "Online" },
          ].map(item => <a key={item.href} href={item.href} className={`inline-flex min-h-11 items-center rounded text-xs font-bold text-emerald-900 hover:underline underline-offset-4 ${focus}`}>{item.label}</a>)}
        </div>
      </nav>

      {/* Pomodoro Explanation */}
      <section id="focus-method" className="scroll-mt-28 border-y border-emerald-900/10 bg-[#eeefe3] py-14 sm:py-20">
        <div className="container">
          <motion.div
            className="max-w-3xl mb-8"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-emerald-800 uppercase text-xs font-bold tracking-widest mb-4">
              <Clock className="w-5 h-5" />
              {isSpanish ? "El método de enfoque" : "The Focus Method"}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif mb-4">
              {isSpanish ? "Bloque matutino: " : "Morning Block: "}
              <span className="text-emerald-700">{isSpanish ? "2 horas de enfoque" : "2 Hours of Focus"}</span>
            </h2>
            <p className="text-lg leading-8 text-emerald-950/75 max-w-2xl">
              {isSpanish ? "Ciclos de 20 minutos de enfoque con pausas breves. El equipo docente revisa el progreso individual y ajusta el apoyo; el tiempo para dominar cada habilidad varía según el estudiante." : "20-minute focus cycles with short breaks. Teachers review individual progress and adjust support; time to master each skill varies by student."}
            </p>
          </motion.div>

          {/* Pomodoro visual explainer */}
          <motion.div
            className="mb-8 bg-emerald-900 rounded-2xl p-6 sm:p-8 text-white"
            initial={{ opacity: 1, scale: 1 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="text-center flex-shrink-0">
                <div className="w-32 h-32 rounded-full border-4 border-white/30 flex items-center justify-center bg-white/10 mx-auto">
                  <div className="text-center">
                    <div className="text-4xl font-black">20</div>
                    <div className="text-xs font-bold opacity-80">{isSpanish ? "MIN DE ENFOQUE" : "MIN FOCUS"}</div>
                  </div>
                </div>
                <div className="mt-3 text-sm font-semibold opacity-80">{isSpanish ? "+ pausa breve" : "+ short break"}</div>
              </div>
              <div>
                <h3 className="text-2xl font-black mb-3">{isSpanish ? "Cómo usamos los ciclos de enfoque" : "How We Use Focus Cycles"}</h3>
                <p className="text-emerald-50/85 leading-relaxed mb-4 max-w-3xl">
                  {isSpanish ? "Usamos ciclos de atención y pausas como una estructura práctica para organizar el trabajo diario. No sustituyen la enseñanza ni garantizan un resultado: el progreso se revisa de forma individual con docentes y familias." : "We use attention cycles and breaks as a practical structure for daily work. They do not replace teaching or guarantee an outcome: progress is reviewed individually with teachers and families."}
                </p>
                <p className="mb-4 text-sm font-bold text-emerald-100">{isSpanish ? "5 sesiones de 20 minutos + 4 pausas de 5 minutos = 2 horas." : "5 × 20-minute sessions + 4 × 5-minute breaks = 2 hours."}</p>
                <div className="flex flex-wrap gap-2">
                  {(isSpanish ? ["Metas claras", "Pausas intencionales", "Seguimiento docente", "Progreso individual"] : ["Clear goals", "Intentional breaks", "Teacher review", "Individual progress"]).map(tag => (
                    <span key={tag} className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Schedule timeline */}
          <div id="schedule" className="scroll-mt-28 space-y-2">
            {morningSchedule.map((session, idx) => (
              <motion.div
                key={idx}
                className={`flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-xl p-3 sm:p-4 border ${
                  session.type === "break"
                    ? "bg-emerald-50 border-emerald-900/10"
                    : "bg-[#fcfbf7] border-emerald-900/15"
                }`}
                initial={{ opacity: 1, x: 0 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <session.icon className="w-5 h-5 text-emerald-800" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-emerald-950 text-base">{nativeSchedule[idx]?.[0] ?? session.subject}</span>
                    {session.type === "break" && (
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{isSpanish ? "PAUSA" : "BREAK"}</span>
                    )}
                    {session.type === "focus" && (
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">{isSpanish ? "20 MIN DE ENFOQUE" : "20 MIN FOCUS"}</span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mt-0.5">{nativeSchedule[idx]?.[1] ?? session.desc}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-bold text-gray-500 whitespace-nowrap">{session.time}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="container pt-12 sm:pt-16">
        <section aria-labelledby="school-access-title" className="mb-10 grid gap-5 rounded-2xl border border-emerald-900/20 bg-[#eaf1df] p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-800">{isSpanish ? "Acceso escolar · Solo tres herramientas" : "School access · Exactly three tools"}</p><h2 id="school-access-title" className="mt-2 text-xl font-bold">Typebridge, StarNet Quest {isSpanish ? "y" : "and"} Amoxcalli</h2><p className="mt-3 max-w-3xl text-sm leading-7 text-emerald-950/80">{isSpanish ? "Estas tres herramientas están incluidas para estudiantes inscritos de Universal One. Usa el código escolar de tu docente. El directorio de siete herramientas de abajo no es una lista de accesos incluidos; cada plataforma confirma su propio acceso." : "These three tools are included for enrolled Universal One students. Use your teacher’s school code. The seven-tool directory below is not a list of included entitlements; each platform confirms its own access."}</p></div>
          <a href="/student-software" className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-center text-sm font-bold text-white hover:bg-emerald-900 ${focus}`}>{isSpanish ? "Entrar con código escolar" : "Enter with school code"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>
        </section>
        <LearningToolsDirectory isSpanish={isSpanish} />
      </div>

      <AcademyBotanySection isSpanish={isSpanish} />
      <AcademyParentResources isSpanish={isSpanish} />

      <section aria-label={isSpanish ? "Evidencia y experiencias familiares" : "Evidence and family experiences"} className="border-y border-emerald-900/10 bg-[#eeefe3]">
        <ProgramStats compact />
        <div className="container flex flex-wrap gap-4 pb-10">
          <a href="/academy-data" className={`inline-flex min-h-12 items-center gap-2 rounded-lg border border-emerald-900/25 bg-white px-5 py-3 text-sm font-bold text-emerald-900 hover:bg-emerald-50 ${focus}`}>{isSpanish ? "Revisar datos y contexto académico" : "Review academic data & context"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          <a href="/parent-stories" className={`inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold text-emerald-900 underline underline-offset-4 ${focus}`}>{isSpanish ? "Leer experiencias de familias" : "Read parent stories"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
        </div>
      </section>

      {/* STEAM Workshops */}
      {/* ===== THREE-TRACK ELECTIVES SECTION ===== */}
      <section id="electives" className="scroll-mt-28 py-14 sm:py-20">
        <div className="container">
          <motion.div
            className="max-w-3xl mb-10"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-[#b83c37] uppercase text-xs font-bold tracking-widest mb-4">
              <PenTool className="w-5 h-5" />
              {isSpanish ? "Bloque de la tarde" : "Afternoon Block"}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif mb-4">
              {isSpanish ? "4 horas de " : "4 Hours of "}
              <span className="text-emerald-700">{isSpanish ? "talleres S.T.E.A.M." : "STEAM Workshops"}</span>
            </h2>
            <p className="text-lg leading-8 text-emerald-950/75 max-w-2xl">
              {isSpanish ? "Tres rutas según la edad: explorar en primaria, elegir en secundaria y profundizar en preparatoria. Confirma con Admisiones las optativas, materiales y acuerdos para actividades prácticas de tu estudiante." : "Three age pathways: explore in elementary, choose in middle school and go deeper in high school. Confirm your student’s electives, materials and hands-on arrangements with Admissions."}
            </p>
          </motion.div>

          {/* ---- ELEMENTARY: 6-Week Rotation Wheel ---- */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-emerald-900 flex items-center justify-center text-white font-bold text-sm">K–5</div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-emerald-950">{isSpanish ? "Primaria — rueda de rotación de 6 semanas" : "Elementary — 6-Week Rotation Wheel"}</h3>
                <p className="text-gray-500 text-sm">{isSpanish ? "Cada 6 semanas, el alumnado rota a una nueva optativa para conocer distintas áreas antes de elegir un enfoque." : "Every 6 weeks students rotate to a new elective, getting broad exposure to all subjects before choosing a focus."}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {activeElementaryElectives.map((el, idx) => (
                <div
                  key={idx}
                  className="bg-[#fcfbf6] rounded-xl p-4 border border-emerald-900/15"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#eaf1df] flex items-center justify-center mb-3">
                    <BookOpen className="h-4 w-4 text-emerald-800" aria-hidden="true" />
                  </div>
                  <h4 className="text-sm font-bold text-emerald-950 leading-5">{el.title}</h4>
                  <p className="text-xs mt-2 leading-5 text-emerald-800">{el.tag}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-3 text-sm leading-6 text-emerald-950/75 bg-[#eaf1df] border border-emerald-900/10 rounded-xl px-4 py-3">
              <RotateCw className="mt-1 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span><strong>{isSpanish ? "Modelo de rotación:" : "Rotation model:"}</strong> {isSpanish ? "Durante el ciclo escolar, el alumnado de primaria conoce cada área y descubre qué despierta su interés antes de elegir una ruta." : "Elementary students experience every subject over the school year, discovering what sparks their passion before committing to a track."}</span>
            </div>
          </motion.div>

          {/* ---- MIDDLE SCHOOL: Student-Selected ---- */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-emerald-800 flex items-center justify-center text-white font-bold text-sm">6–8</div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-emerald-950">{isSpanish ? "Secundaria — optativas elegidas por el estudiante" : "Middle School — Student-Selected Electives"}</h3>
                <p className="text-gray-500 text-sm">{isSpanish ? "El alumnado elige de 2 a 3 optativas por semestre según sus intereses. Profundización, no solo una introducción." : "Students choose 2–3 electives per semester based on their interests. Deep dives, not surface exposure."}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeMiddleElectives.map((elective, idx) => (
                <div
                  key={idx}
                  className={`relative rounded-2xl overflow-hidden border ${
                    elective.featured ? "bg-[#eaf1df] border-emerald-700/40" : "bg-[#fcfbf6] border-emerald-900/15"
                  }`}
                >
                  {elective.featured && (
                    <div className="border-b border-emerald-900/10 px-5 py-2 text-[#96312e] text-xs font-bold">
                      {isSpanish ? "NUEVO" : "NEW"}
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <PenTool className="mt-1 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <div>
                        <span className="text-xs font-semibold text-emerald-800">
                          {elective.tag}
                        </span>
                        <h4 className="text-lg font-bold text-emerald-950 mt-1 leading-tight">{elective.title}</h4>
                      </div>
                    </div>
                    <p className="text-emerald-950/75 text-sm leading-7 mb-3">{elective.desc}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {elective.skills.map((skill: string) => (
                        <span key={skill} className="bg-emerald-900/5 text-emerald-900 text-xs font-medium px-2 py-1 rounded-lg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ---- HIGH SCHOOL: Student-Selected ---- */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-[#b83c37] flex items-center justify-center text-white font-bold text-sm">9–12</div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-emerald-950">{isSpanish ? "Preparatoria — optativas elegidas por el estudiante" : "High School — Student-Selected Electives"}</h3>
                <p className="text-gray-500 text-sm">{isSpanish ? "Rutas avanzadas con portafolios reales. El alumnado egresa con trabajos que demuestran lo que puede hacer." : "Advanced tracks with real portfolio outcomes. Students graduate with work that speaks for itself."}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeHighSchoolElectives.map((elective, idx) => (
                <div
                  key={idx}
                  className={`relative rounded-2xl overflow-hidden border ${
                    elective.featured ? "bg-[#eaf1df] border-emerald-700/40" : "bg-[#fcfbf6] border-emerald-900/15"
                  }`}
                >
                  {elective.featured && (
                    <div className="border-b border-emerald-900/10 px-5 py-2 text-[#96312e] text-xs font-bold">
                      {isSpanish ? "NUEVO" : "NEW"}
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <PenTool className="mt-1 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <div>
                        <span className="text-xs font-semibold text-emerald-800">
                          {elective.tag}
                        </span>
                        <h4 className="text-lg font-bold text-emerald-950 mt-1 leading-tight">{elective.title}</h4>
                      </div>
                    </div>
                    <p className="text-emerald-950/75 text-sm leading-7 mb-3">{elective.desc}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {elective.skills.map((skill: string) => (
                        <span key={skill} className="bg-emerald-900/5 text-emerald-900 text-xs font-medium px-2 py-1 rounded-lg">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <div id="uni-forex-course" className="mb-12 scroll-mt-24">
            <UniForexCourseCard isSpanish={isSpanish} />
          </div>

          {/* Rule #1 callout */}
          <motion.div
            className="border-l-4 border-[#b83c37] bg-[#eaf1df] rounded-r-2xl p-6 sm:p-8 text-emerald-950"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-xs uppercase tracking-[.15em] font-bold mb-3 text-[#96312e]">{isSpanish ? "Regla escolar #1" : "School Rule #1"}</h3>
            <p className="text-3xl font-serif">
              {isSpanish ? "El alumnado AMA la escuela." : "Students LOVE School."}
            </p>
            <p className="text-emerald-950/75 mt-3 text-base leading-7 max-w-3xl">
              {isSpanish ? "Cada clase, optativa y sesión de enfoque se diseña con una meta: que el alumnado quiera regresar mañana con entusiasmo." : "Every class, every elective, every Pomodoro session is designed with one goal: to make students genuinely excited to come back tomorrow."}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Online Program */}
      <section id="online" className="scroll-mt-28 py-14 sm:py-20 bg-[#eaf1df] border-y border-emerald-900/10">
        <div className="container">
          <motion.div
            className="max-w-3xl mb-10"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-emerald-800 uppercase tracking-[.15em] text-xs font-bold mb-4">
              <Wifi className="w-4 h-4" />
              {isSpanish ? "Ruta de aprendizaje en línea" : "Online Learning Pathway"}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif mb-4 text-emerald-950">
              {isSpanish ? "Aprende desde " : "Learn From "}
              <span className="text-emerald-700">{isSpanish ? "donde esté tu familia" : "Where Your Family Is"}</span>
            </h2>
            <p className="text-lg leading-8 text-emerald-950/75 max-w-2xl">
              {isSpanish ? "Aprendizaje en línea con acompañamiento docente y compañeros internacionales. Antes de inscribirte, confirma con Admisiones la ruta, los horarios y los acuerdos para talleres prácticos, materiales y equipo." : "Online learning with teacher support and international peers. Before enrolling, confirm your pathway, schedule and arrangements for hands-on workshops, materials and equipment with Admissions."}
            </p>
            <div className="mt-6 rounded-xl border border-emerald-900/15 bg-[#fcfbf6] p-5">
              <p className="text-lg font-bold text-emerald-950">{isSpanish ? "4 horas diarias · US$199/mes" : "4 hours daily · US$199/month"} <span className="block sm:inline text-base font-semibold text-emerald-800">· ≈ MX$3,400/{isSpanish ? "mes" : "month"}</span></p>
              <p className="mt-2 text-xs leading-6 text-emerald-950/65">{isSpanish ? "El monto en MXN es una conversión ilustrativa aproximada, no un tipo de cambio en vivo. Confirma con Admisiones el importe y las condiciones de pago; no equivale al horario presencial completo." : "The MXN amount is an approximate illustrative conversion, not a live exchange rate. Confirm the payable amount and terms with Admissions; this is not the full on-campus schedule."}</p>
            </div>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {activeOnlineFeatures.map((feature, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className="bg-[#fcfbf6] border border-emerald-900/15 rounded-2xl p-6"
              >
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-emerald-800" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-emerald-950 mb-2">{feature.title}</h3>
                <p className="text-emerald-950/75 text-sm leading-7">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="flex flex-wrap gap-3 mt-8"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Button asChild size="lg" className="min-h-12 h-auto whitespace-normal rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-bold">
              <a href="/apply">{isSpanish ? "Solicita inscripción en línea" : "Apply for Online Enrollment"} <ArrowRight className="w-5 h-5 ml-2" /></a>
            </Button>
            <a href="/contact" className={`inline-flex min-h-12 items-center rounded-lg border border-emerald-900/25 px-5 py-3 text-sm font-bold text-emerald-900 ${focus}`}>{isSpanish ? "Confirmar mi ruta con Admisiones" : "Confirm my pathway with Admissions"}</a>
          </motion.div>
        </div>
      </section>

      {/* Daily Structure Summary */}
      <section className="py-14 sm:py-20">
        <div className="container">
          <motion.div
            className=""
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="max-w-3xl mb-8">
              <p className="mb-3 text-xs uppercase tracking-[.15em] font-bold text-[#96312e]">{isSpanish ? "Jornada presencial · Conkal" : "On-campus day · Conkal"}</p>
              <h2 className="text-3xl sm:text-4xl font-serif mb-4">{isSpanish ? "Un día completo en la " : "A Full Day at "}<span className="text-emerald-700">{isSpanish ? "Academia de IA" : "AI Academy"}</span></h2>
              <p className="text-emerald-950/75 text-lg leading-8">{isSpanish ? "Desde el enfoque de la mañana hasta los proyectos de la tarde: cada minuto tiene un propósito." : "From morning focus to afternoon passion projects — every minute is intentional."}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {dailyBlocks.map((block, idx) => (
                <motion.div
                  key={idx}
                  className="rounded-2xl overflow-hidden border border-emerald-900/15"
                >
                  <div className="bg-[#eaf1df] p-5 text-emerald-950">
                    <block.icon className="h-6 w-6 mb-3 text-emerald-700" aria-hidden="true" />
                    <div className="text-xs font-bold text-emerald-800 uppercase tracking-wide">{block.time}</div>
                    <div className="text-xl font-bold mt-2">{block.title}</div>
                  </div>
                  <div className="p-5 bg-[#fcfbf6]">
                    <ul className="space-y-2">
                      {block.items.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 text-gray-700 text-sm">
                          <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stars Timeback Platform */}
      <section id="stars-timeback" className="scroll-mt-28 py-14 sm:py-20 border-y border-emerald-900/10 bg-[#eeefe3]">
        <div className="container">
          <motion.div
            className=""
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left: Description */}
              <div>
                <div className="inline-flex items-center gap-2 text-emerald-800 uppercase text-xs font-bold tracking-widest mb-4">
                  <Star className="w-5 h-5" />
                  {isSpanish ? "Plataforma de participación estudiantil" : "Student Engagement Platform"}
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif mb-5 leading-tight">
                  Uni1{" "}
                  <a
                    href="https://uni1starstimeback.click"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-emerald-700 hover:underline underline-offset-4 ${focus}`}
                  >
                    Stars Timeback
                  </a>
                </h2>
                <p className="mb-5 rounded-xl border border-emerald-900/15 bg-[#fcfbf6] p-4 text-sm leading-6 text-emerald-950/80">{isSpanish ? "Una herramienta escolar de participación y reconocimiento, independiente del acceso incluido a Typebridge, StarNet Quest y Amoxcalli." : "A school engagement and recognition tool, separate from included access to Typebridge, StarNet Quest and Amoxcalli."}</p>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  {isSpanish ? <>Cada estudiante de Universal One gana <strong>Estrellas</strong>, nuestra moneda escolar de reconocimiento al esfuerzo, los logros y el buen carácter. Las Estrellas se registran en tiempo real mediante la plataforma <strong>Uni1 Stars Timeback</strong>, visible para estudiantes, familias y docentes.</> : <>Every student at Universal One earns <strong>Stars</strong> — our school-wide reward currency that recognizes effort, achievement, and great character. Stars are tracked in real time through the <strong>Uni1 Stars Timeback</strong> platform, visible to students, parents, and teachers at all times.</>}
                </p>
                <p className="text-gray-600 leading-relaxed mb-8">
                  {isSpanish ? "Las familias tienen su propio portal para seguir el saldo de Estrellas de su estudiante, revisar los registros de actividad e incluso agregar o quitar Estrellas desde casa, reforzando los mismos valores en la escuela y en el hogar. El equipo docente otorga Estrellas por completar sesiones Pomodoro, realizar trabajos destacados, ayudar a compañeros y demostrar los valores fundamentales de la escuela." : "Parents have their own portal to monitor their child's star balance, view activity logs, and even add or remove stars from home — reinforcing the same values at school and at home. Teachers award stars for completing Pomodoro sessions, excellent work, helping classmates, and demonstrating the school's core values."}
                </p>
                <div className="flex flex-wrap gap-3 mb-8">
                  {[
                      { label: isSpanish ? "Gana Estrellas cada día" : "Earn Stars Daily" },
                      { label: isSpanish ? "Portal familiar" : "Parent Portal" },
                      { label: isSpanish ? "Seguimiento en vivo" : "Live Tracking" },
                      { label: isSpanish ? "Canjea recompensas" : "Redeem Rewards" },
                      { label: isSpanish ? "Panel docente" : "Teacher Dashboard" },
                      { label: isSpanish ? "Conexión hogar y escuela" : "Home + School Sync" },
                  ].map(f => (
                    <span key={f.label} className="flex items-center gap-1.5 bg-[#fcfbf6] border border-emerald-900/15 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full">
                      <Check className="h-3 w-3" aria-hidden="true" /> {f.label}
                    </span>
                  ))}
                </div>
                <a
                  href="https://uni1starstimeback.click"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-12 items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-5 py-3 rounded-lg ${focus}`}
                >
                  <Star className="w-5 h-5" />
                  {isSpanish ? "Abrir plataforma de Estrellas" : "Open Stars Platform"}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Right: Stars breakdown cards */}
              <div className="space-y-4">
                <div className="bg-[#fcfbf6] border border-emerald-900/15 rounded-2xl p-5 sm:p-6">
                  <h3 className="font-bold text-emerald-950 text-lg mb-3 flex items-center gap-2">
                    <Star className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" /> {isSpanish ? "Cómo gana Estrellas el alumnado" : "How Students Earn Stars"}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    {[
                      { action: isSpanish ? "Completar una sesión Pomodoro" : "Complete Pomodoro Session", stars: "+10" },
                      { action: isSpanish ? "Calificación perfecta en una tarea" : "Perfect Score on Assignment", stars: "+25" },
                      { action: isSpanish ? "Ayudar a un compañero" : "Help a Classmate", stars: "+15" },
                      { action: isSpanish ? "Puntualidad diaria (toda la semana)" : "On Time Every Day (Week)", stars: "+30" },
                      { action: isSpanish ? "Proyecto STEAM completado" : "STEAM Project Completed", stars: "+50" },
                      { action: isSpanish ? "Actos de amabilidad" : "Acts of Kindness", stars: "+20" },
                    ].map((r, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-emerald-900/10">
                        <span className="text-gray-700 text-xs font-medium">{r.action}</span>
                        <span className="text-emerald-800 font-bold text-xs whitespace-nowrap ml-2">{r.stars} {isSpanish ? "Estrellas" : "Stars"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#fcfbf6] border border-[#b83c37]/25 rounded-2xl p-5 sm:p-6">
                  <h3 className="font-bold text-emerald-950 text-lg mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-[#96312e]" aria-hidden="true" /> {isSpanish ? "Responsabilidad (resta Estrellas)" : "Accountability (Minus Stars)"}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    {[
                      { action: isSpanish ? "Conducta que interrumpe la clase" : "Disruptive Behavior", stars: "-15" },
                      { action: isSpanish ? "Faltas de respeto" : "Disrespect", stars: "-20" },
                      { action: isSpanish ? "Hacer trampa en los trabajos" : "Cheating on Work", stars: "-25" },
                      { action: isSpanish ? "Acoso escolar" : "Bullying", stars: "-30" },
                      { action: isSpanish ? "Uso indebido del teléfono" : "Phone Misuse", stars: "-10" },
                      { action: isSpanish ? "Trabajo incompleto" : "Incomplete Work", stars: "-5" },
                    ].map((r, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-red-100">
                        <span className="text-gray-700 text-xs font-medium">{r.action}</span>
                        <span className="text-[#96312e] font-bold text-xs whitespace-nowrap ml-2">{r.stars} {isSpanish ? "Estrellas" : "Stars"}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-3">{isSpanish ? "Las familias también pueden registrar consecuencias desde el Portal Familiar para conductas en casa." : "Parents can also deduct stars from the Parent Portal for behavior at home."}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-14 sm:py-20">
        <motion.div
          className="container"
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="grid gap-8 rounded-3xl bg-emerald-900 p-6 text-white sm:p-10 lg:grid-cols-[1.2fr_.8fr]">
            <div><p className="mb-4 text-xs font-bold uppercase tracking-[.16em] text-emerald-100">{isSpanish ? "El siguiente paso · Una conversación" : "The next step · A conversation"}</p><h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif mb-4">{isSpanish ? "¿Listo para unirte a la Academia de IA?" : "Ready to Join the AI Academy?"}</h2><p className="text-lg leading-8 text-white/85 max-w-2xl">{isSpanish ? "Ven a conocer cómo sería un día para tu estudiante. Conversa con Admisiones sobre objetivos, acompañamiento y la ruta presencial o en línea que mejor se adapte a tu familia." : "Come see what a day could look like for your child. Talk with Admissions about goals, support and the on-campus or online pathway that fits your family."}</p></div>
            <div className="flex flex-col justify-center gap-3"><a href="/contact" className={`inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#b83c37] px-5 py-3 text-sm font-bold text-white hover:bg-[#96312e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}>{isSpanish ? "Agenda una visita en familia" : "Book a parent tour"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></a><a href="/apply" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/40 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{isSpanish ? "Solicitar admisión" : "Apply for admission"}</a><a href="/contact" className="inline-flex min-h-11 items-center justify-center rounded-lg text-sm text-white/85 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{isSpanish ? "Contactar a Admisiones" : "Contact Admissions"}</a></div>
          </div>

          {/* Log In to Your Academy */}
          <div className="mt-8 rounded-2xl border border-emerald-900/15 bg-[#fcfbf6] p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="w-6 h-6 text-emerald-700" aria-hidden="true" />
              <h3 className="text-xl font-bold text-emerald-950">{isSpanish ? "¿Ya estás inscrito?" : "Already Enrolled?"}</h3>
            </div>
            <p className="text-emerald-950/75 text-sm leading-7 mb-5 max-w-3xl">
              {isSpanish ? <>Consulta tus sesiones Pomodoro, Estrellas, progreso y comunicación docente en <strong>Uni1 Stars Timeback</strong>. Para Typebridge, StarNet Quest y Amoxcalli, usa el acceso escolar independiente.</> : <>Review your Pomodoro sessions, Stars, progress and teacher communication in <strong>Uni1 Stars Timeback</strong>. For Typebridge, StarNet Quest and Amoxcalli, use the separate school-access portal.</>}
            </p>
            <div className="flex flex-wrap gap-3 items-center">
              <a
                href="https://uni1starstimeback.click/login"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-12 items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-5 py-3 rounded-lg text-sm ${focus}`}
              >
                <Star className="w-4 h-4" aria-hidden="true" />
                {isSpanish ? "Entrar a Stars Timeback" : "Log in to Stars Timeback"}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a href="/student-software" className={`inline-flex min-h-12 items-center rounded-lg border border-emerald-900/25 px-5 py-3 text-sm font-bold text-emerald-900 ${focus}`}>{isSpanish ? "Acceso a las tres herramientas escolares" : "Access the three school tools"}</a>
              <span className="text-emerald-950/60 text-xs">{isSpanish ? "Stars Timeback se abre en una nueva pestaña" : "Stars Timeback opens in a new tab"}</span>
            </div>
            <p className="text-emerald-950/60 text-xs leading-6 mt-4">
              {isSpanish ? <>¿Necesitas ayuda con tu acceso? <a href="/contact" className={`text-emerald-800 underline underline-offset-4 ${focus}`}>Contactar a Admisiones</a>.</> : <>Need help with your access? <a href="/contact" className={`text-emerald-800 underline underline-offset-4 ${focus}`}>Contact Admissions</a>.</>}
            </p>
          </div>
        </motion.div>
      </section>
      </main>
      <Footer />
    </div>
  );
}
