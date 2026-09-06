import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const featureSource = readFileSync(resolve(process.cwd(), "client/src/components/UOIASeekerFeature.tsx"), "utf8");
const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("UOIA Seeker brand feature", () => {
  it("presents the supplied mascot artwork with English and Spanish supporting identity copy", () => {
    expect(featureSource).toContain("/manus-storage/personaje_9351426c.png");
    expect(featureSource).toContain("Meet UOIA Seeker.");
    expect(featureSource).toContain("Conoce a UOIA Seeker.");
    expect(featureSource).toContain("Universal One International Academy crest");
    expect(featureSource).toContain("UOIA Seeker, la nueva mascota");
    expect(homeSource).toContain("<UOIASeekerFeature isSpanish={isSpanish} />");
  });
});
