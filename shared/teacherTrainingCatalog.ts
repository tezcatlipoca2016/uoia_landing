/**
 * UOIA Teacher Training Institute — program catalog.
 * All program fees are quoted in USD and paid from the United States or from
 * outside Mexico (international card or USD bank transfer) directly to UOIA in
 * Mérida, Yucatán. Prices are displayed only inside collapsed native <details>
 * disclosures and are intentionally excluded from structured data.
 */
export type Bilingual = { en: string; es: string };

export type TeacherTrainingProgramId =
  | "intensive-6-weeks"
  | "professional-3-months"
  | "advanced-6-months";

export type TeacherTrainingProgram = {
  id: TeacherTrainingProgramId;
  name: Bilingual;
  tagline: Bilingual;
  weeks: number;
  liveHoursPerWeek: { onsite: number; online: number };
  onsiteUsd: number;
  onlineUsd: number;
  badge?: Bilingual;
  includes: Bilingual[];
  bestFor: Bilingual;
};

export const TEACHER_TRAINING_PATH = "/teacher-training";

export const TEACHER_TRAINING_PROGRAMS: readonly TeacherTrainingProgram[] = [
  {
    id: "intensive-6-weeks",
    name: { en: "6-Week Teacher Intensive", es: "Intensivo Docente de 6 semanas" },
    tagline: {
      en: "A fast, practical reset across STEAM, ESL and AI tools.",
      es: "Una actualización rápida y práctica en STEAM, ESL y herramientas de IA.",
    },
    weeks: 6,
    liveHoursPerWeek: { onsite: 20, online: 10 },
    onsiteUsd: 2490,
    onlineUsd: 1290,
    includes: [
      { en: "Foundations of ESL teaching (TKT-style language awareness)", es: "Fundamentos de la enseñanza de ESL (conciencia lingüística tipo TKT)" },
      { en: "STEAM project-based learning and makerspace basics", es: "Aprendizaje basado en proyectos STEAM y bases de makerspace" },
      { en: "Essential AI tools: lesson planning, differentiation and feedback", es: "Herramientas de IA esenciales: planeación, diferenciación y retroalimentación" },
      { en: "Two live teaching practice sessions with peer feedback", es: "Dos prácticas de enseñanza en vivo con retroalimentación entre pares" },
    ],
    bestFor: { en: "Teachers with a full-time job or summer break", es: "Docentes con empleo de tiempo completo o vacaciones de verano" },
  },
  {
    id: "professional-3-months",
    name: { en: "3-Month Professional Educator", es: "Educador Profesional de 3 meses" },
    tagline: {
      en: "The most popular plan: build skills, classroom routines and a teaching portfolio.",
      es: "El plan más elegido: desarrolla habilidades, rutinas de aula y un portafolio docente.",
    },
    weeks: 12,
    liveHoursPerWeek: { onsite: 20, online: 10 },
    onsiteUsd: 3890,
    onlineUsd: 1990,
    badge: { en: "Most popular", es: "Más elegido" },
    includes: [
      { en: "Everything in the 6-week intensive, paced over a full semester", es: "Todo el contenido del intensivo de 6 semanas, con ritmo semestral" },
      { en: "TESOL-methodology lesson design, assessment and error correction", es: "Diseño de clases, evaluación y corrección de errores con metodología TESOL" },
      { en: "Coding and robotics in the classroom (Scratch and micro:bit)", es: "Programación y robótica en el aula (Scratch y micro:bit)" },
      { en: "AI lesson-assistant workflows, prompt design and AI literacy", es: "Flujos de planeación con asistentes de IA, diseño de prompts y alfabetización en IA" },
      { en: "Supervised practicum in UOIA classrooms (onsite) or recorded micro-teaching (online)", es: "Práctica supervisada en aulas de UOIA (presencial) o microenseñanza grabada (en línea)" },
    ],
    bestFor: { en: "Educators who want a deeper, portfolio-ready upgrade", es: "Docentes que buscan un avance profundo y un portafolio listo" },
  },
  {
    id: "advanced-6-months",
    name: { en: "6-Month Advanced Educator", es: "Educador Avanzado de 6 meses" },
    tagline: {
      en: "Our longest program: a full teacher-leader pathway in bilingual Mérida.",
      es: "Nuestro programa más largo: una ruta completa hacia el liderazgo docente en la Mérida bilingüe.",
    },
    weeks: 24,
    liveHoursPerWeek: { onsite: 20, online: 10 },
    onsiteUsd: 6490,
    onlineUsd: 3490,
    badge: { en: "Longest stay · up to 180 days", es: "Estancia más larga · hasta 180 días" },
    includes: [
      { en: "Everything in the 3-month program, plus leadership modules", es: "Todo el contenido de 3 meses, más módulos de liderazgo" },
      { en: "Curriculum design and school-wide STEAM/ESL program planning", es: "Diseño curricular y planeación institucional de programas STEAM/ESL" },
      { en: "AI policy, data privacy and responsible classroom AI use", es: "Política de IA, privacidad de datos y uso responsable en el aula" },
      { en: "Coaching and mentoring skills for leading colleagues", es: "Habilidades de coaching y mentoría para liderar a colegas" },
      { en: "Extended practicum and a final capstone portfolio presented to faculty", es: "Práctica extendida y portafolio final presentado ante el profesorado" },
      { en: "One-on-one mentor sessions each month", es: "Sesiones de mentoría individual cada mes" },
    ],
    bestFor: { en: "Teachers, coordinators and department heads", es: "Docentes, coordinadores y jefaturas de departamento" },
  },
];

