import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createFamilyResourcesEmail, FAMILY_RESOURCE_LINKS } from "./admissionsFamilyResources";

const root = process.cwd();
const routerSource = readFileSync(resolve(root, "server/routers.ts"), "utf8");
const helperSource = readFileSync(resolve(root, "server/admissionsFamilyResources.ts"), "utf8");
const navSource = readFileSync(resolve(root, "client/src/components/NavBar.tsx"), "utf8");
const visitSource = readFileSync(resolve(root, "client/src/pages/ScheduleVisit.tsx"), "utf8");
const visitSlideshowSource = readFileSync(resolve(root, "client/src/components/VisitExperienceSlideshow.tsx"), "utf8");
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

  it("keeps optional visit requests and onboarding downloads discoverable across admission surfaces", () => {
    expect(navSource.indexOf('label: "Request a Visit"')).toBeGreaterThan(-1);
    expect(navSource).toContain('href: "/schedule-visit"');
    expect(navSource).toContain('label: "New Family Guide"');
    expect(visitSource).toContain("VisitExperienceSlideshow");
    expect(visitSource).toContain("ParentResourcesCard");
    expect(applySource).toContain("ParentResourcesCard compact");
    expect(scholarshipSource).toContain("ParentResourcesCard compact");
  });

  it("uses media kit pages—not campus photos—for the visit-page slideshow and the new Spanish presentation", () => {
    expect(visitSlideshowSource).toContain("spanish-presentation-cover-01_9415a8cd.jpg");
    expect(visitSlideshowSource).toContain("spanish-media-kit-cover-1_b956c70b.jpg");
    expect(visitSlideshowSource).toContain("english-media-kit-cover-1_d7e38143.jpg");
    expect(visitSlideshowSource).toContain("UOIA-Parent-Pitch-Deck-Spanish-Light_420311b8.pdf");
    expect(visitSlideshowSource).not.toContain("WhatsAppImage2026-06-23at9.05.07PM");
  });
});
