import { edTechTools } from "./edTechTools";
import { educationalArcadeResource } from "./educationalArcade";

export type Localized<T = string> = {
  readonly en: T;
  readonly es: T;
};

export type StudentResourceCategory = "finance" | "sport" | "community" | "edtech" | "games";
export type StudentResourceFilterCategory = "all" | StudentResourceCategory;

export interface StudentLearningResource {
  readonly id: string;
  readonly categoryId: StudentResourceCategory;
  readonly category: Localized;
  readonly title: Localized;
  readonly tagline: Localized;
  readonly description: Localized;
  readonly details: Localized<readonly string[]>;
  readonly noticeTitle: Localized;
  readonly notice: Localized;
  readonly actionLabel: Localized;
  readonly url: string;
  readonly secondaryLink?: {
    readonly kind: "external" | "internal";
    readonly href: string;
    readonly label: Localized;
  };
}

// A public directory, not an enrollment record or a cross-site progress feed.
export const studentLearningResources: readonly StudentLearningResource[] = [
  {
    id: "uni-forex",
    categoryId: "finance",
    category: { en: "Finance", es: "Finanzas" },
    title: { en: "UNI Forex", es: "UNI Forex" },
    tagline: {
      en: "Build financial understanding.",
      es: "Desarrolla tu comprensión financiera.",
    },
    description: {
      en: "Explore currency markets and responsible decision-making through a structured financial-literacy course in English and Spanish.",
      es: "Explora los mercados de divisas y la toma de decisiones responsables con un curso estructurado de educación financiera en inglés y español.",
    },
    details: {
      en: [
        "4 levels · 16 lessons · 4 knowledge checks",
        "English and Spanish learning materials",
        "Your teacher selects the starting level based on readiness",
      ],
      es: [
        "4 niveles · 16 lecciones · 4 comprobaciones de conocimientos",
        "Materiales de aprendizaje en inglés y español",
        "Tu docente elige el nivel inicial según tu preparación",
      ],
    },
    noticeTitle: { en: "Education only", es: "Solo educación" },
    notice: {
      en: "Not investment advice. Forex and leverage carry significant risk of loss. Examples are for learning, not real-money trading. Review the risk disclosure before starting.",
      es: "No es asesoría de inversión. Las divisas y el apalancamiento conllevan un riesgo significativo de pérdida. Los ejemplos son educativos, no para operar con dinero real. Revisa la divulgación de riesgos antes de comenzar.",
    },
    actionLabel: { en: "Open UNI Forex", es: "Abrir UNI Forex" },
    url: "https://uniforex-gwqvmkys.manus.space/",
    secondaryLink: {
      kind: "external",
      href: "https://uniforex-gwqvmkys.manus.space/risk-disclosure",
      label: { en: "Read risk disclosure", es: "Leer divulgación de riesgos" },
    },
  },
  {
    id: "uni1-stars-fc",
    categoryId: "sport",
    category: { en: "Sport", es: "Deporte" },
    title: { en: "UNI1 Stars FC", es: "UNI1 Stars FC" },
    tagline: {
      en: "Think like a teammate. Play with purpose.",
      es: "Piensa en equipo. Juega con propósito.",
    },
    description: {
      en: "Youth soccer learning that connects short lessons and interactive training games with the decisions young players make on the field.",
      es: "Aprendizaje de fútbol juvenil que conecta lecciones breves y juegos interactivos de entrenamiento con las decisiones que los jóvenes toman en la cancha.",
    },
    details: {
      en: [
        "Short, focused lessons for young players",
        "Interactive training games and soccer tactics",
        "Teamwork, fair play, and thoughtful decisions",
      ],
      es: [
        "Lecciones breves y enfocadas para jóvenes jugadores",
        "Juegos interactivos de entrenamiento y tácticas de fútbol",
        "Trabajo en equipo, juego limpio y decisiones conscientes",
      ],
    },
    noticeTitle: { en: "A companion to the field", es: "Un complemento para la cancha" },
    notice: {
      en: "Complements on-field training; it does not replace practice with your coach. Access and any sign-in requirements are managed on the destination site.",
      es: "Complementa el entrenamiento en la cancha; no sustituye la práctica con tu entrenador. El sitio de destino gestiona el acceso y los requisitos de inicio de sesión.",
    },
    actionLabel: { en: "Open UNI1 Stars FC", es: "Abrir UNI1 Stars FC" },
    url: "https://uni1stars-e47huwxu.manus.space/",
  },
  {
    id: "worldschool-yucatan",
    categoryId: "community",
    category: { en: "Community", es: "Comunidad" },
    title: { en: "Worldschool Yucatán", es: "Worldschool Yucatán" },
    tagline: {
      en: "Learning rooted in nature and community.",
      es: "Aprendizaje con raíces en la naturaleza y la comunidad.",
    },
    description: {
      en: "Discover the Universal One eco-community’s vision for family learning experiences in Yucatán, bringing nature, culture, languages, and S.T.E.A.M. exploration together.",
      es: "Descubre la visión de la eco-comunidad Universal One para experiencias de aprendizaje en familia en Yucatán, que reúnen naturaleza, cultura, idiomas y exploración S.T.E.A.M.",
    },
    details: {
      en: [
        "Nature and environmental discovery",
        "Local culture, languages, and family connection",
        "Hands-on S.T.E.A.M. learning vision",
      ],
      es: [
        "Naturaleza y descubrimiento del entorno",
        "Cultura local, idiomas y conexión familiar",
        "Una visión de aprendizaje S.T.E.A.M. práctico",
      ],
    },
    noticeTitle: { en: "Explore the vision", es: "Explora la propuesta" },
    notice: {
      en: "A proposed family experience, not a current graded course or course enrollment. Proposed dates and terms require confirmation before making plans or commitments.",
      es: "Una experiencia familiar propuesta, no un curso actual con calificaciones ni una inscripción a un curso. Las fechas y los términos propuestos requieren confirmación antes de hacer planes o asumir compromisos.",
    },
    actionLabel: { en: "Visit Worldschool Yucatán", es: "Visitar Worldschool Yucatán" },
    url: "https://worldschoolyucatan.com/",
    secondaryLink: {
      kind: "internal",
      href: "/worldschool",
      label: { en: "Read our community overview", es: "Leer sobre nuestra comunidad" },
    },
  },
  ...edTechTools.map(tool => ({
    id: tool.id,
    categoryId: "edtech" as const,
    category: { en: "Learning software", es: "Software educativo" },
    title: { en: tool.title, es: tool.title },
    tagline: tool.subtitle,
    description: tool.description,
    details: tool.details,
    noticeTitle: { en: "Student access & homeschool licenses", es: "Acceso estudiantil y licencias homeschool" },
    notice: {
      en: "Included at no additional charge for enrolled Universal One students: use your school code instead of buying a license. Homeschool licenses are available separately. Each site manages its own sign-in and progress.",
      es: "Incluido sin costo adicional para estudiantes inscritos de Universal One: usa tu código escolar en lugar de comprar una licencia. Las licencias homeschool se ofrecen por separado. Cada sitio gestiona su propio inicio de sesión y progreso.",
    },
    actionLabel: { en: `Open ${tool.title}`, es: `Abrir ${tool.title}` },
    url: tool.url,
    secondaryLink: {
      kind: "internal" as const,
      href: "/student-software",
      label: { en: "School students: enter with code", es: "Estudiantes: entrar con código escolar" },
    },
  })),
  educationalArcadeResource,
];

function normalizeSearchText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Pure local filtering; no API, identity, enrollment, or progress data. */
export function filterStudentResources(
  query: string,
  category: StudentResourceFilterCategory = "all",
  isSpanish: boolean = false,
): StudentLearningResource[] {
  const language = isSpanish ? "es" : "en";
  const terms = normalizeSearchText(query).split(/\s+/).filter(Boolean);

  return studentLearningResources.filter((resource) => {
    if (category !== "all" && resource.categoryId !== category) return false;

    const searchText = normalizeSearchText([
      resource.title[language],
      resource.category[language],
      resource.tagline[language],
      resource.description[language],
      ...resource.details[language],
      resource.noticeTitle[language],
      resource.notice[language],
    ].join(" "));

    return terms.every((term) => searchText.includes(term));
  });
}
