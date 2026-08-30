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

  it("keeps the Spanish Student Portal copy for Spanish-speaking families", () => {
    expect(homePage).toContain("¿Ya eres parte?");
    expect(homePage).toContain("Portal del Estudiante");
  });
});
