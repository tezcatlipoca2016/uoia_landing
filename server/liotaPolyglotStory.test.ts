import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const polyglotPage = readFileSync(resolve(process.cwd(), "client/src/pages/Polyglot.tsx"), "utf8");

describe("LIOTA-led Polyglot story", () => {
  it("identifies the four LIOTA-led language offerings", () => {
    expect(polyglotPage).toContain('name: "English"');
    expect(polyglotPage).toContain('name: "Español"');
    expect(polyglotPage).toContain('name: "Português"');
    expect(polyglotPage).toContain('name: "Français"');
    expect(polyglotPage).toContain("English, Spanish, Portuguese, and French");
  });

  it("keeps LIOTA partner statistics and program information clearly attributed", () => {
    expect(polyglotPage).toContain("LIOTA-reported learners");
    expect(polyglotPage).toContain("the figures are LIOTA partner data, not UOIA results");
    expect(polyglotPage).toContain("https://languageinstituteoftheamericas.com");
    expect(polyglotPage).not.toContain("#1 ESL & Polyglot Resource in Latin America");
  });
});
