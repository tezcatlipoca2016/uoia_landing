import { describe, expect, it } from "vitest";
import { applicationFieldStage, applicationMessage, applicationStages, campusDate, enrollmentChecklist, journeyIssueText, validateApplicationStage, validateVisitRequest, type ApplicationJourneyDraft } from "../client/src/lib/admissionsJourney";

export const validDraft: ApplicationJourneyDraft = {
  programId: 101, needsGuidance: false, studentFirstName: "Fixture", studentLastName: "Student", studentAge: "",
  parentName: "Fixture Parent", parentEmail: "fixture@example.invalid", parentPhone: "", contactPreference: "email",
  country: "", academicInterest: "", inquiryType: "", message: "", referralName: "", scholarshipRequest: false,
  monthlyBudget: "", isReturning: false, enrollmentYear: "", yearsEnrolled: "", acknowledged: true,
};

describe("application journey local validation", () => {
  it("keeps backend-required names and email, but makes age, phone and extra family details optional", () => {
    expect(validateApplicationStage(validDraft)).toEqual([]);
    expect(validateApplicationStage({ ...validDraft, studentLastName: " " })).toContainEqual({ field: "studentLastName", kind: "required" });
    expect(validateApplicationStage({ ...validDraft, parentName: " " })).toContainEqual({ field: "parentName", kind: "required" });
  });
  it("permits an honest guidance request without a fabricated program ID", () => {
    expect(validateApplicationStage({ ...validDraft, programId: undefined, needsGuidance: true }, 1)).toEqual([]);
    expect(validateApplicationStage({ ...validDraft, programId: undefined }, 1)).toEqual([{ field: "programId", kind: "required" }]);
  });
  it("validates only the current stage on advancement and the entire application on final send", () => {
    const partial = { ...validDraft, parentEmail: "not-an-email", studentFirstName: "", acknowledged: false };
    expect(validateApplicationStage(partial, 1)).toEqual([]);
    expect(validateApplicationStage(partial, 2)).toEqual([{ field: "parentEmail", kind: "email" }]);
    expect(validateApplicationStage(partial, 3)).toEqual([{ field: "studentFirstName", kind: "required" }]);
    expect(validateApplicationStage(partial, 4)).toEqual([{ field: "acknowledged", kind: "required" }]);
    expect(validateApplicationStage(partial)).toHaveLength(3);
  });
  it.each(["2", "26", "3.5", "-1", "nine"])("rejects invalid optional student age %s", age => {
    expect(validateApplicationStage({ ...validDraft, studentAge: age }, 3)).toContainEqual({ field: "studentAge", kind: "age" });
  });
  it("requests a phone only for phone contact and preserves scholarship budget requirements", () => {
    expect(validateApplicationStage({ ...validDraft, contactPreference: "phone" }, 2)).toContainEqual({ field: "parentPhone", kind: "required" });
    expect(validateApplicationStage({ ...validDraft, scholarshipRequest: true }, 3)).toContainEqual({ field: "monthlyBudget", kind: "required" });
    expect(validateApplicationStage({ ...validDraft, scholarshipRequest: false }, 3)).toEqual([]);
  });
  it("validates returning-family years without adding requirements to new families", () => {
    expect(validateApplicationStage({ ...validDraft, isReturning: true, enrollmentYear: "1900", yearsEnrolled: "0" }, 3)).toEqual([{ field: "enrollmentYear", kind: "year" }, { field: "yearsEnrolled", kind: "years" }]);
    expect(validateApplicationStage({ ...validDraft, isReturning: false, enrollmentYear: "1900", yearsEnrolled: "0" }, 3)).toEqual([]);
  });
  it("maps planning and contact preferences additively to the existing API message without losing family text", () => {
    const message = applicationMessage("  Keep this family question.  ", { campus: "Denver", entryPeriod: "Spring 2027", expectedGrade: "Grade 4", contactPreference: "email", needsGuidance: true });
    expect(message).toContain("Keep this family question.");
    expect(message).toContain("Preferred campus: Denver");
    expect(message).toContain("Intended entry period: Spring 2027");
    expect(message).toContain("Expected grade / age band: Grade 4");
    expect(message).toContain("family requests help choosing");
    expect(message).toContain("Preferred contact: email");
  });
  it("localizes error text without modifying identifiers or answers", () => {
    const issue = { field: "parentEmail", kind: "email" } as const;
    expect(journeyIssueText(issue, "en")).toContain("Enter a valid email");
    expect(journeyIssueText(issue, "es")).toContain("Ingresa un correo electrónico válido");
    expect(applicationStages.en).toHaveLength(4);
    expect(applicationStages.es).toHaveLength(4);
    expect(applicationFieldStage("parentEmail")).toBe(2);
    expect(applicationFieldStage("studentFirstName")).toBe(3);
  });
});

describe("visit request local validation", () => {
  it("uses the campus date rather than the browser or UTC day near midnight", () => {
    expect(campusDate(new Date("2026-12-08T01:00:00Z"))).toBe("2026-12-07");
  });
  it("accepts a preferred weekday without treating it as confirmed availability", () => {
    expect(validateVisitRequest({ parentName: "Fixture Parent", email: "fixture@example.invalid", preferredDate: "2026-12-08" }, "2026-12-07")).toEqual([]);
  });
  it.each(["2026-12-06", "2026-12-12", "2026-02-30", "invalid", "2026-12-01"])("rejects invalid, past, or weekend date %s", preferredDate => {
    expect(validateVisitRequest({ parentName: "Fixture Parent", email: "fixture@example.invalid", preferredDate }, "2026-12-07")).toContainEqual({ field: "preferredDate", kind: "date" });
  });
});

describe("truthful enrollment checklist", () => {
  it.each(["draft", "submitted", "changes_requested", "verified"] as const)("does not infer agreement, finance, or enrollment from document state %s", status => {
    const checklist = enrollmentChecklist(status, false);
    expect(checklist).toHaveLength(6);
    expect(checklist.slice(3).every(row => row.state.startsWith("Not confirmed in this file"))).toBe(true);
  });
  it("only says documents verified when the trusted packet is verified, in both languages", () => {
    expect(enrollmentChecklist("submitted", false)[2].state).toContain("awaiting review");
    expect(enrollmentChecklist("verified", false)[2].state).toBe("Documents verified · Admissions");
    expect(enrollmentChecklist("verified", true)[2].state).toBe("Documentos verificados · Admisiones");
    expect(enrollmentChecklist("changes_requested", true)[2].state).toContain("Familia");
  });
});
