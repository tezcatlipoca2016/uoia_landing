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

  it("uses the active language setting for the priority partnership hero", () => {
    expect(polyglotPage).toContain('const { language } = useLanguage()');
    expect(polyglotPage).toContain('titleLead: "Cuatro idiomas."');
    expect(polyglotPage).toContain('titleAccent: "Un futuro preparado para el mundo."');
    expect(polyglotPage).toContain('partnership: "Alianza oficial:"');
    expect(polyglotPage).toContain('partnerReported: "Datos de socios reportados por LIOTA."');
    expect(polyglotPage).toContain('magic: "Polyglot Magic de LIOTA"');
    expect(polyglotPage).toContain('titleLead: "La ciencia detrás de"');
    expect(polyglotPage).toContain('title: "Motor de personalización con IA"');
    expect(polyglotPage).toContain('label: "Cuatro idiomas · impartidos por LIOTA"');
    expect(polyglotPage).toContain('name: "Inglés"');
    expect(polyglotPage).toContain('name: "Francés"');
  });

  it("keeps LIOTA partner statistics and program information clearly attributed", () => {
    expect(polyglotPage).toContain("LIOTA-reported learners");
    expect(polyglotPage).toContain("the figures are LIOTA partner data, not UOIA results");
    expect(polyglotPage).toContain("https://languageinstituteoftheamericas.com");
    expect(polyglotPage).not.toContain("#1 ESL & Polyglot Resource in Latin America");
  });
});
