import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("AI Academy hero priority", () => {
  it("keeps the focused two-hour AI Academy pathway directly below the homepage slideshow", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
    const slideshow = source.indexOf("<CommunitySlideshow isSpanish={isSpanish} />");
    const aiCue = source.indexOf('href="/ai-academy"', slideshow);
    expect(aiCue).toBeGreaterThan(-1);
    expect(aiCue).toBeGreaterThan(slideshow);
    expect(source).toContain('className="mt-8 grid gap-3 sm:grid-cols-2"');
    expect(source).toContain("Focused 2-hour ed-tech academic core");
    expect(source).toContain("Núcleo académico de tecnología educativa de 2 horas");
  });
});
