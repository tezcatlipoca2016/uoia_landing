import { isEnrollmentCountryPlaceholder } from "@shared/enrollmentRequirements";

export type JourneyLanguage = "en" | "es";
export type ApplicationStage = 1 | 2 | 3 | 4;
export type JourneyIssue = { field: string; kind: "required" | "email" | "age" | "length" | "year" | "years" | "date" | "country" };

export const applicationStages = {
  en: ["Your plans", "Parent or guardian", "Student", "Review and send"],
  es: ["Tus planes", "Madre, padre o tutor", "Estudiante", "Revisa y envía"],
} as const;

export interface ApplicationJourneyDraft {
  programId?: number;
  needsGuidance: boolean;
  studentFirstName: string;
  studentLastName: string;
  studentAge: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  contactPreference: "email" | "phone";
  country: string;
  academicInterest: string;
  inquiryType: string;
  message: string;
  referralName: string;
  scholarshipRequest: boolean;
  monthlyBudget: string;
  isReturning: boolean;
  enrollmentYear: string;
  yearsEnrolled: string;
  acknowledged: boolean;
}

export function applicationFieldStage(field: string): ApplicationStage {
  if (field === "programId") return 1;
  if (["parentName", "parentEmail", "parentPhone", "country", "inquiryType"].includes(field)) return 2;
  if (field === "acknowledged") return 4;
  return 3;
}

/** Only explicit final submission may call the API; stage advancement validates locally. */
export function validateApplicationStage(draft: ApplicationJourneyDraft, stage?: ApplicationStage): JourneyIssue[] {
  const issues: JourneyIssue[] = [];
  const add = (field: string, kind: JourneyIssue["kind"]) => {
    if (!stage || applicationFieldStage(field) === stage) issues.push({ field, kind });
  };
  if (!draft.programId && !draft.needsGuidance) add("programId", "required");
  for (const field of ["parentName", "parentEmail", "studentFirstName", "studentLastName"] as const) {
    if (!draft[field].trim()) add(field, "required");
  }
  if (draft.parentEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.parentEmail.trim())) add("parentEmail", "email");
  if (draft.contactPreference === "phone" && !draft.parentPhone.trim()) add("parentPhone", "required");
  if (isEnrollmentCountryPlaceholder(draft.country)) add("country", "country");
  if (draft.studentAge.trim() && (!/^\d+$/.test(draft.studentAge.trim()) || Number(draft.studentAge) < 3 || Number(draft.studentAge) > 25)) add("studentAge", "age");
  const limits = { parentName: 200, parentEmail: 320, parentPhone: 50, studentFirstName: 100, studentLastName: 100, country: 100, academicInterest: 100, inquiryType: 100, referralName: 200, message: 48000 } as const;
  for (const [field, limit] of Object.entries(limits)) {
    if (draft[field as keyof typeof limits].trim().length > limit) add(field, "length");
  }
  if (draft.scholarshipRequest && !draft.monthlyBudget) add("monthlyBudget", "required");
  if (draft.isReturning && draft.enrollmentYear && (!/^\d{4}$/.test(draft.enrollmentYear) || Number(draft.enrollmentYear) < 2010 || Number(draft.enrollmentYear) > 2100)) add("enrollmentYear", "year");
  if (draft.isReturning && draft.yearsEnrolled && (!/^\d+$/.test(draft.yearsEnrolled) || Number(draft.yearsEnrolled) < 1 || Number(draft.yearsEnrolled) > 25)) add("yearsEnrolled", "years");
  if (!draft.acknowledged) add("acknowledged", "required");
  return issues;
}

