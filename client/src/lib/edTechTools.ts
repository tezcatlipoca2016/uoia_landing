import type { EdTechToolId } from "./edTechLicensing";
import type { Localized } from "./studentLearningResources";

export interface EdTechTool {
  readonly id: Exclude<EdTechToolId, "bundle">;
  readonly title: string;
  readonly subtitle: Localized;
  readonly url: string;
  readonly logo: string;
  readonly description: Localized;
  readonly details: Localized<readonly string[]>;
}

export const edTechTools: readonly EdTechTool[] = [
  {
    id: "typebridge",
    title: "Typebridge",
    subtitle: { en: "Universal One Learning Studio", es: "Universal One Learning Studio" },
    url: "https://typebridge.click/",
    logo: "/manus-storage/public/universal-one-academy-logo_14212633.jpg",
    description: {
      en: "Practice typing and English–Spanish language skills with spoken letters and words, starter courses, and classroom progress tools.",
      es: "Practica mecanografía e inglés y español con letras y palabras habladas, cursos iniciales y herramientas de seguimiento del aula.",
    },
    details: {
      en: ["Typing and keyboard practice", "English–Spanish language activities", "Spoken letters, words, and starter courses"],
      es: ["Práctica de mecanografía y teclado", "Actividades de idiomas en inglés y español", "Letras y palabras habladas y cursos iniciales"],
    },
  },
  {
    id: "starnetquest",
    title: "StarNet Quest",
    subtitle: { en: "Computer networks · Digital skills", es: "Redes informáticas · Habilidades digitales" },
    url: "https://starnetquest.club/",
    logo: "/manus-storage/public/star-net-quest-icon_293c4346.png",
    description: {
      en: "Explore computer networks and hardware through interactive lessons, network-building activities, and a game-based learning environment.",
      es: "Explora redes informáticas y hardware con lecciones interactivas, actividades para construir redes y un entorno de aprendizaje basado en juegos.",
    },
    details: {
      en: ["Computer networks and hardware", "Interactive network-building activities", "Lessons and classroom access"],
      es: ["Redes informáticas y hardware", "Actividades interactivas para construir redes", "Lecciones y acceso para clases"],
    },
  },
  {
    id: "amoxcalli",
    title: "Amoxcalli",
    subtitle: { en: "Knowledge Nest · Reading practice", es: "Nido del Conocimiento · Práctica de lectura" },
    url: "https://amoxcalli.club/",
    logo: "/manus-storage/public/amoxcalli-logo_eb83dbb1.svg",
    description: {
      en: "Build bilingual reading habits with short stories, audio follow-along, comprehension questions, and vocabulary practice.",
      es: "Desarrolla hábitos de lectura bilingüe con relatos breves, audio para seguir la lectura, preguntas de comprensión y práctica de vocabulario.",
    },
    details: {
      en: ["Bilingual stories and audio", "Comprehension and vocabulary practice", "Student accounts save reading progress"],
      es: ["Relatos bilingües y audio", "Práctica de comprensión y vocabulario", "Las cuentas de estudiante guardan el progreso lector"],
    },
  },
];
