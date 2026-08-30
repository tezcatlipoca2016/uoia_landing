import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const polyglotSource = readFileSync(resolve(process.cwd(), "client/src/pages/Polyglot.tsx"), "utf8");

describe("public testimonial compliance", () => {
  it("uses recorded community stories and admissions pathways instead of fabricated reviews", () => {
    expect(homeSource).toContain("Recorded stories");
    expect(homeSource).toContain("https://www.youtube.com/@universalonemerida");
    expect(homeSource).toContain("Schedule a visit");
    expect(homeSource).not.toMatch(/Sarah J\.|Michael T\.|Valentina Simón|⭐⭐⭐⭐⭐/);
    expect(homeSource).not.toContain("UOIA has completely transformed how my daughter views learning");
  });

  it("does not copy LIOTA reviewer names, quotations, or ratings into the partnership page", () => {
    expect(polyglotSource).toContain("LIOTA Partner Information");
    expect(polyglotSource).toContain("https://languageinstituteoftheamericas.com");
    expect(polyglotSource).not.toMatch(/Lorena|Vanessa|Paola Morales|★★★★★/);
    expect(polyglotSource).not.toContain("My kid loves going to LIOTA");
  });
});