export const journeyFieldNames: Record<string, Record<JourneyLanguage, string>> = {
  programId: { en: "Program pathway", es: "Ruta de programa" },
  parentName: { en: "Parent or guardian name", es: "Nombre de madre, padre o tutor" },
  parentEmail: { en: "Email address", es: "Correo electrónico" },
  parentPhone: { en: "Phone number", es: "Teléfono" },
  studentFirstName: { en: "Student first name", es: "Nombre del estudiante" },
  studentLastName: { en: "Student last name", es: "Apellidos del estudiante" },
  studentAge: { en: "Student age (optional)", es: "Edad del estudiante (opcional)" },
  country: { en: "Country (optional)", es: "País (opcional)" },
  academicInterest: { en: "Academic interest (optional)", es: "Interés académico (opcional)" },
  inquiryType: { en: "How you heard about us (optional)", es: "Cómo te enteraste (opcional)" },
  message: { en: "Student interests or questions (optional)", es: "Intereses o preguntas (opcional)" },
  referralName: { en: "Referred by (optional)", es: "Recomendado por (opcional)" },
  monthlyBudget: { en: "Monthly scholarship budget", es: "Presupuesto mensual para beca" },
  enrollmentYear: { en: "First enrollment year (optional)", es: "Año de primera inscripción (opcional)" },
  yearsEnrolled: { en: "Years enrolled (optional)", es: "Años inscritos (opcional)" },
  acknowledged: { en: "Review acknowledgment", es: "Confirmación de revisión" },
  preferredDate: { en: "Preferred date", es: "Fecha preferida" },
  email: { en: "Email address", es: "Correo electrónico" },
};

export function journeyIssueText(issue: JourneyIssue, language: JourneyLanguage): string {
  const field = journeyFieldNames[issue.field]?.[language] ?? issue.field;
  const text = {
    // Country remains optional; choosing Other requires a real country name.
    en: { required: "Complete this required field.", email: "Enter a valid email address.", age: "Enter a whole-number age from 3 to 25, or leave blank.", length: "Shorten this answer to the stated limit.", year: "Enter a year from 2010 to 2100.", years: "Enter a whole number from 1 to 25.", date: "Choose a valid Monday–Friday date, today or later in Mérida local time.", country: "Enter the country name, or choose a listed country." },
    es: { required: "Completa este campo obligatorio.", email: "Ingresa un correo electrónico válido.", age: "Ingresa una edad entera de 3 a 25 años o deja el campo vacío.", length: "Acorta la respuesta al límite indicado.", year: "Ingresa un año de 2010 a 2100.", years: "Ingresa un número entero de 1 a 25.", date: "Elige una fecha válida de lunes a viernes, de hoy en adelante en el horario local de Mérida.", country: "Escribe el nombre del país o elige uno de la lista." },
  };
  return `${field}: ${text[language][issue.kind]}`;
}

/** Preserve the existing API: optional plans/preferences are included in the existing message, not new fields. */
export function applicationMessage(message: string, plans: { campus: string; entryPeriod: string; expectedGrade: string; contactPreference: string; needsGuidance: boolean }): string | undefined {
  const details = [
    plans.needsGuidance ? "Pathway: family requests help choosing" : "",
    plans.campus ? `Preferred campus: ${plans.campus}` : "",
    plans.entryPeriod ? `Intended entry period: ${plans.entryPeriod}` : "",
    plans.expectedGrade ? `Expected grade / age band: ${plans.expectedGrade}` : "",
    `Preferred contact: ${plans.contactPreference}`,
  ].filter(Boolean);
  return [message.trim(), details.length ? `[Family's planning preferences]\n${details.join("\n")}` : ""].filter(Boolean).join("\n\n") || undefined;
}

