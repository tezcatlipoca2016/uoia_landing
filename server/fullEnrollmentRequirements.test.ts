import { describe, expect, it } from "vitest";
import { enrollmentProfileInput, enrollmentSubmitInput, getFullEnrollmentRequirements, getMissingEnrollmentRequirements, ENROLLMENT_MAX_FILE_BYTES, type EnrollmentProfile } from "../shared/fullEnrollment";
const profile: EnrollmentProfile = { schoolLevel: "primary", transfersFromOtherSystem: false, uadySecondOrThirdYear: false, externalPsychologicalSupport: false };
describe("full enrollment server-authoritative requirements", () => {
  it("requires explicit answers and a recognized school level", () => {
    expect(enrollmentProfileInput.safeParse({ schoolLevel: "primary" }).success).toBe(false);
    expect(enrollmentProfileInput.safeParse({ ...profile, schoolLevel: "other" }).success).toBe(false);
    expect(enrollmentProfileInput.safeParse({ ...profile, uadySecondOrThirdYear: true }).success).toBe(false);
    expect(enrollmentProfileInput.safeParse({ ...profile, transfersFromOtherSystem: true }).success).toBe(false);
    expect(enrollmentProfileInput.safeParse(profile).success).toBe(true);
  });
  it("requires every base document but not inapplicable conditional records", () => {
    const rows = getFullEnrollmentRequirements(profile);
    expect(rows.map(r => r.id)).toEqual(["birth-certificate", "curp", "guardian-ine", "good-conduct-letter", "no-outstanding-balance-letter", "latest-report-card", "psychopedagogical-record", "enrollment-application"]);
    expect(getMissingEnrollmentRequirements(profile, [])).toEqual(rows.map(r => r.id));
    const uploaded = rows.map(r => ({ requirementId: r.id, sizeBytes: 512 }));
    expect(getMissingEnrollmentRequirements(profile, uploaded)).toEqual([]);
    expect(getMissingEnrollmentRequirements(profile, uploaded.slice(1))).toEqual(["birth-certificate"]);
  });
  it("adds psychology support documents only for an explicit applicable answer", () => {
    const support = { ...profile, externalPsychologicalSupport: true };
    expect(getFullEnrollmentRequirements(support).at(-1)?.id).toBe("psychology-report");
    const uploaded = getFullEnrollmentRequirements(profile).map(r => ({ requirementId: r.id, sizeBytes: 512 }));
    expect(getMissingEnrollmentRequirements(support, uploaded)).toEqual(["psychology-report"]);
  });
  it("enforces preparatory transfer and UADY-only conditions exactly", () => {
    const p = { ...profile, schoolLevel: "preparatory" as const, transfersFromOtherSystem: true, uadySecondOrThirdYear: true, externalPsychologicalSupport: true };
    const ids = getFullEnrollmentRequirements(p).map(r => r.id);
    expect(ids).toContain("study-revalidation");
    expect(ids).toContain("english-approval");
    expect(ids).toContain("computing-approval");
    expect(ids).toContain("partial-study-certificate");
    expect(ids).not.toContain("vaccination-record");
    const without = getFullEnrollmentRequirements({ ...p, transfersFromOtherSystem: false, uadySecondOrThirdYear: false }).map(r => r.id);
    expect(without).not.toContain("study-revalidation");
    expect(without).not.toContain("english-approval");
    expect(without).not.toContain("computing-approval");
  });
  it("does not accept arbitrary slots, empty files, or oversized metadata as fulfilling a requirement", () => {
    const uploaded = getFullEnrollmentRequirements(profile).map(r => ({ requirementId: r.id, sizeBytes: 512 }));
    expect(getMissingEnrollmentRequirements(profile, uploaded.map(d => ({ ...d, sizeBytes: 0 })))).toEqual(getFullEnrollmentRequirements(profile).map(r => r.id));
    expect(getMissingEnrollmentRequirements(profile, uploaded.map(d => ({ ...d, sizeBytes: ENROLLMENT_MAX_FILE_BYTES + 1 })))).toEqual(getFullEnrollmentRequirements(profile).map(r => r.id));
    expect(getMissingEnrollmentRequirements(profile, [{ requirementId: "anything", sizeBytes: 500 }])).toEqual(getFullEnrollmentRequirements(profile).map(r => r.id));
  });
  it("requires both full-file submission confirmations", () => {
    expect(enrollmentSubmitInput.safeParse({ confirmAccurate: true }).success).toBe(false);
    expect(enrollmentSubmitInput.safeParse({ confirmAccurate: true, consentToReview: false }).success).toBe(false);
    expect(enrollmentSubmitInput.safeParse({ confirmAccurate: true, consentToReview: true }).success).toBe(true);
  });
});
