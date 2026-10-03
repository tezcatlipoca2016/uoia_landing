import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const carousel = read("client/src/components/ParentRecommendationsCarousel.tsx");
const home = read("client/src/pages/Home.tsx");

describe("homepage parent recommendation carousel", () => {
  it("uses the supplied recorded recommendations with minimal attribution and a traceable public source", () => {
    expect(carousel).toContain("Luis T.");
    expect(carousel).toContain("Lindseigh S.");
    expect(carousel).toContain("Jamar H.-M.");
    expect(carousel).toContain("Alexa Q.");
    expect(carousel).toContain("DamaMolikii D.");
    expect(carousel).toContain("https://www.facebook.com/universaloneacademy/reviews");
    expect(carousel).toContain("Public Facebook recommendation");
    expect(carousel).toContain("Recomendación pública en Facebook");
    expect(carousel).not.toContain("Strickland");
    expect(carousel).not.toContain("Holmes-Moore");
    expect(carousel).not.toContain("DSaviñon");
  });

  it("provides an accessible, pausable recommendation slider before supporting travel content", () => {
    expect(carousel).toContain('aria-roledescription="carousel"');
    expect(carousel).toContain("window.setInterval(() => move(1), 7000)");
    expect(carousel).toContain("Pause recommendation carousel");
    expect(carousel).toContain("Pausar carrusel de recomendaciones");
    expect(carousel).toContain("onMouseEnter={() => setIsPaused(true)}");
    expect(carousel).toContain("onFocusCapture={() => setIsPaused(true)}");
    expect(home.indexOf("<ParentRecommendationsCarousel isSpanish={isSpanish} />")).toBeGreaterThan(home.indexOf("PROGRAM CARDS"));
    expect(home.indexOf("<ParentRecommendationsCarousel isSpanish={isSpanish} />")).toBeLessThan(home.indexOf("<StudyTravelFeature isSpanish={isSpanish} />"));
  });
});