export function campusDate(now = new Date(), timeZone = "America/Merida"): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const value = (type: string) => parts.find(part => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function validateVisitRequest(form: { parentName: string; email: string; preferredDate: string }, today = campusDate()): JourneyIssue[] {
  const issues: JourneyIssue[] = [];
  if (!form.parentName.trim()) issues.push({ field: "parentName", kind: "required" });
  if (!form.email.trim()) issues.push({ field: "email", kind: "required" });
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) issues.push({ field: "email", kind: "email" });
  const date = new Date(`${form.preferredDate}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.preferredDate) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== form.preferredDate || form.preferredDate < today || [0, 6].includes(date.getUTCDay())) issues.push({ field: "preferredDate", kind: "date" });
  return issues;
}

/** This packet proves document workflow facts only, never admission, agreement, finance, or enrollment. */
export function enrollmentChecklist(status: "draft" | "submitted" | "changes_requested" | "verified", isSpanish: boolean) {
  return [
    { label: isSpanish ? "Solicitud inicial recibida" : "Initial application received", state: isSpanish ? "Recibida · Admisiones" : "Received · Admissions" },
    { label: isSpanish ? "Decisión de admisión" : "Admissions decision", state: isSpanish ? "Consulta el estado de tu solicitud · Admisiones" : "Check application status · Admissions" },
    { label: isSpanish ? "Documentos e información" : "Documents and information", state: status === "verified" ? (isSpanish ? "Documentos verificados · Admisiones" : "Documents verified · Admissions") : status === "submitted" ? (isSpanish ? "Enviados, pendientes de revisión · Admisiones" : "Submitted, awaiting review · Admissions") : status === "changes_requested" ? (isSpanish ? "Cambios solicitados · Familia" : "Changes requested · Family") : (isSpanish ? "Preparar y enviar expediente · Familia" : "Prepare and submit file · Family") },
    { label: isSpanish ? "Convenio aceptado" : "Agreement accepted", state: isSpanish ? "Sin confirmar en este expediente · Familia y Admisiones" : "Not confirmed in this file · Family and Admissions" },
    { label: isSpanish ? "Acuerdos financieros aplicables" : "Applicable financial arrangements", state: isSpanish ? "Sin confirmar en este expediente · Academia" : "Not confirmed in this file · Academy" },
    { label: isSpanish ? "Inscripción verificada" : "Verified enrollment", state: isSpanish ? "Sin confirmar en este expediente · Academia" : "Not confirmed in this file · Academy" },
  ];
}

export function scholarshipBudgetLabel(value: string, language: JourneyLanguage): string {
  const values: Record<string, string> = {
    under_3000_mxn: language === "es" ? "Menos de MX$3,000 / mes" : "Under MX$3,000 / month",
    "3000_5000_mxn": "MX$3,000 – MX$5,000", "5000_8000_mxn": "MX$5,000 – MX$8,000",
    "8000_12000_mxn": "MX$8,000 – MX$12,000", "12000_15000_mxn": "MX$12,000 – MX$15,000",
    under_500_usd: language === "es" ? "Menos de US$500 / mes" : "Under US$500 / month",
    "500_1000_usd": "US$500 – US$1,000", "1000_1500_usd": "US$1,000 – US$1,500",
  };
  return values[value] ? `${values[value]}${value.startsWith("under") ? "" : language === "es" ? " / mes" : " / month"}` : "—";
}
export function academicStandingLabel(value: string, language: JourneyLanguage): string {
  const values: Record<string, { en: string; es: string }> = {
    excellent: { en: "Excellent — top of class / honor roll", es: "Excelente — entre los mejores de su clase / cuadro de honor" },
    above_average: { en: "Above average — consistent good grades", es: "Superior al promedio — buenas calificaciones constantes" },
    average: { en: "Average — meets grade-level expectations", es: "Promedio — cumple las expectativas de su grado" },
    improving: { en: "Improving — showing strong growth", es: "En mejora — muestra un avance importante" },
    early_years: { en: "Early years — too young for formal grades", es: "Primeros años — aún no recibe calificaciones formales" },
  };
  return values[value]?.[language] ?? "—";
}

/** Translate only enumerated UI values; never alter the family's names or free text. */
export function applicationAnswerLabel(field: string, value: string, language: JourneyLanguage): string {
  const labels: Record<string, Record<string, { en: string; es: string }>> = {
    academicInterest: {
      steam: { en: "STEAM / Science & Tech", es: "STEAM / Ciencia y tecnología" },
      arts: { en: "Arts & Creative", es: "Artes y creatividad" },
      athletics: { en: "Athletics / Sports", es: "Atletismo / Deportes" },
      languages: { en: "Languages / Polyglot", es: "Idiomas / Políglota" },
      leadership: { en: "Leadership & Business", es: "Liderazgo y negocios" },
      general: { en: "General Education", es: "Educación general" },
    },
    inquiryType: {
      website: { en: "Website", es: "Sitio web" }, social_media: { en: "Social media", es: "Redes sociales" },
      sports_recruitment: { en: "Sports recruitment", es: "Reclutamiento deportivo" },
      scholarship_campaign: { en: "Scholarship campaign", es: "Campaña de becas" },
      referral: { en: "Referral from parent/student", es: "Recomendación de una familia o estudiante" },
      event: { en: "Event / Combine / Showcase", es: "Evento / Combine / Exhibición" },
    },
  };
  return labels[field]?.[value]?.[language] ?? value;
}
