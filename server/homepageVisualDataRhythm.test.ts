import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const homeSource = readFileSync(join(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const merchSliderSource = readFileSync(join(process.cwd(), "client/src/components/HomeMerchSlider.tsx"), "utf8");

describe("homepage visual-and-data rhythm", () => {
  it("places the verified learning proof before the first video visual", () => {
    expect(homeSource.indexOf("<ProgramStats />")).toBeGreaterThan(-1);
    expect(homeSource.indexOf("<VideoCarousel />")).toBeGreaterThan(-1);
    expect(homeSource.indexOf("<ProgramStats />")).toBeLessThan(homeSource.indexOf("<VideoCarousel />"));
  });

  it("alternates the university-tour visual, community merchandise feature, family pathway data, mascot visual, and AI Academy learning data", () => {
    const universityTours = homeSource.indexOf("<UniversityToursCarousel />");
    const merchandise = homeSource.indexOf("<HomeMerchSlider isSpanish={isSpanish} />");
    const pathways = homeSource.indexOf("{/* Campus and flexible learning pathways */}");
    const mascot = homeSource.indexOf("<UOIASeekerFeature isSpanish={isSpanish} />");
    const academy = homeSource.indexOf("{/* ═══════════════════════════════════════════════════════════════════════\n          FEATURED AI ACADEMY");
    const socialMedia = homeSource.indexOf("<SocialMediaHub isSpanish={isSpanish} />");

    expect(universityTours).toBeGreaterThan(homeSource.indexOf("<VideoCarousel />"));
    expect(merchandise).toBeGreaterThan(universityTours);
    expect(pathways).toBeGreaterThan(universityTours);
    expect(pathways).toBeGreaterThan(merchandise);
    expect(mascot).toBeGreaterThan(pathways);
    expect(academy).toBeGreaterThan(mascot);
    expect(socialMedia).toBeGreaterThan(academy);
  });

  it("offers three full-frame merchandise highlights with accessible slider controls and a catalogue path", () => {
    expect(merchSliderSource).toContain("liota-black-shirt_372adec6.jpeg");
    expect(merchSliderSource).toContain("uoia-white-shirt_8ba59fc2.jpeg");
    expect(merchSliderSource).toContain("uoia-black-hat_85ad0907.jpeg");
    expect(merchSliderSource).toContain('aria-roledescription="carousel"');
    expect(merchSliderSource).toContain('href="/merch"');
    expect(merchSliderSource).toContain("Browse the full catalogue");
    expect(merchSliderSource).toContain("Ver catálogo completo");
    expect(merchSliderSource).toContain('className="h-full w-full object-contain');
    expect(merchSliderSource).toContain("scrollBy({ left:");
  });
});
