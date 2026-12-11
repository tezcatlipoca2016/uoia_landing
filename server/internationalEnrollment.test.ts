import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { enrollmentLevels, enrollmentRequirements, getEnrollmentOrigin, getEnrollmentRequirements } from "../shared/enrollmentRequirements";
import { enrollmentProfileInput, getFullEnrollmentRequirements, getMissingEnrollmentRequirements, ENROLLMENT_MAX_FILE_BYTES } from "../shared/fullEnrollment";
import EnrollmentRequirements from "../client/src/components/EnrollmentRequirements";
import EnrollmentIdentityOptions from "../client/src/components/EnrollmentIdentityOptions";
import { validateApplicationStage, journeyIssueText, type ApplicationJourneyDraft } from "../client/src/lib/admissionsJourney";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const base = { schoolLevel: "primary" as const, transfersFromOtherSystem: false, uadySecondOrThirdYear: false, externalPsychologicalSupport: false };
const ids = (country?: string, identity: "passport" | "permanent-resident-card" = "passport") => getEnrollmentRequirements("primary", country, identity).map(row => row.id);

describe("country-aware school identity documents", () => {
  it("rejects an unresolved Other country locally while leaving country optional", () => {
    const draft: ApplicationJourneyDraft = { needsGuidance: true, studentFirstName: "Synthetic", studentLastName: "Student", studentAge: "", parentName: "Synthetic Parent", parentEmail: "synthetic@example.test", parentPhone: "", contactPreference: "email", country: "Other", academicInterest: "", inquiryType: "", message: "", referralName: "", scholarshipRequest: false, monthlyBudget: "", isReturning: false, enrollmentYear: "", yearsEnrolled: "", acknowledged: true };
    const issue = { field: "country", kind: "country" as const };
    for (const country of ["Other", "otro", "Otro país", "Other country"]) {
      expect(validateApplicationStage({ ...draft, country }, 2)).toEqual([issue]);
      expect(validateApplicationStage({ ...draft, country })).toEqual([issue]);
    }
    for (const country of ["", "USA", "Canada", "Mexico", "Brazil"]) expect(validateApplicationStage({ ...draft, country })).toEqual([]);
    expect(journeyIssueText(issue, "en")).toContain("Enter the country name");
    expect(journeyIssueText(issue, "es")).toContain("Escribe el nombre del país");
  });

  it.each(["Mexico", "México", "MX", " méXICO "])("recognizes Mexican origin %s", country => expect(getEnrollmentOrigin(country)).toBe("MX"));
  it.each(["USA", "US", "U.S.", "United States", "United States of America", "Estados Unidos", "EE.UU."])("recognizes US origin %s", country => expect(getEnrollmentOrigin(country)).toBe("US"));
  it.each(["Canada", "Canadá", "CA", " canada "])("recognizes Canadian origin %s", country => expect(getEnrollmentOrigin(country)).toBe("CA"));
  it("keeps blank origin unknown and unrelated names international", () => {
    expect(getEnrollmentOrigin()).toBe("UNKNOWN");
    expect(getEnrollmentOrigin(" ")).toBe("UNKNOWN");
    expect(getEnrollmentOrigin("United Kingdom")).toBe("OTHER");
  });
  it.each(enrollmentLevels.map(level => level.id))("preserves exact legacy Mexico records at %s", level => {
    const legacy = enrollmentRequirements.filter(row => row.levels.includes(level));
    expect(getEnrollmentRequirements(level)).toEqual(legacy);
    expect(getEnrollmentRequirements(level, "México")).toEqual(legacy);
  });
  it.each(["USA", "Canada", "Brazil", ""])("replaces rather than adds Mexican categories for %s", country => {
    const passport = ids(country);
    const resident = ids(country, "permanent-resident-card");
    expect(passport).toContain("student-passport");
    expect(passport).not.toContain("student-resident-card");
    expect(resident).toContain("student-resident-card");
    expect(resident).not.toContain("student-passport");
    for (const list of [passport, resident]) {
      expect(list).toContain("guardian-government-id");
      expect(list).not.toContain("curp");
      expect(list).not.toContain("guardian-ine");
      expect(list).toHaveLength(ids("Mexico").length);
    }
  });
  it("uses accurate US/Canadian labels without mutating the approved matrix", () => {
    const us = getEnrollmentRequirements("primary", "USA", "permanent-resident-card").find(row => row.id === "student-resident-card")!;
    const ca = getEnrollmentRequirements("primary", "Canada", "permanent-resident-card").find(row => row.id === "student-resident-card")!;
    expect(us.label.en).toContain("Green Card");
    expect(ca.label.en).toContain("Canadian");
    expect(ca.label.es).toContain("Canadá");
    expect(us.sourceLabel).toBeUndefined();
    expect(Object.isFrozen(us)).toBe(true);
    expect(enrollmentRequirements.find(row => row.id === "curp")!.sourceLabel).toBe("CURP (copia)");
  });
  it("requires a real named country and an international identity choice for new profiles", () => {
    for (const countryOfOrigin of ["", " ", "Other", "otro", "Otro país"]) expect(enrollmentProfileInput.safeParse({ ...base, countryOfOrigin, identityDocument: "passport" }).success).toBe(false);
    expect(enrollmentProfileInput.safeParse({ ...base, countryOfOrigin: "USA" }).success).toBe(false);
    expect(enrollmentProfileInput.safeParse({ ...base, countryOfOrigin: "Canada", identityDocument: "permanent-resident-card" }).success).toBe(true);
    expect(enrollmentProfileInput.safeParse({ ...base, countryOfOrigin: "Mexico" }).success).toBe(true);
    expect(enrollmentProfileInput.safeParse(base).success).toBe(true);
  });
  it("requires the selected international category, not a legacy CURP or the other alternative", () => {
    const profile = { ...base, countryOfOrigin: "USA", identityDocument: "passport" as const };
    const documents = getFullEnrollmentRequirements(profile).map(row => ({ requirementId: row.id, sizeBytes: 100 }));
    expect(getMissingEnrollmentRequirements(profile, documents)).toEqual([]);
    const withoutPassport = documents.filter(row => row.requirementId !== "student-passport");
    expect(getMissingEnrollmentRequirements(profile, [...withoutPassport, { requirementId: "curp", sizeBytes: 100 }, { requirementId: "student-resident-card", sizeBytes: 100 }])).toEqual(["student-passport"]);
    for (const sizeBytes of [0, ENROLLMENT_MAX_FILE_BYTES + 1]) expect(getMissingEnrollmentRequirements(profile, [...withoutPassport, { requirementId: "student-passport", sizeBytes }])).toEqual(["student-passport"]);
  });
  it.each([false, true])("renders native public international guidance without public uploads (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/apply" }, React.createElement(EnrollmentRequirements, { isSpanish, country: "USA" })));
    expect(html).toContain(isSpanish ? "Pasaporte del estudiante" : "Student’s passport");
    expect(html).not.toContain("CURP (copy)");
    expect(html).not.toContain("CURP (copia)");
    expect(html).not.toContain("INE tutores");
    expect(html).not.toContain('type="file"');
    expect(html).not.toContain('type="number"');
    expect(html.match(/<select/g)).toHaveLength(3);
  });
  it("offers exactly two alternative identity choices in a required Canadian selector", () => {
    const html = renderToStaticMarkup(React.createElement(EnrollmentIdentityOptions, { id: "synthetic-id", country: "Canada", value: "", onChange: () => {}, language: "es", required: true }));
    expect(html.match(/<option/g)).toHaveLength(3);
    expect(html).toContain('value="passport"');
    expect(html).toContain('value="permanent-resident-card"');
    expect(html).toContain("Tarjeta PR (Canadá)");
    expect(html).toContain('required=""');
  });
});
