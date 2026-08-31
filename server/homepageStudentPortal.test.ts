import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const homePagePath = path.resolve(process.cwd(), "client/src/pages/Home.tsx");
const homePage = fs.readFileSync(homePagePath, "utf8");

describe("homepage Student Portal banner", () => {
  it("keeps a prominent Student Portal access path in the hero", () => {
    expect(homePage).toContain("Already enrolled?");
    expect(homePage).toContain("Student Portal");
    expect(homePage).toContain("https://uni1starstimeback.click/login");
  });

  it("places the AI Academy and Student Portal pathway cards below the hero slideshow", () => {
    const slideshowIndex = homePage.indexOf("<CommunitySlideshow isSpanish={isSpanish} />");
    const aiAcademyIndex = homePage.indexOf('href="/ai-academy"', slideshowIndex);
    const studentPortalIndex = homePage.indexOf("https://uni1starstimeback.click/login", slideshowIndex);

    expect(slideshowIndex).toBeGreaterThan(-1);
    expect(aiAcademyIndex).toBeGreaterThan(slideshowIndex);
    expect(studentPortalIndex).toBeGreaterThan(slideshowIndex);
    expect(homePage).toContain('className="mt-8 grid gap-3 sm:grid-cols-2"');
  });

  it("keeps the Spanish Student Portal copy for Spanish-speaking families", () => {
    expect(homePage).toContain("¿Ya eres parte?");
    expect(homePage).toContain("Portal del Estudiante");
  });
});
