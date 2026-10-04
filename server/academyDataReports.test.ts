import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const academyDataSource = readFileSync(join(root, "client/src/pages/AcademyData.tsx"), "utf8");
const resourceSource = readFileSync(join(root, "client/src/components/ParentResourcesCard.tsx"), "utf8");
const familyEmailSource = readFileSync(join(root, "server/admissionsFamilyResources.ts"), "utf8");
const appSource = readFileSync(join(root, "client/src/App.tsx"), "utf8");
const homeEvidenceSource = readFileSync(join(root, "client/src/components/FirstWeekLearningProof.tsx"), "utf8");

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
});
