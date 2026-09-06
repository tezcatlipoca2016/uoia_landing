import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const homeSource = readFileSync(join(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("homepage visual-and-data rhythm", () => {
  it("places the verified learning proof before the first video visual", () => {
    expect(homeSource.indexOf("<ProgramStats />")).toBeGreaterThan(-1);
    expect(homeSource.indexOf("<VideoCarousel />")).toBeGreaterThan(-1);
    expect(homeSource.indexOf("<ProgramStats />")).toBeLessThan(homeSource.indexOf("<VideoCarousel />"));
  });

  it("alternates the university-tour visual, family pathway data, mascot visual, and AI Academy learning data", () => {
    const universityTours = homeSource.indexOf("<UniversityToursCarousel />");
    const pathways = homeSource.indexOf("{/* Campus and flexible learning pathways */}");
    const mascot = homeSource.indexOf("<UOIASeekerFeature isSpanish={isSpanish} />");
    const academy = homeSource.indexOf("{/* ═══════════════════════════════════════════════════════════════════════\n          FEATURED AI ACADEMY");
    const socialMedia = homeSource.indexOf("<SocialMediaHub isSpanish={isSpanish} />");

    expect(universityTours).toBeGreaterThan(homeSource.indexOf("<VideoCarousel />"));
    expect(pathways).toBeGreaterThan(universityTours);
    expect(mascot).toBeGreaterThan(pathways);
    expect(academy).toBeGreaterThan(mascot);
    expect(socialMedia).toBeGreaterThan(academy);
  });
});
