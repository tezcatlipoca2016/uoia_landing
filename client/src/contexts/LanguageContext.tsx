import { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "es";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
});

// ── Translation Dictionary ────────────────────────────────────────────────────
export const translations: Record<Language, Record<string, string>> = {
  en: {
    // NavBar
    "nav.home": "Home",
    "nav.academy": "Academy",
    "nav.athletics": "Athletics",
    "nav.media": "Media",
    "nav.apply": "Apply",
    "nav.track": "Track Application",
    "nav.blog": "Blog",
    "nav.about": "About",
    "nav.contact": "Contact",
    "nav.enroll": "Enroll Now",
    "nav.cms": "CMS",
    "nav.lang": "ES",

    // Home Hero
    "home.badge": "Welcome to the Future of Education",
    "home.hero.title1": "Universal One",
    "home.hero.title2": "International",
    "home.hero.title3": "Academy",
    "home.hero.subtitle": "Empowering the next generation of Knowledge Seekers through S.T.E.A.M. innovation, global citizenship, and creative leadership.",
    "home.hero.cta1": "Apply for Admission",
    "home.hero.cta2": "Scholarship & Admissions",
    "home.hero.badge": "Global Campus",
    "home.hero.badgeSub": "Connecting Minds",

    // Home Stats
    "home.stats.scholarships": "Scholarships",
    "home.stats.countries": "Countries",
    "home.stats.steam": "S.T.E.A.M. Focus",
    "home.stats.campuses": "Global Campuses",

    // Home Philosophy
    "home.philosophy.label": "Our Philosophy",
    "home.philosophy.title": "Where Nature Meets Technology",
    "home.philosophy.body": "At UOIA, we believe in a Solarpunk future where technology harmonizes with the natural world. Our curriculum is designed to foster:",
    "home.philosophy.item1": "Critical Thinking: Solving real-world problems.",
    "home.philosophy.item2": "Creative Expression: Art as a catalyst for innovation.",
    "home.philosophy.item3": "Global Citizenship: Understanding our interconnected world.",
    "home.philosophy.cta": "Read Our Mission",

    // Home STEAM
    "home.steam.title": "A Holistic S.T.E.A.M. Approach",
    "home.steam.subtitle": "Science, Technology, Engineering, Arts, and Mathematics integrated into every lesson.",

    // Home Journey
    "home.journey.title": "Your Child's Journey",
    "home.journey.subtitle": "Tailored educational pathways for every stage of development.",
    "home.journey.early.age": "Ages 3-6",
    "home.journey.early.title": "Early Years",
    "home.journey.early.desc": "Play-based learning that sparks curiosity and builds a strong foundation in S.T.E.A.M. concepts.",
    "home.journey.primary.age": "Ages 7-11",
    "home.journey.primary.title": "Primary",
    "home.journey.primary.desc": "Hands-on projects, robotics, and environmental science to develop critical thinking skills.",
    "home.journey.secondary.age": "Ages 12-18",
    "home.journey.secondary.title": "Secondary",
    "home.journey.secondary.desc": "Advanced curriculum preparing students for university and leadership in a global society.",
    "home.journey.learnMore": "Learn More",

    // Home Athletics
    "home.athletics.title": "International Athletic Excellence",
    "home.athletics.subtitle": "Elite training programs with professional coaches and global opportunities.",

    // Home Community
    "home.community.title": "Global Community",
    "home.community.subtitle": "Students from 50+ countries learning and growing together.",

    // Home Testimonials
    "home.testimonials.title": "Voices of the Future",
    "home.testimonials.subtitle": "Hear from our community of parents and students.",

    // Home CTA
    "home.cta.title": "Begin Your Journey",
    "home.cta.subtitle": "Join thousands of families who have chosen Universal One International Academy for their children's future.",
    "home.cta.apply": "Apply Now",
    "home.cta.contact": "Contact Us",

    // About
    "about.hero.title": "About Universal One",
    "about.hero.subtitle": "A visionary institution redefining education for the 21st century.",
    "about.mission.title": "Our Mission",
    "about.mission.body": "Universal One International Academy exists to cultivate the next generation of global leaders, innovators, and compassionate citizens through a transformative S.T.E.A.M. education rooted in Solarpunk values.",

    // Apply
    "apply.hero.title": "Apply for Admission",
    "apply.hero.subtitle": "Begin your child's journey at Universal One International Academy.",
    "apply.form.firstName": "Student First Name",
    "apply.form.lastName": "Student Last Name",
    "apply.form.age": "Student Age",
    "apply.form.parentName": "Parent / Guardian Name",
    "apply.form.email": "Email Address",
    "apply.form.phone": "Phone Number",
    "apply.form.country": "Country",
    "apply.form.program": "Program of Interest",
    "apply.form.message": "Tell us about your child",
    "apply.form.submit": "Submit Application",
    "apply.form.submitting": "Submitting...",

    // Contact
    "contact.hero.title": "Contact Us",
    "contact.hero.subtitle": "We'd love to hear from you. Reach out to our admissions team.",
    "contact.form.name": "Your Name",
    "contact.form.email": "Email Address",
    "contact.form.message": "Message",
    "contact.form.submit": "Send Message",

    // Athletics
    "athletics.hero.title": "Athletic Excellence",
    "athletics.hero.subtitle": "Elite training programs for student-athletes with global ambitions.",

    // Blog
    "blog.title": "News & Updates",
    "blog.subtitle": "Stories, announcements, and insights from the Universal One community.",
    "blog.readMore": "Read More",
    "blog.noPosts": "No posts published yet.",

    // Footer
    "footer.rights": "All rights reserved.",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Service",
  },

  es: {
    // NavBar
    "nav.home": "Inicio",
    "nav.academy": "Academia",
    "nav.athletics": "Atletismo",
    "nav.media": "Medios",
    "nav.apply": "Aplicar",
    "nav.track": "Seguimiento",
    "nav.blog": "Blog",
    "nav.about": "Nosotros",
    "nav.contact": "Contacto",
    "nav.enroll": "Inscríbete",
    "nav.cms": "CMS",
    "nav.lang": "EN",

    // Home Hero
    "home.badge": "Bienvenido al Futuro de la Educación",
    "home.hero.title1": "Universal One",
    "home.hero.title2": "Academia",
    "home.hero.title3": "Internacional",
    "home.hero.subtitle": "Empoderando a la próxima generación de Buscadores del Conocimiento a través de la innovación S.T.E.A.M., la ciudadanía global y el liderazgo creativo.",
    "home.hero.cta1": "Solicitar Admisión",
    "home.hero.cta2": "Becas y Admisiones",
    "home.hero.badge": "Campus Global",
    "home.hero.badgeSub": "Conectando Mentes",

    // Home Stats
    "home.stats.scholarships": "Becas",
    "home.stats.countries": "Países",
    "home.stats.steam": "Enfoque S.T.E.A.M.",
    "home.stats.campuses": "Campus Globales",

    // Home Philosophy
    "home.philosophy.label": "Nuestra Filosofía",
    "home.philosophy.title": "Donde la Naturaleza se Encuentra con la Tecnología",
    "home.philosophy.body": "En UOIA, creemos en un futuro Solarpunk donde la tecnología se armoniza con el mundo natural. Nuestro currículo está diseñado para fomentar:",
    "home.philosophy.item1": "Pensamiento Crítico: Resolviendo problemas del mundo real.",
    "home.philosophy.item2": "Expresión Creativa: El arte como catalizador de la innovación.",
    "home.philosophy.item3": "Ciudadanía Global: Comprendiendo nuestro mundo interconectado.",
    "home.philosophy.cta": "Leer Nuestra Misión",

    // Home STEAM
    "home.steam.title": "Un Enfoque Holístico S.T.E.A.M.",
    "home.steam.subtitle": "Ciencia, Tecnología, Ingeniería, Artes y Matemáticas integradas en cada lección.",

    // Home Journey
    "home.journey.title": "El Camino de Tu Hijo",
    "home.journey.subtitle": "Rutas educativas personalizadas para cada etapa del desarrollo.",
    "home.journey.early.age": "Edades 3-6",
    "home.journey.early.title": "Primera Infancia",
    "home.journey.early.desc": "Aprendizaje basado en el juego que despierta la curiosidad y construye una base sólida en conceptos S.T.E.A.M.",
    "home.journey.primary.age": "Edades 7-11",
    "home.journey.primary.title": "Primaria",
    "home.journey.primary.desc": "Proyectos prácticos, robótica y ciencias ambientales para desarrollar habilidades de pensamiento crítico.",
    "home.journey.secondary.age": "Edades 12-18",
    "home.journey.secondary.title": "Secundaria",
    "home.journey.secondary.desc": "Currículo avanzado que prepara a los estudiantes para la universidad y el liderazgo en una sociedad global.",
    "home.journey.learnMore": "Saber Más",

    // Home Athletics
    "home.athletics.title": "Excelencia Atlética Internacional",
    "home.athletics.subtitle": "Programas de entrenamiento de élite con entrenadores profesionales y oportunidades globales.",

    // Home Community
    "home.community.title": "Comunidad Global",
    "home.community.subtitle": "Estudiantes de más de 50 países aprendiendo y creciendo juntos.",

    // Home Testimonials
    "home.testimonials.title": "Voces del Futuro",
    "home.testimonials.subtitle": "Escucha a nuestra comunidad de padres y estudiantes.",

    // Home CTA
    "home.cta.title": "Comienza Tu Camino",
    "home.cta.subtitle": "Únete a miles de familias que han elegido la Academia Internacional Universal One para el futuro de sus hijos.",
    "home.cta.apply": "Aplicar Ahora",
    "home.cta.contact": "Contáctanos",

    // About
    "about.hero.title": "Sobre Universal One",
    "about.hero.subtitle": "Una institución visionaria que redefine la educación para el siglo XXI.",
    "about.mission.title": "Nuestra Misión",
    "about.mission.body": "La Academia Internacional Universal One existe para cultivar la próxima generación de líderes globales, innovadores y ciudadanos compasivos a través de una educación S.T.E.A.M. transformadora arraigada en valores Solarpunk.",

    // Apply
    "apply.hero.title": "Solicitar Admisión",
    "apply.hero.subtitle": "Comienza el camino de tu hijo en la Academia Internacional Universal One.",
    "apply.form.firstName": "Nombre del Estudiante",
    "apply.form.lastName": "Apellido del Estudiante",
    "apply.form.age": "Edad del Estudiante",
    "apply.form.parentName": "Nombre del Padre / Tutor",
    "apply.form.email": "Correo Electrónico",
    "apply.form.phone": "Número de Teléfono",
    "apply.form.country": "País",
    "apply.form.program": "Programa de Interés",
    "apply.form.message": "Cuéntanos sobre tu hijo",
    "apply.form.submit": "Enviar Solicitud",
    "apply.form.submitting": "Enviando...",

    // Contact
    "contact.hero.title": "Contáctanos",
    "contact.hero.subtitle": "Nos encantaría saber de ti. Comunícate con nuestro equipo de admisiones.",
    "contact.form.name": "Tu Nombre",
    "contact.form.email": "Correo Electrónico",
    "contact.form.message": "Mensaje",
    "contact.form.submit": "Enviar Mensaje",

    // Athletics
    "athletics.hero.title": "Excelencia Atlética",
    "athletics.hero.subtitle": "Programas de entrenamiento de élite para estudiantes-atletas con ambiciones globales.",

    // Blog
    "blog.title": "Noticias y Actualizaciones",
    "blog.subtitle": "Historias, anuncios e ideas de la comunidad Universal One.",
    "blog.readMore": "Leer Más",
    "blog.noPosts": "Aún no hay publicaciones.",

    // Footer
    "footer.rights": "Todos los derechos reservados.",
    "footer.privacy": "Política de Privacidad",
    "footer.terms": "Términos de Servicio",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem("uoia_language");
    return (stored === "es" || stored === "en") ? stored : "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("uoia_language", lang);
  };

  const t = (key: string): string => {
    return translations[language][key] ?? translations["en"][key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
