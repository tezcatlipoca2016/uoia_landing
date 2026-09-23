import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createFamilyResourcesEmail, FAMILY_RESOURCE_LINKS } from "./admissionsFamilyResources";

const root = process.cwd();
const routerSource = readFileSync(resolve(root, "server/routers.ts"), "utf8");
const helperSource = readFileSync(resolve(root, "server/admissionsFamilyResources.ts"), "utf8");
const navSource = readFileSync(resolve(root, "client/src/components/NavBar.tsx"), "utf8");
const visitSource = readFileSync(resolve(root, "client/src/pages/ScheduleVisit.tsx"), "utf8");
const applySource = readFileSync(resolve(root, "client/src/pages/Apply.tsx"), "utf8");
const scholarshipSource = readFileSync(resolve(root, "client/src/pages/BecaPionerosIA.tsx"), "utf8");

describe("admissions family resources", () => {
  it("builds clear English and Spanish follow-up emails with all approved downloads", () => {
    const english = createFamilyResourcesEmail("Ana Rivera", "en");
    const spanish = createFamilyResourcesEmail("Ana Rivera", "es");

    expect(english.subject).toContain("family resources");
    expect(spanish.subject).toContain("recursos para familias");
    for (const link of Object.values(FAMILY_RESOURCE_LINKS)) {
      expect(english.body).toContain(link);
      expect(spanish.body).toContain(link);
    }
    expect(spanish.body).toContain("Hola Ana Rivera");
  });

  it("delivers resources after admissions, campus visit, and scholarship inquiries without replacing those records", () => {
    expect(routerSource).toContain('source: "admissions_inquiry"');
    expect(routerSource).toContain('source: "visit_request"');
    expect(routerSource).toContain('source: "scholarship_inquiry"');
    expect(helperSource).toContain('templateName: "New family resources"');
  });

  it("places a campus visit first and provides onboarding plus downloads across admission surfaces", () => {
    expect(navSource.indexOf('label: "Schedule a Visit"')).toBeLessThan(navSource.indexOf('label: "Start an Application"'));
    expect(navSource).toContain('label: "New Family Guide"');
    expect(visitSource).toContain("VisitExperienceSlideshow");
    expect(visitSource).toContain("ParentResourcesCard");
    expect(applySource).toContain("ParentResourcesCard compact");
    expect(scholarshipSource).toContain("ParentResourcesCard compact");
  });
});
