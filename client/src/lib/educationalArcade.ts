import type { StudentLearningResource } from "./studentLearningResources";

/** The owner-referenced STEAM Arcade; separate from the student publishing arcade. */
export const STEAM_ARCADE_URL = "https://steamarcade-iemb9qev.manus.space/";

export const educationalArcadeResource: StudentLearningResource = {
  id: "steam-arcade",
  categoryId: "games",
  category: { en: "Educational games", es: "Juegos educativos" },
  title: { en: "STEAM Arcade", es: "STEAM Arcade" },
  tagline: {
    en: "Play & learn around the world.",
    es: "Juega y aprende alrededor del mundo.",
  },
  description: {
    en: "Explore educational games inspired by arcade classics and traditions from around the world. Play a round, pause for a S.T.E.A.M. question, learn from the explanation, and keep playing.",
    es: "Explora juegos educativos inspirados en clásicos arcade y tradiciones de distintas partes del mundo. Juega una ronda, haz una pausa para responder una pregunta de S.T.E.A.M., aprende con la explicación y sigue jugando.",
  },
  details: {
    en: [
      "Science, technology, engineering, arts and mathematics",
      "World game traditions, culture and geography",
      "Questions in English and Spanish · keyboard and touch controls",
    ],
    es: [
      "Ciencia, tecnología, ingeniería, arte y matemáticas",
      "Tradiciones de juego, cultura y geografía del mundo",
      "Preguntas en inglés y español · controles de teclado y táctiles",
    ],
  },
  noticeTitle: { en: "Play on its own website", es: "Juega en su propio sitio web" },
  notice: {
    en: "No account is needed for the public arcade. Progress is saved in that browser, not synced to this dashboard. Your teacher can help choose the right questions and learning level. This is separate from the three-tool school-code and license bundle.",
    es: "El arcade público no requiere una cuenta. El progreso se guarda en ese navegador y no se sincroniza con este panel. Tu docente puede ayudarte a elegir las preguntas y el nivel de aprendizaje. Es independiente del acceso con código escolar y del paquete de licencias de tres herramientas.",
  },
  actionLabel: { en: "Play & learn", es: "Juega y aprende" },
  url: STEAM_ARCADE_URL,
};
