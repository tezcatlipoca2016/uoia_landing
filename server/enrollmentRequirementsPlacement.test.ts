import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const apply = source("client/src/pages/Apply.tsx");
const family = source("client/src/pages/NewFamily.tsx");
describe("enrollment requirements placement", () => {
  it("offers preparation guidance before the student form, not on staff applications", () => {
    expect(apply).toContain('applyMode === "student" && <div className="mb-6"><EnrollmentRequirements isSpanish={language === "es"} /></div>');
    const beforeForm = apply.indexOf('{applyMode === "student" && <div className="mb-6">');
    expect(beforeForm).toBeGreaterThan(apply.indexOf("Work With Us"));
    expect(beforeForm).toBeLessThan(apply.indexOf('{applyMode === "student" && !selectedProgram'));
    expect(beforeForm).toBeLessThan(apply.indexOf('<form id="application-form" onSubmit={handleSubmit}'));
  });
  it("keeps the document guidance on the application confirmation screen", () => {
    const successStart = apply.indexOf("if (submitted)");
    const successEnd = apply.indexOf('data-translation-safe-form="admissions"');
    expect(apply.slice(successStart, successEnd)).toContain('<EnrollmentRequirements isSpanish={language === "es"} />');
  });
  it("reuses the bilingual guidance in New Family without replacing media-kit resources", () => {
    expect(family).toContain('<EnrollmentRequirements isSpanish={spanish} />');
    expect(family).toContain("<ParentResourcesCard />");
    expect(family).toContain('<main className="notranslate pt-20" translate="no" lang={language}>');
    expect(family.indexOf("<EnrollmentRequirements")).toBeLessThan(family.indexOf("<ParentResourcesCard />"));
  });
  it("does not add a document requirement or checklist state to the admissions mutation", () => {
    const submit = apply.slice(apply.indexOf("const handleSubmit ="), apply.indexOf("if (submitted)"));
    expect(submit).not.toContain("getEnrollmentRequirements");
    expect(submit).not.toContain("enrollmentRequirements");
    expect(submit).not.toContain("requiredDocuments");
    expect(submit).toContain("submitMutation.mutate");
    expect(submit).toContain("parentEmail,");
    expect(apply).toContain('<form id="application-form" onSubmit={handleSubmit}');
    expect(apply).toContain('type="submit"');
  });
});
