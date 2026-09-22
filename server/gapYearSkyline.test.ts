import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const gapYearSource = readFileSync(resolve(process.cwd(), "client/src/pages/GapYear.tsx"), "utf8");

describe("Gap Year city skyline destination cards", () => {
  it("uses managed-storage skyline images for Dallas, Denver, and Mérida", () => {
    expect(gapYearSource).toContain("dallas-texas-skyline-card_3c379217.jpg");
    expect(gapYearSource).toContain("denver-colorado-skyline-card_b4f18f73.jpg");
    expect(gapYearSource).toContain("merida-yucatan-skyline-card_03441b4e.jpg");
  });

  it("sets focused background positions so each skyline remains visible behind the destination copy", () => {
    expect(gapYearSource).toContain('imagePosition: "center 82%"');
    expect(gapYearSource).toContain('imagePosition: "center 77%"');
    expect(gapYearSource).toContain('imagePosition: "center 69%"');
    expect(gapYearSource).toContain("bg-gradient-to-t from-slate-950/70");
  });
});
