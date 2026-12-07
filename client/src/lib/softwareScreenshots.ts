import type { Localized } from "./studentLearningResources";

export type SoftwareScreenshotId =
  | "typebridge"
  | "starnetquest"
  | "amoxcalli"
  | "numera-quests"
  | "uni-forex"
  | "uni1-stars-fc"
  | "steam-arcade";

export interface SoftwareScreenshot {
  /** Managed storage URL of a real, reviewed software capture. */
  readonly url: string;
  readonly name: Localized;
  readonly alt: Localized;
  readonly caption: Localized;
}

/** Real public captures only. No private learner records or simulated results. */
export const softwareScreenshots: Readonly<Record<SoftwareScreenshotId, SoftwareScreenshot>> = {
  typebridge: {
    url: "/manus-storage/public/typebridge-practice-focus_1ce45b27.webp",
    name: { en: "Typebridge", es: "Typebridge" },
    alt: {
      en: "Typebridge guest typing lesson with words, coach guidance, a keyboard and illustrated hand positioning",
      es: "Lección de mecanografía de muestra de Typebridge con palabras, orientación del tutor, teclado y guía ilustrada de las manos",
    },
    caption: {
      en: "Typing, language practice and keyboard guidance. Public guest sample; progress is not saved.",
      es: "Mecanografía, práctica de idiomas y guía del teclado. Muestra pública de invitado; el progreso no se guarda.",
    },
  },
  starnetquest: {
    url: "/manus-storage/public/starnetquest-lesson-path_33ed3203.webp",
    name: { en: "StarNet Quest", es: "StarNet Quest" },
    alt: {
      en: "StarNet Quest lesson path showing Network Basics, vocabulary lessons and a first-network building mission",
      es: "Ruta de lecciones de StarNet Quest con fundamentos de redes, vocabulario y una misión para construir la primera red",
    },
    caption: {
      en: "Lesson-path preview captured December 3, 2026. Sign-in is now required; current access and interface may differ.",
      es: "Vista de la ruta de lecciones capturada el 3 de diciembre de 2026. Ahora se requiere iniciar sesión; el acceso y la interfaz pueden variar.",
    },
  },
  amoxcalli: {
    url: "/manus-storage/public/amoxcalli-reading_bd80ace8.webp",
    name: { en: "Amoxcalli", es: "Amoxcalli" },
    alt: {
      en: "Amoxcalli sample reading La casa de los vientos with Spanish and English controls, listening speeds and vocabulary support",
      es: "Lectura de muestra La casa de los vientos en Amoxcalli con controles de español e inglés, velocidades de audio y apoyo de vocabulario",
    },
    caption: {
      en: "A real bilingual reading sample with listening and vocabulary tools. Guest practice is not saved.",
      es: "Una lectura bilingüe de muestra con audio y herramientas de vocabulario. La práctica de invitado no se guarda.",
    },
  },
  "numera-quests": {
    url: "/manus-storage/public/numera-math-practice_4bbaeb25.webp",
    name: { en: "Numera", es: "Numera" },
    alt: {
      en: "Numera math practice with a scientific-notation question, four answer choices and guidance in the Cities of Wisdom demo workspace",
      es: "Práctica de matemáticas de Numera con una pregunta de notación científica, cuatro opciones de respuesta y orientación en la demostración de Cities of Wisdom",
    },
    caption: {
      en: "A real Math Quests practice question with guidance. Public demo; progress stays on this device, not in a student account.",
      es: "Una pregunta real de práctica de Math Quests con orientación. Demostración pública; el progreso queda en este dispositivo, no en una cuenta estudiantil.",
    },
  },
  "uni-forex": {
    url: "/manus-storage/public/uni-forex-lesson_7c288cd1.webp",
    name: { en: "UNI Forex", es: "UNI Forex" },
    alt: {
      en: "UNI Forex Currency Pairs and Quoting lesson with its four-level curriculum sidebar and an explanation of base and quote currencies",
      es: "Lección Currency Pairs and Quoting de UNI Forex con el menú del curso de cuatro niveles y una explicación de las monedas base y cotizada",
    },
    caption: {
      en: "A real public lesson on currency pairs and quoting. Classroom education only—not financial advice or real-money trading.",
      es: "Una lección pública real sobre pares de divisas y cotizaciones. Solo educación en el aula: no es asesoría financiera ni operación con dinero real.",
    },
  },
  "uni1-stars-fc": {
    url: "/manus-storage/public/uni1-stars-training-complete_a8420c20.webp",
    name: { en: "UNI1 Stars FC", es: "UNI1 Stars FC" },
    alt: {
      en: "UNI1 Stars FC Training Camp showing a soccer pitch, goalkeeper and three target choices in the Find the open corner exercise",
      es: "Training Camp de UNI1 Stars FC con una cancha de fútbol, portero y tres opciones de tiro en el ejercicio Find the open corner",
    },
    caption: {
      en: "A real guest soccer decision-making exercise. Practice progress stays on this device; it does not measure real athletic performance.",
      es: "Un ejercicio real de toma de decisiones en fútbol para invitados. El progreso de práctica queda en este dispositivo; no mide el rendimiento deportivo real.",
    },
  },
  "steam-arcade": {
    url: "/manus-storage/public/steam-arcade-world-games_5816583f.webp",
    name: { en: "STEAM Arcade", es: "STEAM Arcade" },
    alt: {
      en: "STEAM Arcade public game catalog with world-region and S.T.E.A.M. filters and six visible arcade game cards",
      es: "Catálogo público de STEAM Arcade con filtros por regiones del mundo y áreas de S.T.E.A.M. y seis tarjetas de juegos visibles",
    },
    caption: {
      en: "A real public arcade catalog. Play games from around the world and pause for S.T.E.A.M. questions; progress stays in your browser.",
      es: "Catálogo público real del arcade. Juega títulos de distintas partes del mundo y haz pausas para preguntas de S.T.E.A.M.; el progreso queda en tu navegador.",
    },
  },
};
