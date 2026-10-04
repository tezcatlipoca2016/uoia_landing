import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const academyDataSource = readFileSync(join(root, "client/src/pages/AcademyData.tsx"), "utf8");
const resourceSource = readFileSync(join(root, "client/src/components/ParentResourcesCard.tsx"), "utf8");
const familyEmailSource = readFileSync(join(root, "server/admissionsFamilyResources.ts"), "utf8");
const appSource = readFileSync(join(root, "client/src/App.tsx"), "utf8");
const homeEvidenceSource = readFileSync(join(root, "client/src/components/FirstWeekLearningProof.tsx"), "utf8");
const visualEvidenceSource = readFileSync(join(root, "client/src/components/MonthlyEvidenceVisuals.tsx"), "utf8");

describe("Academy Data public reports", () => {
  it("registers a public Academy Data hub with the September 2026 aggregate metrics", () => {
    expect(appSource).toContain('path={"/academy-data"}');
    expect(academyDataSource).toContain("September 2026 · first public report");
    expect(academyDataSource).toContain('value: "6,506"');
    expect(academyDataSource).toContain('value: "82.3%"');
    expect(academyDataSource).toContain('value: "77"');
  });

  it("publishes both public September PDF editions through the resource library and family follow-up email", () => {
    expect(resourceSource).toContain("UOIA-September-2026-Academy-Evidence-EN_dd8c9deb.pdf");
    expect(resourceSource).toContain("UOIA-September-2026-Resumen-Evidencia-ES_03a08758.pdf");
    expect(familyEmailSource).toContain("septemberEvidenceEnglish");
    expect(familyEmailSource).toContain("septemberEvidenceSpanish");
    expect(familyEmailSource).toContain('academyData: "/academy-data"');
  });

  it("keeps student-level records out of the public data hub and creates a homepage path to the report", () => {
    expect(academyDataSource).toContain("We do not publish names, aliases, roster rows");
    expect(academyDataSource).toContain("No publicamos nombres, alias, filas de matrícula");
    expect(academyDataSource).not.toContain("Liam Rivero");
    expect(academyDataSource).not.toContain("Kyan Bell");
    expect(homeEvidenceSource).toContain('href="/academy-data"');
    expect(homeEvidenceSource).toContain("View the September public report");
    expect(homeEvidenceSource).toContain("Ver informe público de septiembre");
  });

  it("uses the verified September aggregate metrics in the homepage evidence board", () => {
    expect(homeEvidenceSource).toContain("SEPTEMBER 2026 · EVIDENCE BOARD");
    expect(homeEvidenceSource).toContain('value: "29"');
    expect(homeEvidenceSource).toContain('value: "6,506"');
    expect(homeEvidenceSource).toContain('value: "82.3%"');
    expect(homeEvidenceSource).toContain('value: "77"');
    expect(homeEvidenceSource).toContain("not individual grades");
  });

  it("makes the 82.3 percent September math-accuracy measure visual and accessible", () => {
    expect(homeEvidenceSource).toContain("September’s math accuracy signal");
    expect(homeEvidenceSource).toContain('role="progressbar"');
    expect(homeEvidenceSource).toContain("aria-valuenow={82.3}");
    expect(homeEvidenceSource).toContain('transform: "scaleX(0.823)"');
    expect(homeEvidenceSource).toContain("does not represent individual grades or student outcomes");
  });

  it("adds visual September reports with group-level context while excluding individual-profile graphics", () => {
    expect(academyDataSource).toContain("MonthlyEvidenceVisuals");
    expect(visualEvidenceSource).toContain("khan-academy-september-2026_66e7df32.jpg");
    expect(visualEvidenceSource).toContain("prodigy-math-september-2026_5797a143.png");
    expect(visualEvidenceSource).toContain("readtheory-september-2026_8b2f1650.png");
    expect(visualEvidenceSource).toContain("language-achievement-september-2026_8c08e5a6.png");
    expect(visualEvidenceSource).toContain("Group labels represent learning communities");
    expect(visualEvidenceSource).not.toContain("SkillsforaBrighterFuture");
    expect(visualEvidenceSource).not.toContain("Other person reached");
  });
});