export type TeacherTrainingAddOn = { id: string; name: Bilingual; priceUsd: number; unit: Bilingual; note: Bilingual };

export const TEACHER_TRAINING_ADD_ONS: readonly TeacherTrainingAddOn[] = [
  { id: "homestay", name: { en: "Homestay with a Mérida host family", es: "Estancia con familia anfitriona en Mérida" }, priceUsd: 210, unit: { en: "per week · single room", es: "por semana · habitación individual" }, note: { en: "Subject to host availability.", es: "Sujeto a disponibilidad de familias anfitrionas." } },
  { id: "apartment", name: { en: "Furnished apartment share", es: "Departamento amueblado compartido" }, priceUsd: 290, unit: { en: "per week · utilities included", es: "por semana · servicios incluidos" }, note: { en: "Coordinated by our housing partner.", es: "Coordinado con nuestro aliado de vivienda." } },
  { id: "airport", name: { en: "Mérida airport pickup (MID)", es: "Traslado desde el aeropuerto de Mérida (MID)" }, priceUsd: 90, unit: { en: "one time, round trip", es: "una vez, ida y vuelta" }, note: { en: "Arrival and departure day.", es: "Día de llegada y de salida." } },
  { id: "spanish", name: { en: "Spanish for Teachers (live, 3 months)", es: "Español para docentes (en vivo, 3 meses)" }, priceUsd: 690, unit: { en: "add-on · onsite or online", es: "complemento · presencial o en línea" }, note: { en: "Two 90-minute classes per week.", es: "Dos clases de 90 minutos por semana." } },
  { id: "coaching", name: { en: "Private 1:1 coaching (5 sessions)", es: "Coaching individual 1:1 (5 sesiones)" }, priceUsd: 450, unit: { en: "per pack", es: "por paquete" }, note: { en: "Scheduled with a lead trainer.", es: "Se agenda con un formador principal." } },
  { id: "excursions", name: { en: "Weekend Mérida cultural pack", es: "Paquete cultural de fin de semana en Mérida" }, priceUsd: 390, unit: { en: "3 excursions", es: "3 excursiones" }, note: { en: "Celestún, Uxmal and a Mérida food tour.", es: "Celestún, Uxmal y un tour gastronómico por Mérida." } },
];

export const TEACHER_TRAINING_POLICIES = {
  depositUsd: 300,
  currency: "USD",
  groupDiscount: { minTeachers: 3, percent: 10 },
  groupPlus: { minTeachers: 6, percent: 15 },
};

export const formatUsd = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
