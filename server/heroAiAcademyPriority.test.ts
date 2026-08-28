import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("AI Academy hero priority", () => {
  it("keeps the focused two-hour AI Academy pathway above the homepage headline", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
    const aiCue = source.indexOf('href="/ai-academy"\n                className="group mb-6');
    const headline = source.indexOf('<h1 className="text-5xl');
    expect(aiCue).toBeGreaterThan(-1);
    expect(headline).toBeGreaterThan(aiCue);
    expect(source).toContain("Focused 2-hour ed-tech academic core");
    expect(source).toContain("Núcleo académico de tecnología educativa de 2 horas");
  });
});
