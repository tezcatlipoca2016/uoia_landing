import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { usaTravelGallery } from "@shared/usaTravelGallery";

const root = process.cwd();
const gapYearSource = readFileSync(resolve(root, "client/src/pages/GapYear.tsx"), "utf8");
const homeSource = readFileSync(resolve(root, "client/src/pages/Home.tsx"), "utf8");
const studyTravelSource = readFileSync(resolve(root, "client/src/components/StudyTravelFeature.tsx"), "utf8");

describe("curated U.S. study-travel imagery", () => {
  it("keeps the supplied travel images in managed storage with bilingual, accessible context", () => {
    expect(usaTravelGallery).toHaveLength(16);
    for (const photo of usaTravelGallery) {
      expect(photo.src).toMatch(/^\/manus-storage\/usa-/);
      expect(photo.alt.length).toBeGreaterThan(20);
      expect(photo.caption.length).toBeGreaterThan(2);
      expect(photo.captionEs.length).toBeGreaterThan(2);
      expect(photo.detail.length).toBeGreaterThan(20);
      expect(photo.detailEs.length).toBeGreaterThan(20);
    }
  });

  it("extends the Gap Year lightbox gallery with the curated travel collection", () => {
    expect(gapYearSource).toContain('import { usaTravelGallery } from "@shared/usaTravelGallery"');
    expect(gapYearSource).toContain("const travelGallery = [...gapYearGallery, ...usaTravelGallery]");
    expect(gapYearSource).toContain('loading="lazy"');
    expect(gapYearSource).toContain("STUDENT LIFE & TRAVEL");
    expect(gapYearSource).toContain("bg-slate-950 object-contain object-center");
  });

  it("places the premium linked study-travel story directly below the homepage hero", () => {
    expect(homeSource).toContain('import StudyTravelFeature from "@/components/StudyTravelFeature"');
    expect(homeSource.indexOf("<StudyTravelFeature isSpanish={isSpanish} />")).toBeLessThan(homeSource.indexOf("<VideoCarousel />"));
    expect(studyTravelSource).toContain("STUDY & TRAVEL EXPERIENCES");
    expect(studyTravelSource).toContain('href="/contact"');
    expect(studyTravelSource).not.toContain('href="/gap-year"');
    expect(studyTravelSource).toContain("usa-stadium-day_62d8f9cf.jpg");
    expect(studyTravelSource).toContain("usa-team-visit_acc7079d.jpg");
    expect(studyTravelSource).toContain("usa-athlete-focus_59cf83bb.jpg");
    expect(studyTravelSource).toContain("Travel, visits, and participation depend on confirmed eligibility");
    expect(studyTravelSource).toContain("bg-slate-950 object-contain object-center");
  });
});
