import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const athleticsSource = readFileSync(resolve(root, "client/src/components/AthleticsAbroadProof.tsx"), "utf8");
const gapYearSource = readFileSync(resolve(root, "client/src/pages/GapYear.tsx"), "utf8");
const originSource = readFileSync(resolve(root, "client/src/components/UniversalOneOrigin.tsx"), "utf8");
const homeSource = readFileSync(resolve(root, "client/src/pages/Home.tsx"), "utf8");

describe("athletics-abroad proof and Universal One origin story", () => {
  it("shares athlete study-abroad evidence only as aggregate, privacy-safe information", () => {
    expect(athleticsSource).toContain("8,260 recorded learning minutes and 57 skills mastered");
    expect(athleticsSource).toContain("8,260 minutos de aprendizaje registrados y 57 habilidades dominadas");
    expect(athleticsSource).toContain("We do not publish student names, individual hours, grades, or identifiable results.");
    expect(athleticsSource).toContain("No publicamos nombres, horas, calificaciones ni resultados identificables de estudiantes.");
    expect(athleticsSource).not.toContain("Diego Altamirano");
    expect(athleticsSource).not.toContain("Cristian Cortes");
    expect(athleticsSource).not.toContain("Eleazar Ruiz");
    expect(athleticsSource).toContain("athletics-abroad-cohort-results_7bb5c7c2.png");
    expect(athleticsSource).toContain("usa-athlete-on-field_83cf6476.jpg");
    expect(athleticsSource).toContain("bg-slate-950 object-contain object-center");
    expect(gapYearSource).toContain('<AthleticsAbroadProof isSpanish={isSpanish} />');
  });

  it("explains the logo inspiration in a bilingual, non-affiliation-safe homepage feature", () => {
    expect(originSource).toContain("The Universal One, Walter Russell’s 1926 book");
    expect(originSource).toContain("The Universal One, el libro de 1926 de Walter Russell");
    expect(originSource).toContain("not affiliated with Walter Russell");
    expect(originSource).toContain("no está afiliada con Walter Russell");
    expect(originSource).toContain("universal-one-logo-meaning_7c90f1e0.jpg");
    expect(homeSource).toContain('<UniversalOneOrigin isSpanish={isSpanish} />');
    expect(homeSource.indexOf('<UniversalOneOrigin isSpanish={isSpanish} />')).toBeLessThan(homeSource.indexOf("<UOIASeekerFeature isSpanish={isSpanish} />"));
  });
});
