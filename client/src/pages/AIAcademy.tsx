import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, BookOpen, Globe, Music, Code, Leaf, Cpu, ChevronRight, Wifi, Users, Star, Zap, Calculator, PenTool, Keyboard, Languages } from "lucide-react";
import NavBar from "@/components/NavBar";
import ProgramStats from "@/components/ProgramStats";
import UniForexCourseCard from "@/components/UniForexCourseCard";
import { useLanguage } from "@/contexts/LanguageContext";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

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
  { icon: Globe, title: "Global Cohorts", desc: "Join students from 50+ countries in shared project rooms and electives." },
  { icon: Star, title: "Same Curriculum", desc: "Every elective, every Pomodoro block — fully available online." },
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
    { icon: Globe, title: "Cohortes globales", desc: "Únete a estudiantes de 50+ países en salas de proyectos y optativas compartidas." },
    { icon: Star, title: "Mismo currículo", desc: "Cada optativa y cada bloque Pomodoro están disponibles por completo en línea." },
    { icon: Clock, title: "Horarios flexibles", desc: "Coordinación consciente de zonas horarias para familias en distintas regiones." },
    { icon: Cpu, title: "Herramientas de aprendizaje con IA", desc: "Tutores de IA personalizados que se ajustan al ritmo y estilo de aprendizaje de cada estudiante." },
  ] : onlineFeatures;
  const dailyBlocks = isSpanish ? [
    { time: "8:00 AM – 10:00 AM", title: "Bloque central con IA", color: "from-blue-500 to-indigo-600", icon: "🧠", items: ["Matemáticas (20 min)", "Lectura (20 min)", "Mecanografía (20 min)", "Escritura (20 min)", "Idiomas (20 min)", "3 pausas de 5 min"] },
    { time: "10:00 AM – 10:30 AM", title: "Recreo y nutrición", color: "from-green-500 to-teal-500", icon: "🌿", items: ["Juego al aire libre", "Refrigerio saludable", "Tiempo social", "Movimiento y ejercicio"] },
    { time: "10:30 AM – 2:30 PM", title: "Talleres S.T.E.A.M.", color: "from-orange-500 to-red-600", icon: "⚡", items: ["Elige tus optativas", "Aprendizaje basado en proyectos", "Colaboración en equipo", "Docentes especialistas", "Entregables reales"] },
  ] : [
    { time: "8:00 AM – 10:00 AM", title: "AI Core Block", color: "from-blue-500 to-indigo-600", icon: "🧠", items: ["Math (20 min)", "Reading (20 min)", "Typing (20 min)", "Writing (20 min)", "Languages (20 min)", "3 × 5-min breaks"] },
    { time: "10:00 AM – 10:30 AM", title: "Recess & Nutrition", color: "from-green-500 to-teal-500", icon: "🌿", items: ["Outdoor play", "Healthy snack", "Social time", "Movement & exercise"] },
    { time: "10:30 AM – 2:30 PM", title: "STEAM Workshops", color: "from-orange-500 to-red-600", icon: "⚡", items: ["Choose your electives", "Project-based learning", "Team collaboration", "Expert instructors", "Real deliverables"] },
  ];

  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-24 lg:pt-32 pb-20 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 overflow-hidden">
        {/* Animated grid background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(99,179,237,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(99,179,237,0.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px"
          }} />
        </div>
        <div className="absolute top-20 right-10 w-96 h-96 bg-blue-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-purple-500 rounded-full opacity-10 blur-3xl" />

        <div className="container relative z-10">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Cpu className="w-4 h-4" />
              {isSpanish ? "Impulsado por IA · Motivado por la curiosidad" : "Powered by AI · Driven by Curiosity"}
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black mb-6 text-white leading-tight">
              {isSpanish ? "La " : "The "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">{isSpanish ? "Academia de IA" : "AI Academy"}</span>
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-xl lg:text-2xl text-blue-100/80 mb-8 max-w-3xl mx-auto leading-relaxed">
              {isSpanish ? "Una estructura diaria de aprendizaje: dos horas de habilidades fundamentales con apoyo de IA por la mañana y talleres STEAM prácticos por la tarde. Cada estudiante avanza con objetivos y acompañamiento." : "A daily learning structure: two hours of AI-supported core skills in the morning and hands-on STEAM workshops in the afternoon. Each student progresses with goals and support."}
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold shadow-lg shadow-blue-500/30">
                <a href="/apply">{isSpanish ? "Inscríbete en la Academia de IA" : "Enroll in AI Academy"} <ArrowRight className="w-5 h-5 ml-2" /></a>
              </Button>
              <Button asChild size="lg" className="bg-white/10 border border-white/20 text-white hover:bg-white/20 font-semibold">
                <a href="#schedule">{isSpanish ? "Ver horario diario" : "View Daily Schedule"}</a>
              </Button>
            </motion.div>

            {/* Quick stats */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
              {[
                { num: "6", label: isSpanish ? "Sesiones de enfoque / día" : "Focus Sessions / Day" },
                { num: "9", label: isSpanish ? "Áreas optativas STEAM" : "STEAM Elective Areas" },
                { num: "20 min", label: isSpanish ? "Bloques de enfoque" : "Focus Blocks" },
                { num: isSpanish ? "En línea" : "Online", label: isSpanish ? "Ruta disponible" : "Pathway available" },
              ].map((s, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                  <div className="text-3xl font-black text-blue-300">{s.num}</div>
                  <div className="text-xs text-blue-200/70 font-semibold uppercase tracking-wide mt-1">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <ProgramStats compact />

      {/* Pomodoro Explanation */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="container">
          <motion.div
            className="text-center mb-12"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-blue-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Clock className="w-5 h-5" />
              {isSpanish ? "El método de enfoque" : "The Focus Method"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "Bloque matutino: " : "Morning Block: "}
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{isSpanish ? "2 horas de enfoque" : "2 Hours of Focus"}</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {isSpanish ? "Ciclos de 20 minutos de enfoque con pausas breves. El equipo docente revisa el progreso individual y ajusta el apoyo; el tiempo para dominar cada habilidad varía según el estudiante." : "20-minute focus cycles with short breaks. Teachers review individual progress and adjust support; time to master each skill varies by student."}
            </p>
          </motion.div>

          {/* Pomodoro visual explainer */}
          <motion.div
            className="max-w-3xl mx-auto mb-16 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-2xl"
            initial={{ opacity: 0, scale: 0.95 }}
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
                <p className="text-blue-100 leading-relaxed mb-4">
                  {isSpanish ? "Usamos ciclos de atención y pausas como una estructura práctica para organizar el trabajo diario. No sustituyen la enseñanza ni garantizan un resultado: el progreso se revisa de forma individual con docentes y familias." : "We use attention cycles and breaks as a practical structure for daily work. They do not replace teaching or guarantee an outcome: progress is reviewed individually with teachers and families."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(isSpanish ? ["Metas claras", "Pausas intencionales", "Seguimiento docente", "Progreso individual"] : ["Clear goals", "Intentional breaks", "Teacher review", "Individual progress"]).map(tag => (
                    <span key={tag} className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Schedule timeline */}
          <div id="schedule" className="max-w-4xl mx-auto space-y-3">
            {morningSchedule.map((session, idx) => (
              <motion.div
                key={idx}
                className={`flex items-center gap-4 rounded-2xl p-4 border-2 ${
                  session.type === "break"
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-gray-100 shadow-md hover:shadow-lg transition-shadow"
                }`}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${session.color} flex items-center justify-center flex-shrink-0 shadow-md`}>
                  <session.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-black text-gray-900 text-lg">{nativeSchedule[idx]?.[0] ?? session.subject}</span>
                    {session.type === "break" && (
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{isSpanish ? "PAUSA" : "BREAK"}</span>
                    )}
                    {session.type === "focus" && (
                      <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">{isSpanish ? "20 MIN DE ENFOQUE" : "20 MIN FOCUS"}</span>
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

      {/* STEAM Workshops */}
      {/* ===== THREE-TRACK ELECTIVES SECTION ===== */}
      <section className="py-24 bg-gradient-to-b from-white to-slate-50">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-orange-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Zap className="w-5 h-5" />
              {isSpanish ? "Bloque de la tarde" : "Afternoon Block"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              {isSpanish ? "4 horas de " : "4 Hours of "}
              <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">{isSpanish ? "talleres S.T.E.A.M." : "STEAM Workshops"}</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {isSpanish ? "Cada estudiante elige lo que le entusiasma. Sin una ruta única impuesta: aprendizaje profundo y significativo que desarrolla habilidades para el mundo real." : "Every student chooses what they love. No forced curriculum — just deep, joyful learning that builds real-world skills."}
            </p>
          </motion.div>

          {/* ---- ELEMENTARY: 6-Week Rotation Wheel ---- */}
          <motion.div
            className="mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white font-black text-sm shadow-lg">K–5</div>
              <div>
                <h3 className="text-2xl font-black text-gray-900">{isSpanish ? "Primaria — rueda de rotación de 6 semanas" : "Elementary — 6-Week Rotation Wheel"}</h3>
                <p className="text-gray-500 text-sm">{isSpanish ? "Cada 6 semanas, el alumnado rota a una nueva optativa para conocer distintas áreas antes de elegir un enfoque." : "Every 6 weeks students rotate to a new elective, getting broad exposure to all subjects before choosing a focus."}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {activeElementaryElectives.map((el, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all p-4 text-center border border-gray-100 hover:border-gray-200 cursor-default"
                >
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${el.color} flex items-center justify-center text-xl mx-auto mb-2 shadow-sm`}>
                    {el.icon}
                  </div>
                  <div className="text-xs font-bold text-gray-800 leading-tight">{el.title}</div>
                  <div className={`text-xs mt-1 px-1.5 py-0.5 rounded-full bg-gradient-to-r ${el.color} text-white font-semibold inline-block`}>{el.tag}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
              <span className="text-xl">🔄</span>
              <span><strong>{isSpanish ? "Modelo de rotación:" : "Rotation model:"}</strong> {isSpanish ? "Durante el ciclo escolar, el alumnado de primaria conoce cada área y descubre qué despierta su interés antes de elegir una ruta." : "Elementary students experience every subject over the school year, discovering what sparks their passion before committing to a track."}</span>
            </div>
          </motion.div>

          {/* ---- MIDDLE SCHOOL: Student-Selected ---- */}
          <motion.div
            className="mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center text-white font-black text-sm shadow-lg">6–8</div>
              <div>
                <h3 className="text-2xl font-black text-gray-900">{isSpanish ? "Secundaria — optativas elegidas por el estudiante" : "Middle School — Student-Selected Electives"}</h3>
                <p className="text-gray-500 text-sm">{isSpanish ? "El alumnado elige de 2 a 3 optativas por semestre según sus intereses. Profundización, no solo una introducción." : "Students choose 2–3 electives per semester based on their interests. Deep dives, not surface exposure."}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeMiddleElectives.map((elective, idx) => (
                <div
                  key={idx}
                  className={`relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 ${
                    elective.featured ? "border-cyan-400 ring-2 ring-cyan-200" : "border-transparent hover:border-gray-200"
                  }`}
                >
                  {elective.featured && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3" /> {isSpanish ? "NUEVO" : "NEW"}
                    </div>
                  )}
                  <div className={`h-2 bg-gradient-to-r ${elective.color}`} />
                  <div className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <span className="text-3xl">{elective.icon}</span>
                      <div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${elective.color} text-white`}>
                          {elective.tag}
                        </span>
                        <h3 className="text-lg font-black text-gray-900 mt-1 leading-tight">{elective.title}</h3>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed mb-3">{elective.desc}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {elective.skills.map((skill: string) => (
                        <span key={skill} className="bg-gray-100 text-gray-700 text-xs font-semibold px-2 py-0.5 rounded-lg">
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
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center text-white font-black text-sm shadow-lg">9–12</div>
              <div>
                <h3 className="text-2xl font-black text-gray-900">{isSpanish ? "Preparatoria — optativas elegidas por el estudiante" : "High School — Student-Selected Electives"}</h3>
                <p className="text-gray-500 text-sm">{isSpanish ? "Rutas avanzadas con portafolios reales. El alumnado egresa con trabajos que demuestran lo que puede hacer." : "Advanced tracks with real portfolio outcomes. Students graduate with work that speaks for itself."}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeHighSchoolElectives.map((elective, idx) => (
                <div
                  key={idx}
                  className={`relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 ${
                    elective.featured ? "border-violet-400 ring-2 ring-violet-200" : "border-transparent hover:border-gray-200"
                  }`}
                >
                  {elective.featured && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3" /> {isSpanish ? "NUEVO" : "NEW"}
                    </div>
                  )}
                  <div className={`h-2 bg-gradient-to-r ${elective.color}`} />
                  <div className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <span className="text-3xl">{elective.icon}</span>
                      <div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${elective.color} text-white`}>
                          {elective.tag}
                        </span>
                        <h3 className="text-lg font-black text-gray-900 mt-1 leading-tight">{elective.title}</h3>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed mb-3">{elective.desc}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {elective.skills.map((skill: string) => (
                        <span key={skill} className="bg-gray-100 text-gray-700 text-xs font-semibold px-2 py-0.5 rounded-lg">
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
            className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-3xl p-10 text-white text-center shadow-2xl"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-6xl mb-4">📜</div>
            <h3 className="text-3xl font-black mb-3">{isSpanish ? "Regla escolar #1" : "School Rule #1"}</h3>
            <p className="text-2xl font-bold text-white/90 max-w-2xl mx-auto">
              {isSpanish ? "El alumnado AMA la escuela." : "Students LOVE School."}
            </p>
            <p className="text-white/80 mt-4 text-lg max-w-xl mx-auto">
              {isSpanish ? "Cada clase, optativa y sesión de enfoque se diseña con una meta: que el alumnado quiera regresar mañana con entusiasmo." : "Every class, every elective, every Pomodoro session is designed with one goal: to make students genuinely excited to come back tomorrow."}
            </p>
          </motion.div>
        </div>
      </section>

      {/* STEAM in Action Photo Gallery */}
      <section className="py-20 bg-white">
        <div className="container">
          <motion.div
            className="text-center mb-12"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 text-orange-600 uppercase text-sm font-bold tracking-widest mb-4">
              <Leaf className="w-5 h-5" />
              {isSpanish ? "Nuestro alumnado en acción" : "Our Students in Action"}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              STEAM{" "}
              <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">{isSpanish ? "vida en el campus" : "Campus Life"}</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {isSpanish ? "Fotos reales de nuestro campus de Conkal: estudiantes que aprenden, compiten y crean cada día." : "Real photos from our Conkal campus — students learning, competing, and creating every day."}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.div
              variants={fadeInUp}
              className="relative rounded-3xl overflow-hidden shadow-xl group"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src="/manus-storage/uoia_chess_tournament_e0534a1c.jpg"
                alt={isSpanish ? "Estudiantes de UOIA compitiendo en un torneo de ajedrez" : "UOIA students competing in chess tournament"}
                className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-white font-bold text-base">{isSpanish ? "Ajedrez y pensamiento estratégico" : "Chess & Strategic Thinking"}</p>
                <p className="text-white/75 text-sm">{isSpanish ? "La competencia de ajedrez fortalece el pensamiento crítico." : "Tournament-level competition builds critical thinking."}</p>
              </div>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="relative rounded-3xl overflow-hidden shadow-xl group"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src="/manus-storage/uoia_botany_garden_def8d4d5.jpg"
                alt={isSpanish ? "Estudiantes de UOIA trabajando en el jardín botánico escolar" : "UOIA students working in the school botany garden"}
                className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-white font-bold text-base">{isSpanish ? "Botánica y ciencias ambientales" : "Botany & Environmental Science"}</p>
                <p className="text-white/75 text-sm">{isSpanish ? "Principios Solarpunk en nuestro jardín escolar." : "Solarpunk principles in our school garden."}</p>
              </div>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="relative rounded-3xl overflow-hidden shadow-xl group"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src="/manus-storage/uoia_guitar_music_351546ac.jpg"
                alt={isSpanish ? "Estudiante de UOIA tocando la guitarra en clase de música" : "UOIA student playing guitar in music class"}
                className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-white font-bold text-base">{isSpanish ? "Música y banda" : "Music & Band"}</p>
                <p className="text-white/75 text-sm">{isSpanish ? "El alumnado forma bandas y se presenta en eventos escolares." : "Students form real bands and perform at school events."}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Online Program */}
      <section className="py-24 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px"
          }} />
        </div>
        <div className="container relative z-10">
          <motion.div
            className="text-center mb-16"
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Wifi className="w-4 h-4" />
              {isSpanish ? "Disponible totalmente en línea" : "Fully Online Available"}
            </div>
            <div className="mx-auto mb-5 w-fit rounded-full border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-black text-cyan-100">
              {isSpanish ? "4 horas diarias · US$199/mes" : "4 hours daily · US$199/month"} <span className="font-semibold text-cyan-200">· ≈ MX$3,400/{isSpanish ? "mes" : "month"}</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-white">
              {isSpanish ? "Aprende desde " : "Learn From "}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{isSpanish ? "cualquier lugar del mundo" : "Anywhere in the World"}</span>
            </h2>
            <p className="text-xl text-blue-100/80 max-w-2xl mx-auto">
              {isSpanish ? "Cada clase, optativa y sesión de enfoque está disponible totalmente en línea, con un equipo de acompañamiento dedicado." : "Every class, every elective, and every Pomodoro session is available 100% online with a full dedicated support team."}
            </p>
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
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
                whileHover={{ scale: 1.02 }}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">{feature.title}</h3>
                <p className="text-blue-200/70 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="text-center mt-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Button asChild size="lg" className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold text-lg px-10 shadow-lg shadow-cyan-500/30">
              <a href="/apply">{isSpanish ? "Solicita inscripción en línea" : "Apply for Online Enrollment"} <ArrowRight className="w-5 h-5 ml-2" /></a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Daily Structure Summary */}
      <section className="py-20 bg-white">
        <div className="container">
          <motion.div
            className="max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black mb-4">{isSpanish ? "Un día completo en la " : "A Full Day at "}<span className="text-blue-600">{isSpanish ? "Academia de IA" : "AI Academy"}</span></h2>
              <p className="text-gray-600 text-lg">{isSpanish ? "Desde el enfoque de la mañana hasta los proyectos de la tarde: cada minuto tiene un propósito." : "From morning focus to afternoon passion projects — every minute is intentional."}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {dailyBlocks.map((block, idx) => (
                <motion.div
                  key={idx}
                  className="rounded-2xl overflow-hidden shadow-lg border border-gray-100"
                  whileHover={{ y: -4 }}
                >
                  <div className={`bg-gradient-to-r ${block.color} p-5 text-white`}>
                    <div className="text-3xl mb-2">{block.icon}</div>
                    <div className="text-xs font-bold opacity-80 uppercase tracking-wide">{block.time}</div>
                    <div className="text-xl font-black mt-1">{block.title}</div>
                  </div>
                  <div className="p-5 bg-white">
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
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="container">
          <motion.div
            className="max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left: Description */}
              <div>
                <div className="inline-flex items-center gap-2 text-yellow-600 uppercase text-sm font-bold tracking-widest mb-4">
                  <Star className="w-5 h-5" />
                  {isSpanish ? "Plataforma de participación estudiantil" : "Student Engagement Platform"}
                </div>
                <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight">
                  Uni1{" "}
                  <a
                    href="https://uni1starstimeback.click"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent hover:underline decoration-yellow-400"
                  >
                    Stars Timeback
                  </a>
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  {isSpanish ? <>Cada estudiante de Universal One gana <strong>Estrellas</strong>, nuestra moneda escolar de reconocimiento al esfuerzo, los logros y el buen carácter. Las Estrellas se registran en tiempo real mediante la plataforma <strong>Uni1 Stars Timeback</strong>, visible para estudiantes, familias y docentes.</> : <>Every student at Universal One earns <strong>Stars</strong> — our school-wide reward currency that recognizes effort, achievement, and great character. Stars are tracked in real time through the <strong>Uni1 Stars Timeback</strong> platform, visible to students, parents, and teachers at all times.</>}
                </p>
                <p className="text-gray-600 leading-relaxed mb-8">
                  {isSpanish ? "Las familias tienen su propio portal para seguir el saldo de Estrellas de su estudiante, revisar los registros de actividad e incluso agregar o quitar Estrellas desde casa, reforzando los mismos valores en la escuela y en el hogar. El equipo docente otorga Estrellas por completar sesiones Pomodoro, realizar trabajos destacados, ayudar a compañeros y demostrar los valores fundamentales de la escuela." : "Parents have their own portal to monitor their child's star balance, view activity logs, and even add or remove stars from home — reinforcing the same values at school and at home. Teachers award stars for completing Pomodoro sessions, excellent work, helping classmates, and demonstrating the school's core values."}
                </p>
                <div className="flex flex-wrap gap-3 mb-8">
                  {[
                      { emoji: "⭐", label: isSpanish ? "Gana Estrellas cada día" : "Earn Stars Daily" },
                      { emoji: "👨‍👩‍👧", label: isSpanish ? "Portal familiar" : "Parent Portal" },
                      { emoji: "📊", label: isSpanish ? "Seguimiento en vivo" : "Live Tracking" },
                      { emoji: "🎁", label: isSpanish ? "Canjea recompensas" : "Redeem Rewards" },
                      { emoji: "🏫", label: isSpanish ? "Panel docente" : "Teacher Dashboard" },
                      { emoji: "🏠", label: isSpanish ? "Conexión hogar y escuela" : "Home + School Sync" },
                  ].map(f => (
                    <span key={f.label} className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm font-semibold px-3 py-1.5 rounded-full">
                      {f.emoji} {f.label}
                    </span>
                  ))}
                </div>
                <a
                  href="https://uni1starstimeback.click"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-yellow-500/30 transition-all hover:scale-105"
                >
                  <Star className="w-5 h-5" />
                  {isSpanish ? "Abrir plataforma de Estrellas" : "Open Stars Platform"}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Right: Stars breakdown cards */}
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-6">
                  <h3 className="font-black text-gray-900 text-lg mb-3 flex items-center gap-2">
                    <span className="text-2xl">⭐</span> {isSpanish ? "Cómo gana Estrellas el alumnado" : "How Students Earn Stars"}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {[
                      { action: isSpanish ? "Completar una sesión Pomodoro" : "Complete Pomodoro Session", stars: "+10 ⭐" },
                      { action: isSpanish ? "Calificación perfecta en una tarea" : "Perfect Score on Assignment", stars: "+25 ⭐" },
                      { action: isSpanish ? "Ayudar a un compañero" : "Help a Classmate", stars: "+15 ⭐" },
                      { action: isSpanish ? "Puntualidad diaria (toda la semana)" : "On Time Every Day (Week)", stars: "+30 ⭐" },
                      { action: isSpanish ? "Proyecto STEAM completado" : "STEAM Project Completed", stars: "+50 ⭐" },
                      { action: isSpanish ? "Actos de amabilidad" : "Acts of Kindness", stars: "+20 ⭐" },
                    ].map((r, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-yellow-100">
                        <span className="text-gray-700 text-xs font-medium">{r.action}</span>
                        <span className="text-yellow-600 font-black text-xs whitespace-nowrap ml-2">{r.stars}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-6">
                  <h3 className="font-black text-gray-900 text-lg mb-3 flex items-center gap-2">
                    <span className="text-2xl">⚠️</span> {isSpanish ? "Responsabilidad (resta Estrellas)" : "Accountability (Minus Stars)"}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {[
                      { action: isSpanish ? "Conducta que interrumpe la clase" : "Disruptive Behavior", stars: "-15 ⭐" },
                      { action: isSpanish ? "Faltas de respeto" : "Disrespect", stars: "-20 ⭐" },
                      { action: isSpanish ? "Hacer trampa en los trabajos" : "Cheating on Work", stars: "-25 ⭐" },
                      { action: isSpanish ? "Acoso escolar" : "Bullying", stars: "-30 ⭐" },
                      { action: isSpanish ? "Uso indebido del teléfono" : "Phone Misuse", stars: "-10 ⭐" },
                      { action: isSpanish ? "Trabajo incompleto" : "Incomplete Work", stars: "-5 ⭐" },
                    ].map((r, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-red-100">
                        <span className="text-gray-700 text-xs font-medium">{r.action}</span>
                        <span className="text-red-500 font-black text-xs whitespace-nowrap ml-2">{r.stars}</span>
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
      <section className="py-20 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
        <motion.div
          className="container text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
            {isSpanish ? "¿Listo para unirte a la Academia de IA?" : "Ready to Join the AI Academy?"}
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            {isSpanish ? "La inscripción está abierta para estudiantes presenciales y en línea. Comienza el camino de tu estudiante hoy." : "Enrollment is open for in-person and online students. Secure your child's spot today."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button asChild size="lg" className="bg-white text-blue-700 hover:bg-gray-100 font-bold text-base shadow-lg">
              <a href="/apply">{isSpanish ? "Solicitar ahora" : "Apply Now"} <ArrowRight className="w-5 h-5 ml-2" /></a>
            </Button>
            <Button asChild size="lg" className="bg-white/20 text-white hover:bg-white/30 border-2 border-white font-bold text-base">
              <a href="/contact">{isSpanish ? "Contactar a Admisiones" : "Contact Admissions"}</a>
            </Button>
          </div>

          {/* Log In to Your Academy */}
          <div className="max-w-2xl mx-auto bg-white/10 border-2 border-yellow-400/40 rounded-2xl p-8 backdrop-blur-sm">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Star className="w-7 h-7 text-yellow-400" />
              <h3 className="text-2xl font-black text-white">{isSpanish ? "¿Ya estás inscrito?" : "Already Enrolled?"}</h3>
            </div>
            <p className="text-white/70 text-base mb-6">
              {isSpanish ? <>Accede a tus sesiones diarias Pomodoro, sigue tus Estrellas, revisa tu progreso y conéctate con tus docentes dentro de la plataforma <strong className="text-yellow-300">Uni1 Stars Timeback</strong>. Aquí es donde el aprendizaje real ocurre cada día.</> : <>Access your daily Pomodoro sessions, track your Stars, view your progress, and connect with your teachers — all inside the <strong className="text-yellow-300">Uni1 Stars Timeback</strong> platform. This is where the real learning happens every day.</>}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <a
                href="https://uni1starstimeback.click/login"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-black px-8 py-3 rounded-xl shadow-lg shadow-yellow-500/30 transition-all hover:scale-105 text-base"
              >
                <Star className="w-5 h-5" />
                {isSpanish ? "Entrar a tu Academia" : "Log In to Your Academy"}
                <ArrowRight className="w-4 h-4" />
              </a>
              <span className="text-white/40 text-sm">{isSpanish ? "Se abre en una nueva pestaña" : "Opens in a new tab"}</span>
            </div>
            <p className="text-white/40 text-xs mt-4">
              {isSpanish ? <>¿Aún no estás inscrito? <a href="/apply" className="text-teal-300 hover:underline">Solicita admisión</a> para recibir tus datos de acceso.</> : <>Not enrolled yet? <a href="/apply" className="text-teal-300 hover:underline">Apply for admission</a> to get your login credentials.</>}
            </p>
          </div>
        </motion.div>
      </section>
      <Footer />
    </div>
  );
}
