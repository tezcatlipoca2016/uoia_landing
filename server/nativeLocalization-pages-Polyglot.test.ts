import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const activeLanguage = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => activeLanguage,
}));
// Shared navigation/footer have their own localization coverage and client hooks.
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

import Polyglot from "../client/src/pages/Polyglot";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Polyglot.tsx"), "utf8");

function render(language: "en" | "es") {
  activeLanguage.language = language;
  // This node-only Vitest config uses the classic JSX transform.
  vi.stubGlobal("React", React);
  return renderToStaticMarkup(createElement(Polyglot));
}

function visibleText(markup: string) {
  return markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

function links(markup: string) {
  return [...markup.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
}

afterEach(() => {
  activeLanguage.language = "en";
  vi.unstubAllGlobals();
});

describe("Polyglot native page localization", () => {
  it("renders localized headings and static actions across every visitor section", () => {
    const english = visibleText(render("en"));
    const spanishMarkup = render("es");
    const spanish = visibleText(spanishMarkup);
    const labels = [
      ["Official Partnership:", "Alianza oficial:"],
      ["Four languages.", "Cuatro idiomas."],
      ["The Science Behind", "La ciencia detrás de"],
      ["Four languages · delivered by LIOTA", "Cuatro idiomas · impartidos por LIOTA"],
      ["Learner Tracks", "Rutas de aprendizaje"],
      ["The Academic Side:", "El lado académico:"],
      ["Platform Features", "Funciones de la plataforma"],
      ["Global Community", "Comunidad global"],
      ["Pricing · via LIOTA", "Precios · mediante LIOTA"],
      ["Your Multilingual Future", "Tu futuro multilingüe"],
      ["Apply to UOIA", "Solicita admisión a UOIA"],
      ["Questions? Email", "¿Preguntas? Escribe a"],
      ["Language Institute", "Instituto de idiomas"],
    ];
    for (const [en, es] of labels) {
      expect(english).toContain(en);
      expect(spanish).toContain(es);
      expect(english).not.toContain(es);
      // The official Language Institute of the Americas brand stays in English.
      if (en !== "Language Institute") expect(spanish).not.toContain(en);
    }
    expect(spanishMarkup).not.toMatch(/>Language Institute<\/div>/);
    expect(english).toContain("LIOTA-led Spanish classes combine communicative practice");
    expect(english).not.toContain("Las clases de español dirigidas por LIOTA");
    expect(spanish).toContain("Las clases de español dirigidas por LIOTA");
  });

  it("preserves language counts, levels, ages, prices, and tutor availability in both languages", () => {
    const english = visibleText(render("en"));
    const spanish = visibleText(render("es"));
    for (const fact of ["500+", "95%", "15+", "24/7", "A1 → C2", "A1 → B2", "A1 → C1", "5–14", "15+", "10+", "300+", "$29 USD", "$59 USD", "$14.99", "$4.99"]) {
      expect(english).toContain(fact);
      expect(spanish).toContain(fact);
    }
    expect(english).toContain("All 6 languages unlocked");
    expect(spanish).toContain("Los 6 idiomas desbloqueados");
    expect(spanish).not.toContain("Cuatro idiomas desbloqueados");
    expect(english).toContain("4 live tutor sessions / month");
    expect(spanish).toContain("4 tutorías en vivo / mes");
    expect(english).toContain("Offline mode lets you study without an internet connection.");
    expect(spanish).toContain("El modo sin conexión te permite estudiar sin acceso a internet.");
    expect(english).toContain("Free");
    expect(spanish).toContain("GRATIS");
    expect(spanish).toContain("los 6 idiomas");
  });

  it("preserves brand names, links, email, location, and LIOTA attribution", () => {
    const enMarkup = render("en");
    const esMarkup = render("es");
    expect(links(esMarkup)).toEqual(links(enMarkup));
    for (const value of ["Universal One International Academy", "Language Institute of the Americas", "LIOTA", "Polyglot Pro", "S.T.E.A.M.", "info@liota.institute", "Conkal, Mérida, Yucatán", "universaloneacademy.com"]) {
      expect(visibleText(enMarkup)).toContain(value);
      expect(visibleText(esMarkup)).toContain(value);
    }
    expect(visibleText(enMarkup)).toContain("the figures are LIOTA partner data, not UOIA results");
    expect(visibleText(esMarkup)).toContain("estas cifras son datos de LIOTA, no resultados de UOIA");
    expect(links(esMarkup)).toContain("https://languageinstituteoftheamericas.com");
    expect(links(esMarkup)).toContain("https://liota.institute");
    expect(links(esMarkup)).toContain("/apply");
    expect(links(esMarkup)).toContain("/contact");
    expect(links(esMarkup)).toContain("mailto:info@liota.institute");
  });

  it("responds to shared language changes without translation services or local language state", () => {
    const firstEnglish = visibleText(render("en"));
    expect(visibleText(render("es"))).toContain("Alianza oficial:");
    expect(visibleText(render("en"))).toEqual(firstEnglish);
    expect(source).toContain('const { language } = useLanguage()');
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).not.toMatch(/google\.translate|translate\.google|googtrans|localStorage|sessionStorage|location\.reload|window\.location|document\.|fetch\(|useState/);
    expect(source).not.toMatch(/Gap Year|Dallas|Lorena|Vanessa|Paola Morales|★★★★★/);
  });
});
