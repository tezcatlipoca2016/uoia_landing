export interface StudentCouncilCandidatePhoto {
  readonly src: string;
  readonly sourceFilename: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly altEs: string;
}

export interface StudentCouncilCandidate {
  readonly id: string;
  readonly name: string;
  /** Owner-supplied campaign slogan (English + native Spanish). */
  readonly slogan?: { readonly en: string; readonly es: string };
  readonly photo?: StudentCouncilCandidatePhoto;
}

// Filename labels are the identity mapping. Original JPEGs stay outside the repo;
// these full-frame public WebPs contain no original EXIF/location metadata.
const candidateEntries: StudentCouncilCandidate[] = [
  {
    id: "aiko", name: "Aiko",
    photo: {
      src: "/manus-storage/public/aiko_f6407fc8.webp", sourceFilename: "Aiko.jpeg",
      width: 900, height: 1200, alt: "Portrait of Aiko", altEs: "Retrato de Aiko",
    },
  },
  {
    id: "eduardo", name: "Eduardo",
    photo: {
      src: "/manus-storage/public/eduardo_1d56878b.webp", sourceFilename: "Eduardo.jpeg",
      width: 900, height: 1200, alt: "Portrait of Eduardo", altEs: "Retrato de Eduardo",
    },
  },
  {
    id: "violeta", name: "Violeta",
    photo: {
      src: "/manus-storage/public/violeta_1d995fea.webp", sourceFilename: "Violeta.jpeg",
      width: 900, height: 1200, alt: "Portrait of Violeta", altEs: "Retrato de Violeta",
    },
  },
  {
    id: "stella", name: "Stella",
    slogan: {
      en: "Vote for us! Better parties, funner field trips, and unforgettable memories!",
      es: "¡Vota por nosotros! ¡Mejores fiestas, excursiones más divertidas y recuerdos inolvidables!",
    },
    photo: {
      src: "/manus-storage/public/stella_675ad634.webp", sourceFilename: "Stella.jpeg",
      width: 900, height: 1200, alt: "Portrait of Stella", altEs: "Retrato de Stella",
    },
  },
  {
    // Stable existing ID; display spelling follows the owner's latest photo label.
    // Charly(1).jpeg is byte-identical to Charly.jpeg, not a second candidate.
    id: "charley", name: "Charly",
    slogan: {
      en: "Vote for us! Better parties, funner field trips, and unforgettable memories!",
      es: "¡Vota por nosotros! ¡Mejores fiestas, excursiones más divertidas y recuerdos inolvidables!",
    },
    photo: {
      src: "/manus-storage/public/charly_60c92f52.webp", sourceFilename: "Charly.jpeg",
      width: 900, height: 1200, alt: "Portrait of Charly", altEs: "Retrato de Charly",
    },
  },
  {
    // Latest owner spelling; keep the existing card identity and roster position.
    // Owner-requested background/uniform edit, not a new or substituted student.
    id: "quin", name: "Quinn",
    photo: {
      src: "/manus-storage/public/quinn_aeabcf2c.webp", sourceFilename: "quinn-academy-portrait.png",
      width: 900, height: 1200,
      alt: "Portrait of Quinn (edited background and uniform)",
      altEs: "Retrato de Quinn (fondo y uniforme editados)",
    },
  },
  { id: "gram", name: "Gram" },
  {
    id: "laura", name: "Laura",
    photo: {
      src: "/manus-storage/public/laura_76798ca5.webp", sourceFilename: "Laura.jpeg",
      width: 900, height: 1200, alt: "Portrait of Laura", altEs: "Retrato de Laura",
    },
  },
  {
    id: "tonatiuh", name: "Tonatiuh",
    slogan: {
      en: "We Run Together. We Learn Together. We Never Quit.",
      es: "Corremos juntos. Aprendemos juntos. Nunca nos rendimos.",
    },
    photo: {
      src: "/manus-storage/public/tonatiuh_74d117f9.webp", sourceFilename: "WhatsAppImage2026-12-11at10.41.10AM.jpeg",
      width: 720, height: 1280, alt: "Portrait of Tonatiuh", altEs: "Retrato de Tonatiuh",
    },
  },
  {
    id: "aurora", name: "Aurora",
    photo: {
      src: "/manus-storage/public/aurora_67d721e1.webp", sourceFilename: "Aurora.jpeg",
      width: 900, height: 1200, alt: "Portrait of Aurora", altEs: "Retrato de Aurora",
    },
  },
];

/** Owner-supplied public preview only; independent of official ballot records. */
export const studentCouncilCandidates: readonly StudentCouncilCandidate[] = Object.freeze(
  candidateEntries.map(candidate => Object.freeze({
    ...candidate,
    ...(candidate.photo ? { photo: Object.freeze(candidate.photo) } : {}),
  })),
);
