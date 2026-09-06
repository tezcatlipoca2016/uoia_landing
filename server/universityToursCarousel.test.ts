import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const carouselSource = readFileSync(resolve(process.cwd(), "client/src/components/UniversityToursCarousel.tsx"), "utf8");
const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("YES Yucatán University Tours carousel", () => {
  it("uses all supplied summit photos with bilingual event context and accessible navigation", () => {
    expect(carouselSource).toContain("YES Yucatán English Summit");
    expect(carouselSource).toContain("AI, language acquisition, and English learning");
    expect(carouselSource).toContain("IA, la adquisición del lenguaje y el aprendizaje del inglés");
    expect(carouselSource).toContain("IMG-20230622-WA0088_f47315d5.jpg");
    expect(carouselSource).toContain("IMG-20230626-WA0053_2dc26da2.jpg");
    expect(carouselSource).toContain('aria-roledescription="carousel"');
    expect(carouselSource).toContain("tourPhotos.length");
    expect(homeSource).toContain("<UniversityToursCarousel />");
  });

  it("uses an uncropped responsive frame for portrait and group tour photos", () => {
    expect(carouselSource).toContain('aspect-[4/3]');
    expect(carouselSource).toContain('object-contain duration-500');
  });
});
