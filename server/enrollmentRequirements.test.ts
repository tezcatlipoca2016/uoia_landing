import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import EnrollmentRequirements from "../client/src/components/EnrollmentRequirements";
import { enrollmentRequirements, getEnrollmentRequirements, enrollmentLevels, type EnrollmentLevel } from "../client/src/lib/enrollmentRequirements";
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const common = ["birth-certificate", "curp", "guardian-ine", "psychopedagogical-record", "enrollment-application", "psychology-report"];
const expectedByLevel: Record<EnrollmentLevel, string[]> = {
  maternal: ["birth-certificate", "vaccination-record", "curp", "guardian-ine", "psychopedagogical-record", "enrollment-application", "psychology-report"],
  preschool: ["birth-certificate", "vaccination-record", "curp", "guardian-ine", "good-conduct-letter", "no-outstanding-balance-letter", "latest-report-card", "psychopedagogical-record", "enrollment-application", "psychology-report"],
  primary: ["birth-certificate", "curp", "guardian-ine", "good-conduct-letter", "no-outstanding-balance-letter", "latest-report-card", "psychopedagogical-record", "enrollment-application", "psychology-report"],
  secondary: ["birth-certificate", "curp", "guardian-ine", "good-conduct-letter", "no-outstanding-balance-letter", "latest-report-card", "psychopedagogical-record", "enrollment-application", "psychology-report"],
  preparatory: ["birth-certificate", "curp", "guardian-ine", "partial-study-certificate", "study-revalidation", "english-approval", "computing-approval", "good-conduct-letter", "no-outstanding-balance-letter", "latest-report-card", "psychopedagogical-record", "enrollment-application", "psychology-report"],
};
describe("enrollment document preparation requirements", () => {
  it.each(enrollmentLevels.map(x => x.id))("matches every source requirement for %s", level => {
    expect(getEnrollmentRequirements(level).map(x => x.id)).toEqual(expectedByLevel[level]);
  });
  it("shows shared records before a level is selected and preserves source order", () => {
    expect(getEnrollmentRequirements().map(x => x.id)).toEqual(common);
    expect(enrollmentRequirements.map(x => x.id)).toEqual([
      "birth-certificate", "vaccination-record", "curp", "guardian-ine", "partial-study-certificate", "study-revalidation", "english-approval", "computing-approval", "good-conduct-letter", "no-outstanding-balance-letter", "latest-report-card", "psychopedagogical-record", "enrollment-application", "psychology-report",
    ]);
  });
  it("does not turn conditional support, transfer, or UADY-only records into universal requirements", () => {
    expect(enrollmentRequirements.filter(x => x.status === "conditional").map(x => x.id)).toEqual(["study-revalidation", "english-approval", "computing-approval", "psychology-report"]);
    for (const id of ["english-approval", "computing-approval"]) {
      const row = enrollmentRequirements.find(x => x.id === id)!;
      expect(row.levels).toEqual(["preparatory"]);
      expect(row.condition?.en).toContain("2nd and 3rd year");
      expect(row.condition?.en).toContain("UADY only");
      expect(row.condition?.es).toContain("solo UADY");
    }
    expect(enrollmentRequirements.find(x => x.id === "psychology-report")?.condition?.en).toContain("external psychological support");
    expect(enrollmentRequirements.find(x => x.id === "study-revalidation")?.condition?.en).toContain("another education system");
  });
  it("limits the copy designation to the three labels in the source", () => {
    expect(enrollmentRequirements.filter(x => x.label.en.includes("(copy)")).map(x => x.id)).toEqual(["birth-certificate", "vaccination-record", "curp"]);
    expect(enrollmentRequirements.filter(x => x.label.es.includes("(copia)")).map(x => x.id)).toEqual(["birth-certificate", "vaccination-record", "curp"]);
  });
  it.each([false, true])("renders a bilingual non-blocking native checklist (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/apply" }, React.createElement(EnrollmentRequirements, { isSpanish })));
    expect(html).toContain(`translate="no" lang="${isSpanish ? "es" : "en"}"`);
    expect(html).toContain(isSpanish ? "Qué necesitas para comenzar" : "What you’ll need to get started");
    expect(html).toContain(isSpanish ? "Puedes enviar tu consulta inicial sin subir documentos." : "You can submit your initial inquiry without uploading documents.");
    expect(html).toContain(isSpanish ? "un canal seguro de entrega" : "a secure delivery channel");
    expect(html).toContain(isSpanish ? "Si aplica" : "If applicable");
    expect(html).toContain(isSpanish ? "Elige un nivel escolar" : "Choose a school level");
    expect(html).toContain('href="/contact"');
    expect(html.match(/<option /g)?.length).toBe(enrollmentLevels.length + 1 + 5);
    expect(html.match(/<li /g)?.length).toBe(common.length);
    expect(html).toContain("<summary");
    expect(html).toContain("<select");
    expect(html).not.toMatch(/<details[^>]*\sopen|<form|type="file"|type="checkbox"|name="|\srequired(?:=|>)/);
    expect(html).not.toContain("english-approval");
  });
});
