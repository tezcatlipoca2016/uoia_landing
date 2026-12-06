import type { Localized } from "./studentLearningResources";

export type SoftwareScreenshotId = "typebridge" | "starnetquest" | "amoxcalli";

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
};
