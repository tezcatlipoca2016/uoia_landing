export type EnrollmentLevel =
  | "maternal"
  | "preschool"
  | "primary"
  | "secondary"
  | "preparatory";

export type EnrollmentLocalizedText = {
  readonly en: string;
  readonly es: string;
};

export interface EnrollmentRequirement {
  readonly id: string;
  readonly label: EnrollmentLocalizedText;
  /** Exact Spanish label from the approved, user-supplied source matrix. */
  readonly sourceLabel: string;
  readonly levels: readonly EnrollmentLevel[];
  /** Enrollment preparation status, never an initial-inquiry prerequisite. */
  readonly status: "required" | "conditional";
  readonly condition: EnrollmentLocalizedText | null;
}

const allLevels: readonly EnrollmentLevel[] = Object.freeze([
  "maternal",
  "preschool",
  "primary",
  "secondary",
  "preparatory",
]);
const previousSchoolLevels: readonly EnrollmentLevel[] = Object.freeze([
  "preschool",
  "primary",
  "secondary",
  "preparatory",
]);
const vaccinationLevels: readonly EnrollmentLevel[] = Object.freeze([
  "maternal",
  "preschool",
]);
const preparatoryOnly: readonly EnrollmentLevel[] = Object.freeze(["preparatory"]);

/** Checklist categories only: no availability, age, or admissions-form mapping. */
export const enrollmentLevels: readonly {
  readonly id: EnrollmentLevel;
  readonly label: EnrollmentLocalizedText;
}[] = Object.freeze(([
  { id: "maternal", label: { en: "Maternal (early childhood)", es: "Maternal (primera infancia)" } },
  { id: "preschool", label: { en: "Preschool", es: "Preescolar" } },
  { id: "primary", label: { en: "Primary", es: "Primaria" } },
  { id: "secondary", label: { en: "Secondary", es: "Secundaria" } },
  { id: "preparatory", label: { en: "Preparatory (upper secondary)", es: "Preparatoria (media superior)" } },
] as const).map((level) => Object.freeze({ ...level, label: Object.freeze(level.label) })));

/**
 * Approved source matrix, in source order. Only the source's three copy labels
 * say "copy". Conditional records retain their specific source limitations.
 * This is public preparation guidance, not a document-collection contract.
 */
export const enrollmentRequirements: readonly EnrollmentRequirement[] = Object.freeze(([
  {
    id: "birth-certificate",
    label: { en: "Birth certificate (copy)", es: "Acta de nacimiento (copia)" },
    sourceLabel: "Acta de nacimiento (copia)",
    levels: allLevels,
    status: "required",
    condition: null,
  },
  {
    id: "vaccination-record",
    label: { en: "Vaccination record (copy)", es: "Cartilla de vacunación (copia)" },
    sourceLabel: "Cartilla de vacunación (copia)",
    levels: vaccinationLevels,
    status: "required",
    condition: null,
  },
  {
    id: "curp",
    label: { en: "CURP (copy)", es: "CURP (copia)" },
    sourceLabel: "CURP (copia)",
    levels: allLevels,
    status: "required",
    condition: null,
  },
  {
    id: "guardian-ine",
    label: { en: "Guardians’ INE identification", es: "INE tutores" },
    sourceLabel: "INE tutores",
    levels: allLevels,
    status: "required",
    condition: null,
  },
  {
    id: "partial-study-certificate",
    label: { en: "Partial certificate of studies", es: "Certificado parcial de estudios" },
    sourceLabel: "Certificado parcial de estudios",
    levels: preparatoryOnly,
    status: "required",
    condition: null,
  },
  {
    id: "study-revalidation",
    label: { en: "Official study revalidation letter", es: "Oficio de revalidación de estudios" },
    sourceLabel: "Oficio de revalidación de estudios (cuando viene de otro sistema educativo)",
    levels: preparatoryOnly,
    status: "conditional",
    condition: {
      en: "When transferring from another education system.",
      es: "Cuando viene de otro sistema educativo.",
    },
  },
  {
    id: "english-approval",
    label: { en: "English approval certificate", es: "Constancia de aprobación de inglés" },
    sourceLabel: "Constancia de aprobación de inglés (2do y 3ro de preparatoria, solo UADY)",
    levels: preparatoryOnly,
    status: "conditional",
    condition: {
      en: "2nd and 3rd year of preparatory studies, UADY only. Admissions confirms applicability.",
      es: "2do y 3ro de preparatoria, solo UADY. Admisiones confirma si aplica.",
    },
  },
  {
    id: "computing-approval",
    label: { en: "Computing approval certificate", es: "Constancia de aprobación de cómputo" },
    sourceLabel: "Constancia de aprobación de cómputo (2do y 3ro de preparatoria, solo UADY)",
    levels: preparatoryOnly,
    status: "conditional",
    condition: {
      en: "2nd and 3rd year of preparatory studies, UADY only. Admissions confirms applicability.",
      es: "2do y 3ro de preparatoria, solo UADY. Admisiones confirma si aplica.",
    },
  },
  {
    id: "good-conduct-letter",
    label: { en: "Good conduct letter", es: "Carta de buena conducta" },
    sourceLabel: "Carta de buena conducta",
    levels: previousSchoolLevels,
    status: "required",
    condition: null,
  },
  {
    id: "no-outstanding-balance-letter",
    label: { en: "No-outstanding-balance letter", es: "Carta de no adeudo" },
    sourceLabel: "Carta de no adeudo",
    levels: previousSchoolLevels,
    status: "required",
    condition: null,
  },
  {
    id: "latest-report-card",
    label: { en: "Latest report card", es: "Última boleta de calificaciones" },
    sourceLabel: "Última boleta de calificaciones",
    levels: previousSchoolLevels,
    status: "required",
    condition: null,
  },
  {
    id: "psychopedagogical-record",
    label: { en: "Psychopedagogical record", es: "Ficha psicopedagógica" },
    sourceLabel: "Ficha psicopedagógica",
    levels: allLevels,
    status: "required",
    condition: null,
  },
  {
    id: "enrollment-application",
    label: { en: "Enrollment application", es: "Solicitud de inscripción" },
    sourceLabel: "Solicitud de inscripción",
    levels: allLevels,
    status: "required",
    condition: null,
  },
  {
    id: "psychology-report",
    label: { en: "Psychology report", es: "Reporte de psicología" },
    sourceLabel: "Reporte de psicología (cuando se tiene apoyo psicológico externo)",
    levels: allLevels,
    status: "conditional",
    condition: {
      en: "When the student receives external psychological support.",
      es: "Cuando se tiene apoyo psicológico externo.",
    },
  },
] satisfies EnrollmentRequirement[]).map((requirement) => Object.freeze({
  ...requirement,
  label: Object.freeze(requirement.label),
  condition: requirement.condition ? Object.freeze(requirement.condition) : null,
})));

/**
 * Pure, read-only local filtering. Undefined returns shared records, including
 * the conditional psychology report. No input is read from the inquiry form.
 */
export function getEnrollmentRequirements(
  level?: EnrollmentLevel,
): readonly EnrollmentRequirement[] {
  return Object.freeze(enrollmentRequirements.filter((requirement) =>
    level === undefined
      ? allLevels.every((schoolLevel) => requirement.levels.includes(schoolLevel))
      : requirement.levels.includes(level),
  ));
}
