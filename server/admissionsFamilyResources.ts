import { emailLogs } from "../drizzle/schema";
import { buildHtmlEmail, sendEmail } from "./emailService";
import { escapeHtml } from "../shared/htmlSafety";

export type FamilyResourceLanguage = "en" | "es";

export const FAMILY_RESOURCE_LINKS = {
  englishMediaKit: "/manus-storage/UOIA-Parent-Media-Kit-English-Updated-Locations_2c0e7627.pdf",
  spanishMediaKit: "/manus-storage/UOIA-Parent-Media-Kit-Spanish-Updated-Locations_96995502.pdf",
  spanishPitchDeck: "/manus-storage/UOIA-Parent-Pitch-Deck-Spanish-Light_420311b8.pdf",
  septemberEvidenceEnglish: "/manus-storage/UOIA-September-2026-Academy-Evidence-EN_dd8c9deb.pdf",
  septemberEvidenceSpanish: "/manus-storage/UOIA-September-2026-Resumen-Evidencia-ES_03a08758.pdf",
  academyData: "/academy-data",
  onboarding: "/new-family",
  scheduleVisit: "/schedule-visit",
} as const;

const ACADEMY_ORIGIN = "https://universaloneacademy.com";

type FamilyResourceEmail = {
  subject: string;
  body: string;
};

function absolutePath(path: string) {
  return `${ACADEMY_ORIGIN}${path}`;
}

function safeName(name?: string | null) {
  return name?.trim() || "Parent or Guardian";
}

export function createFamilyResourcesEmail(
  parentName: string | null | undefined,
  language: FamilyResourceLanguage = "en",
): FamilyResourceEmail {
  const name = escapeHtml(safeName(parentName));
  const englishLinks = `
    <ul>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.englishMediaKit)}">Download the English Parent Media Kit (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.spanishMediaKit)}">Descargar la guía para familias en español (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.spanishPitchDeck)}">View the Spanish Academy Presentation (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.septemberEvidenceEnglish)}">Download the September 2026 Academy Evidence Brief (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.septemberEvidenceSpanish)}">Descargar el Resumen de Evidencia Académica de Septiembre 2026 (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.academyData)}">View the Academy Data hub</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.onboarding)}">Open the New Family Guide</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.scheduleVisit)}">Schedule a campus visit</a></li>
    </ul>`;

  const spanishLinks = `
    <ul>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.spanishMediaKit)}">Descarga la guía para familias en español (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.englishMediaKit)}">Download the English Parent Media Kit (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.spanishPitchDeck)}">Consulta la presentación de la Academia (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.septemberEvidenceSpanish)}">Descarga el Resumen de Evidencia Académica de Septiembre 2026 (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.septemberEvidenceEnglish)}">Download the September 2026 Academy Evidence Brief (PDF)</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.academyData)}">Consulta el centro de Datos de la Academia</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.onboarding)}">Abre la guía para nuevas familias</a></li>
      <li><a href="${absolutePath(FAMILY_RESOURCE_LINKS.scheduleVisit)}">Agenda una visita al campus</a></li>
    </ul>`;

  if (language === "es") {
    return {
      subject: "Tus recursos para familias de Universal One",
      body: `<p>Hola ${name},</p>
        <p>Gracias por tu interés en Universal One International Academy. Reunimos estos recursos para que puedas conocer nuestro enfoque, preparar preguntas y compartir la información con tu familia.</p>
        ${spanishLinks}
        <p>Estos materiales son informativos. Admisiones revisará tu solicitud o visita y se comunicará contigo para confirmar los siguientes pasos.</p>
        <p>Con aprecio,<br><strong>Equipo de Admisiones de Universal One</strong></p>`,
    };
  }

  return {
    subject: "Your Universal One family resources",
    body: `<p>Hello ${name},</p>
      <p>Thank you for your interest in Universal One International Academy. We gathered these resources so you can learn about our approach, prepare questions, and share information with your family.</p>
      ${englishLinks}
      <p>These materials are informational. Admissions will review your inquiry or visit request and contact you to confirm the next steps.</p>
      <p>Warmly,<br><strong>Universal One Admissions Team</strong></p>`,
  };
}

type LoggableDb = {
  // Database clients are inferred at the router boundary; this helper only uses
  // the shared insert(...).values(...) contract for a best-effort audit record.
  insert: (...args: any[]) => any;
};

export async function sendFamilyResourcesEmail({
  db,
  parentName,
  parentEmail,
  language = "en",
  applicationId,
  source,
}: {
  db: LoggableDb;
  parentName?: string | null;
  parentEmail: string;
  language?: FamilyResourceLanguage;
  applicationId?: number;
  source: "admissions_inquiry" | "visit_request" | "scholarship_inquiry";
}) {
  const email = createFamilyResourcesEmail(parentName, language);
  const result = await sendEmail({
    to: parentEmail,
    toName: safeName(parentName),
    subject: email.subject,
    html: buildHtmlEmail(email.body, email.subject),
  });

  try {
    await db.insert(emailLogs).values({
      toEmail: parentEmail,
      toName: safeName(parentName),
      subject: email.subject,
      body: email.body,
      applicationId,
      templateName: "New family resources",
      sentBy: `automated-${source}`,
      status: result.success ? "sent" : "failed",
      errorMessage: result.error || null,
    });
  } catch (error) {
    console.error("[Admissions] Resource email log failed:", error);
  }

  if (!result.success) {
    console.warn(`[Admissions] Resource email was not delivered to ${parentEmail}: ${result.error || "Unknown error"}`);
  }

  return result;
}
