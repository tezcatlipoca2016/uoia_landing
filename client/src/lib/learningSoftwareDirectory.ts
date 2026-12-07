import { edTechTools } from "./edTechTools";
import { studentLearningResources, type StudentLearningResource } from "./studentLearningResources";

export interface LearningSoftwareDirectoryEntry extends StudentLearningResource {
  readonly logo?: string;
}

// A public launch directory, not a price catalog or an access-entitlement list.
// Only the original three tools participate in the school-code and paid bundle.
export const learningSoftwareDirectory: readonly LearningSoftwareDirectoryEntry[] = [
  ...studentLearningResources
    .filter(resource => resource.categoryId === "edtech")
    .map(resource => ({ ...resource, logo: edTechTools.find(tool => tool.id === resource.id)?.logo })),
  {
    id: "numera-quests",
    categoryId: "edtech",
    category: { en: "Mathematics", es: "Matemáticas" },
    title: { en: "Numera", es: "Numera" },
    tagline: { en: "Cities of Wisdom · Math Quests", es: "Cities of Wisdom · Misiones de matemáticas" },
    description: {
      en: "Explore Numera’s Math Quests. Use Coach Corner to check whether an answer makes sense by reviewing quantities, units and the size of the result.",
      es: "Explora las misiones de matemáticas de Numera. Usa Coach Corner para comprobar si una respuesta tiene sentido al revisar cantidades, unidades y el tamaño del resultado.",
    },
    details: {
      en: ["Math Quests", "Cities of Wisdom", "Coach Corner: check your reasoning"],
      es: ["Misiones de matemáticas", "Cities of Wisdom", "Coach Corner: revisa tu razonamiento"],
    },
    noticeTitle: { en: "Your individual learning account", es: "Tu cuenta individual de aprendizaje" },
    notice: {
      en: "Use the sign-in details your teacher gave you. Your account and progress are managed in Numera, separately from this directory.",
      es: "Usa los datos de acceso que te dio tu docente. Tu cuenta y progreso se gestionan en Numera, por separado de este directorio.",
    },
    actionLabel: { en: "Open Math Quests", es: "Abrir misiones de matemáticas" },
    url: "https://numera-aznmvqt4.manus.space/quests",
    logo: "/manus-storage/public/numera-official-mark_cc19403a.svg",
  },
  ...studentLearningResources.filter(resource => resource.id === "uni-forex" || resource.id === "uni1-stars-fc"),
  ...studentLearningResources.filter(resource => resource.id === "steam-arcade"),
];
