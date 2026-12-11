import { z } from "zod";
import { getEnrollmentOrigin, getEnrollmentRequirements, isEnrollmentCountryPlaceholder, type EnrollmentRequirement } from "./enrollmentRequirements";

export const enrollmentProfileInput = z.object({
  schoolLevel: z.enum(["maternal", "preschool", "primary", "secondary", "preparatory"]),
  countryOfOrigin: z.string().trim().min(1).max(100).refine(country => !isEnrollmentCountryPlaceholder(country), "Enter the country name.").optional(),
  identityDocument: z.enum(["passport", "permanent-resident-card"]).optional(),
  transfersFromOtherSystem: z.boolean(),
  uadySecondOrThirdYear: z.boolean(),
  externalPsychologicalSupport: z.boolean(),
}).strict().superRefine((profile, ctx) => {
  if (profile.schoolLevel !== "preparatory" && (profile.transfersFromOtherSystem || profile.uadySecondOrThirdYear)) {
    ctx.addIssue({ code: "custom", message: "Preparatory-only conditions cannot apply to another school level.", path: ["schoolLevel"] });
  }
  if (profile.countryOfOrigin !== undefined && getEnrollmentOrigin(profile.countryOfOrigin) !== "MX" && profile.identityDocument === undefined) {
    ctx.addIssue({ code: "custom", message: "Choose a passport or permanent resident card for international enrollment.", path: ["identityDocument"] });
  }
});
export type EnrollmentProfile = z.infer<typeof enrollmentProfileInput>;
export const enrollmentAccessInput = z.object({ leadId: z.string().trim().min(1).max(32), email: z.string().trim().email().max(320), language: z.enum(["en", "es"]).default("en") });
export const enrollmentVerifyInput = z.object({ challengeId: z.string().uuid(), code: z.string().regex(/^\d{6}$/) });
export const enrollmentSubmitInput = z.object({ confirmAccurate: z.literal(true), consentToReview: z.literal(true) });
export const ENROLLMENT_MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ENROLLMENT_MAX_TOTAL_BYTES = 100 * 1024 * 1024;
export const ENROLLMENT_FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png";
export const ENROLLMENT_PACKET_STATUSES = ["draft", "submitted", "changes_requested", "verified"] as const;

export function getFullEnrollmentRequirements(profile: EnrollmentProfile): readonly EnrollmentRequirement[] {
  const p = enrollmentProfileInput.parse(profile);
  return getEnrollmentRequirements(p.schoolLevel, p.countryOfOrigin, p.identityDocument).filter((row) => {
    if (row.status === "required") return true;
    if (row.id === "study-revalidation") return p.transfersFromOtherSystem;
    if (row.id === "english-approval" || row.id === "computing-approval") return p.uadySecondOrThirdYear;
    if (row.id === "psychology-report") return p.externalPsychologicalSupport;
    return false;
  });
}

export interface EnrollmentDocumentSummary {
  id: string;
  requirementId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAtMs: number;
}
export interface EnrollmentPacketSummary {
  id: string;
  applicationId: number;
  leadId: string;
  studentName: string;
  /** Non-secret prefill from the existing application; saved profile remains authoritative. */
  countryOfOrigin?: string;
  profile: EnrollmentProfile | null;
  status: typeof ENROLLMENT_PACKET_STATUSES[number];
  revision: number;
  documents: EnrollmentDocumentSummary[];
  missingRequirementIds: string[];
  ready: boolean;
  submittedAtMs: number | null;
  reviewNote: string | null;
}

// Presence is checked from trusted server-written rows, never client file names/URLs.
export function getMissingEnrollmentRequirements(profile: EnrollmentProfile, documents: readonly Pick<EnrollmentDocumentSummary, "requirementId" | "sizeBytes">[]) {
  const present = new Set(documents.filter(d => d.sizeBytes > 0 && d.sizeBytes <= ENROLLMENT_MAX_FILE_BYTES).map(d => d.requirementId));
  return getFullEnrollmentRequirements(profile).filter(row => !present.has(row.id)).map(row => row.id);
}
