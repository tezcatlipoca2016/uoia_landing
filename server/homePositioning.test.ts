import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("future-ready family positioning", () => {
  it("frames UOIA around individualized learning, languages, and international community", () => {
    expect(homeSource).toContain("School should move");
    expect(homeSource).toContain("at your child’s pace.");
    expect(homeSource).toContain("2-hour academic core");
    expect(homeSource).toContain("AI-supported academic practice, guided by teachers");
    expect(homeSource).toContain("learning starts at your child’s level");
    expect(homeSource).toContain("Daily languages");
    expect(homeSource).toContain("International community");
  });

  it("offers both campus and flexible learning pathways to families", () => {
    expect(homeSource).toContain('id="family-pathways"');
    expect(homeSource).toContain("Join us in Mérida");
    expect(homeSource).toContain("Connect through flexible learning");
    expect(homeSource).toContain('href="/schedule-visit"');
    expect(homeSource).toContain('href="/contact"');
  });
});
