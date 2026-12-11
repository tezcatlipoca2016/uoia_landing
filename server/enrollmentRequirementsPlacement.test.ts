import { jsxElements, parseTsx } from "./frontendContractTestUtils";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const apply = source("client/src/pages/Apply.tsx");
const family = source("client/src/pages/NewFamily.tsx");
describe("enrollment requirements placement", () => {
  it("offers preparation guidance before the student form, not on staff applications", () => {
    const ast = parseTsx("client/src/pages/Apply.tsx");
    const form = jsxElements(ast, "form").find(node => node.getText(ast).includes('id="application-form"'));
    expect(form).toBeDefined();
    const guidance = jsxElements(ast, "EnrollmentRequirements").filter(node => node.getStart() > apply.indexOf("Work With Us") && node.getStart() < form!.getStart());
    expect(guidance, "Preserve student-only preparation guidance before the application form").toHaveLength(1);
    let ancestor = guidance[0]?.parent;
    let studentOnly = false;
    while (ancestor) { if (/applyMode === "student"\s*&&/.test(ancestor.getText(ast))) { studentOnly = true; break; } ancestor = ancestor.parent; }
    expect(studentOnly).toBe(true);
  });
  it("keeps the document guidance on the application confirmation screen", () => {
    const successStart = apply.indexOf("if (submitted)");
    const successEnd = apply.indexOf('data-translation-safe-form="admissions"');
    expect(apply.slice(successStart, successEnd)).toContain('<EnrollmentRequirements isSpanish={language === "es"} country={form.country} />');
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
    expect(submit).toContain("const parentEmail = form.parentEmail.trim()");
    expect(submit).toMatch(/submitMutation\.mutate\(\{[\s\S]*?parentEmail(?:\s*,|\s*:)/);
    const ast = parseTsx("client/src/pages/Apply.tsx");
    const form = jsxElements(ast, "form").find(node => node.getText(ast).includes('id="application-form"'));
    expect(form?.getText(ast)).toContain("onSubmit={handleSubmit}");
    expect(apply).toContain('type="submit"');
  });
});
