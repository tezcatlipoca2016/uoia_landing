import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("AI Academy hero priority", () => {
  it("keeps AI Academy discoverable through the compact program choice after the slideshow", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
    const slideshow = source.indexOf("<CommunitySlideshow isSpanish={isSpanish} />");
    const aiCue = source.indexOf('href="/ai-academy"', slideshow);
    expect(aiCue).toBeGreaterThan(-1);
    expect(aiCue).toBeGreaterThan(slideshow);
    expect(source).toContain('id="programs" className="public-home-section public-program-choice"');
    expect(source).toContain('href="#programs"');
    expect(source).toContain("Focused 2-hour ed-tech academic core");
    expect(source).toContain("Núcleo académico de tecnología educativa de 2 horas");
  });
});
