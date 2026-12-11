import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const pageSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/AIAcademy.tsx"),
  "utf8",
);

describe("AI Academy software directory order", () => {
  it("keeps the intact software/access block after focus and before the next section", () => {
    const focusSection = pageSource.indexOf(
      '<section id="focus-method"',
    );
    const focusSectionEnd = pageSource.indexOf(
      'id="schedule"', focusSection,
    );
    const softwareBlock = pageSource.indexOf(
      '<section aria-labelledby="school-access-title"',
    );
    const directory = pageSource.indexOf(
      '<LearningToolsDirectory isSpanish={isSpanish} />',
    );

    expect(focusSection).toBeGreaterThanOrEqual(0);
    expect(focusSectionEnd).toBeGreaterThan(focusSection);
    expect(softwareBlock).toBeGreaterThan(focusSectionEnd);
    expect(directory).toBeGreaterThan(softwareBlock);
    expect(pageSource.indexOf("<AcademyBotanySection", directory)).toBeGreaterThan(
      directory,
    );
  });

  it("does not duplicate the school access banner or seven-tool directory", () => {
    expect(
      pageSource.match(/aria-labelledby="school-access-title"/g),
    ).toHaveLength(1);
    expect(
      pageSource.match(/<LearningToolsDirectory isSpanish=\{isSpanish\} \/>/g),
    ).toHaveLength(1);
  });
});

describe("existing Arcade student shortcut", () => {
  it("preserves the shared seven-tool directory and offers native safe play access", async () => {
    const { learningSoftwareDirectory } = await import("../client/src/lib/learningSoftwareDirectory");
    expect(learningSoftwareDirectory).toHaveLength(7);
    expect(learningSoftwareDirectory.filter(resource => resource.id === "steam-arcade")).toHaveLength(1);
    expect(learningSoftwareDirectory.find(resource => resource.id === "steam-arcade")?.url).toBe("https://steamarcade-iemb9qev.manus.space/");
    const page = readFileSync(resolve(process.cwd(), "client/src/pages/LearningSoftware.tsx"), "utf8");
    expect(page).toContain('href={studentArcade.url} target="_blank" rel="noopener noreferrer"');
    expect(page).toContain('"Jugar en STEAM Arcade" : "Play STEAM Arcade"');
    expect(page).toContain('<EdTechTimeFeature isSpanish={isSpanish} />');
    expect(page).toContain('<LicensePlans isSpanish={isSpanish} />');
  });
});
