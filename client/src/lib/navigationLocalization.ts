import type { Language } from "@/contexts/LanguageContext";

// Reviewed site copy, shipped with the application. No visitor content is sent
// to a translation service and Academy/product names remain unchanged.
export const navigationSpanishLabels: Readonly<Record<string, string>> = {
  "Programs": "Programas",
  "Student Life": "Vida estudiantil",
  "Admissions": "Admisiones",
  "About": "Nuestra academia",
  "Contact": "Contacto",
  "AI Academy": "Academia de IA",
  "STEAM Curriculum": "Programa S.T.E.A.M.",
  "UNI Forex Course": "Curso UNI Forex",
  "Polyglot & LIOTA": "Programa Políglota y LIOTA",
  "English Placement": "Evaluación de nivel de inglés",
  "Skateboard Academy": "Academia de Skate",
  "Student Dashboard": "Panel del estudiante",
  "Student Council Voting": "Votación del Consejo Estudiantil",
  "Learning Software & Licenses": "Software educativo y licencias",
  "Worldschool Yucatán": "Worldschool Yucatán",
  "Athletics": "Desarrollo deportivo",
  "UNI1 Stars FC": "UNI1 Stars FC",
  "LIOTA Camps": "Campamentos LIOTA",
  "Schedule a Visit": "Agenda una visita",
  "New Family Guide": "Guía para nuevas familias",
  "Parent Stories": "Testimonios de familias",
  "Start an Application": "Inicia tu solicitud de admisión",
  "Complete Enrollment": "Completar inscripción",
  "Scholarships & Becas": "Becas y apoyo económico",
  "Choose STEAM Tracks": "Elige tus talleres S.T.E.A.M.",
  "Track an Application": "Consulta tu solicitud",
  "Our Academy": "Conoce nuestra academia",
  "Academy Data": "Resultados académicos",
  "Gallery & Videos": "Galería y videos",
  "LIOTA × UOIA Merch": "Tienda LIOTA × UOIA",
  "News & Updates": "Noticias y novedades",
  "Join Our Team": "Únete a nuestro equipo",
  "Coach Training": "Formación para docentes y entrenadores",
  "Teacher Training": "Formación docente",
};

export const navigationSpanishDescriptions: Readonly<Record<string, string>> = {
  "AI-supported learning blocks and STEAM electives": "Módulos de aprendizaje con IA y talleres S.T.E.A.M.",
  "Science, technology, engineering, arts, and math": "Ciencia, tecnología, ingeniería, artes y matemáticas",
  "Student financial literacy · education, not trading advice": "Educación financiera · no es asesoría de inversión",
  "Multilingual learning with the LIOTA partnership": "Aprendizaje de idiomas en colaboración con LIOTA",
  "Age-appropriate English level guidance": "Orientación sobre el nivel de inglés según la edad",
  "NIIK Skate partnership · Friday & Saturday public classes": "En alianza con NIIK Skate · viernes y sábados abiertos al público",
  "All student courses and community resources in one place": "Cursos y recursos de la comunidad en un solo lugar",
  "Special voting · use your student ID and private voting code": "Votación especial · usa tu ID de estudiante y código privado",
  "Tools & licenses · Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex & UNI1 Stars": "Herramientas y licencias · Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex y UNI1 Stars",
  "Our eco-community · Conkal Hub in development": "Nuestra eco-comunidad · espacio de Conkal en desarrollo",
  "Training, teamwork, and student athletic development": "Entrenamiento, trabajo en equipo y desarrollo deportivo estudiantil",
  "Football lessons and training games for young players": "Lecciones de fútbol y juegos de entrenamiento para jóvenes",
  "Seasonal camps for ages 4–18": "Campamentos de temporada para edades de 4 a 18 años",
  "Book a campus tour with Admissions": "Reserva un recorrido por el campus con Admisiones",
  "Downloads, tour guidance, and next steps": "Materiales descargables, orientación para tu visita y próximos pasos",
  "Real parent interviews about learning, English, and school life": "Entrevistas reales sobre aprendizaje, inglés y vida en la academia",
  "Begin your family’s UOIA application": "Comienza la solicitud de admisión de tu familia a UOIA",
  "Verify your email, upload required documents, and submit your full file": "Verifica tu correo, sube los documentos y envía tu expediente completo",
  "Merit, need-based, athletic, and sibling support": "Apoyo por mérito, necesidad económica, deporte y hermanos",
  "Select preferred afternoon learning tracks": "Selecciona los talleres de aprendizaje de la tarde",
  "Check your application progress": "Consulta el avance de tu solicitud de admisión",
  "Our mission, team, campuses, and story": "Nuestra misión, equipo, campus e historia",
  "Monthly public evidence and family reports": "Evidencia académica mensual e informes para familias",
  "A look at UOIA learning and community life": "Conoce el aprendizaje y la vida de nuestra comunidad UOIA",
  "Shirts and hats for our learning community": "Playeras y gorras para nuestra comunidad educativa",
  "Stories and updates from the academy": "Historias y novedades de nuestra academia",
  "Lead Learning Guide and educator opportunities": "Oportunidades para guías de aprendizaje y docentes",
  "Professional ESL and STEAM development": "Formación profesional en enseñanza de inglés y S.T.E.A.M.",
};

type NavigationCopy = { label: string; labelEs?: string; desc?: string; descEs?: string };
export function navigationLabel(item: NavigationCopy, language: Language): string {
  return language === "es" ? (item.labelEs ?? navigationSpanishLabels[item.label] ?? item.label) : item.label;
}
export function navigationDescription(item: NavigationCopy, language: Language): string {
  if (!item.desc) return "";
  return language === "es" ? (item.descEs ?? navigationSpanishDescriptions[item.desc] ?? item.desc) : item.desc;
}
