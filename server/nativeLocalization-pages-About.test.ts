import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const languageState = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => languageState }));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

import About from "../client/src/pages/About";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const source = readFileSync(resolve(process.cwd(), "client/src/pages/About.tsx"), "utf8");
const ast = ts.createSourceFile("About.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const bilingualPairs: Array<{ en: string; es: string; field: string }> = [];
const directCopy: Array<{ en: string; es: string }> = [];
const unconditionalText: string[] = [];

// Inspect all file-local bilingual records, including inline mission/campus cards.
function visit(node: ts.Node) {
  if (ts.isObjectLiteralExpression(node)) {
    const strings = new Map<string, string>();
    for (const property of node.properties) {
      if (ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && ts.isStringLiteral(property.initializer)) {
        strings.set(property.name.text, property.initializer.text);
      }
    }
    for (const [field, es] of strings) {
      if (field.endsWith("Es") && strings.has(field.slice(0, -2))) {
        bilingualPairs.push({ en: strings.get(field.slice(0, -2))!, es, field });
      }
    }
  }
  if (ts.isConditionalExpression(node) && node.condition.getText(ast) === "isSpanish" && ts.isStringLiteral(node.whenTrue) && ts.isStringLiteral(node.whenFalse)) {
    directCopy.push({ es: node.whenTrue.text, en: node.whenFalse.text });
  }
  if (ts.isJsxText(node) && /\p{L}/u.test(node.text)) unconditionalText.push(node.text.trim());
  if (ts.isJsxAttribute(node) && ["alt", "title", "aria-label"].includes(node.name.getText(ast)) && node.initializer && ts.isStringLiteral(node.initializer)) {
    unconditionalText.push(node.initializer.text);
  }
  ts.forEachChild(node, visit);
}
visit(ast);

function render(language: "en" | "es") {
  languageState.language = language;
  return renderToStaticMarkup(React.createElement(About));
}
function visibleText(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
}

const sections = {
  en: ["Our Story", "Educating the Whole Child", "Our Mission", "Where Nature Meets Technology", "What We Stand For", "Our Core Values", "Students Creating Together", "Our Educators", "Meet the Team", "Where We Are", "Two Global Campuses", "Ready to Join the Family?", "Join the Academy", "Apply for Admission", "Contact an Advisor", "More UOIA educator profiles will be added as our team grows."],
  es: ["Nuestra historia", "Educación para el desarrollo integral", "Nuestra misión", "Donde la naturaleza se une a la tecnología", "Lo que nos define", "Nuestros valores fundamentales", "Estudiantes creando juntos", "Nuestro equipo educativo", "Conoce al equipo", "Dónde estamos", "Dos campus globales", "¿Listo para unirte a la familia?", "Únete a la academia", "Solicitar admisión", "Contactar a un asesor", "Agregaremos más perfiles de docentes de UOIA conforme crezca nuestro equipo."],
};

const team = [
  ["Bubba Dabis", "uoia-avatar-bubba-dabis_a01af709.png"],
  ["Elizabeth Lua", "uoia-avatar-elizabeth-lua-v2_064bb969.png"],
  ["Jessica Castillo", "uoia-avatar-jessica-castillo-v2_34542f88.png"],
  ["Andrea Gamboa", "uoia-avatar-andrea-gamboa-v2_d2662d56.png"],
  ["Fernando", "uoia-avatar-fernando-v2_bcc06b6b.png"],
  ["Capoeira Instructor", "uoia-avatar-capoeira-instructor-v2_6b0830d8.png"],
  ["Mathematics & Robotics Instructor", "uoia-avatar-math-robotics-instructor_272ecc99.png"],
  ["Miss Felecia", "uoia-avatar-miss-felecia_168112f3.png"],
  ["Alex", "uoia-avatar-alex_c1a05761.png"],
  ["Dixie Aragon", "uoia-avatar-dixie-aragon_14a06cfd.png"],
  ["Bob Davis", "uoia-avatar-bob-davis_544cdda6.png"],
  ["Earl Garland", "uoia-avatar-earl-garland_b64f6bc0.png"],
  ["Yosef Bennett", "uoia-avatar-yosef-bennett_751cf62c.png"],
  ["Adan Aviles", "uoia-avatar-adan-aviles_d18b95cb.png"],
  ["Wynton Bernard", "uoia-avatar-wynton-bernard_0dafa08b.png"],
  ["Walter Bernard", "uoia-avatar-walter-bernard_2610d4cd.png"],
  ["Tonatiuh Xail Davis", "uoia-avatar-tonatiuh-xail-davis_46a498ce.png"],
];

for (const language of ["en", "es"] as const) {
  describe(`About native ${language} rendering`, () => {
    it("renders native labels across every section and no opposite-language section labels", () => {
      const text = visibleText(render(language));
      for (const label of sections[language]) expect(text).toContain(label);
      for (const label of sections[language === "es" ? "en" : "es"]) expect(text).not.toContain(label);
      const html = render(language).replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
      expect(directCopy.length).toBeGreaterThan(25);
      for (const copy of directCopy) expect(html).toContain(copy[language]);
    });

    it("renders every bilingual value, team role/bio, statistic, mission and campus record", () => {
      const text = visibleText(render(language));
      expect(bilingualPairs.filter(pair => pair.field === "roleEs")).toHaveLength(17);
      expect(bilingualPairs.filter(pair => pair.field === "descEs")).toHaveLength(29);
      expect(bilingualPairs.filter(pair => pair.field === "labelEs")).toHaveLength(6);
      for (const pair of bilingualPairs) expect(text, pair.field).toContain(pair[language]);
      if (language === "es") expect(text).not.toMatch(/atletismo|athletic|School Administration|Scholarships Awarded|Countries Represented/);
    });

    it("preserves original names, media, locations, prices, statistics and action destinations", () => {
      const html = render(language);
      const text = visibleText(html);
      expect(html.match(/<img\b/g)).toHaveLength(18);
      for (const [name, image] of team) {
        expect(html).toContain(`src="/manus-storage/${image}"`);
        if (!name.endsWith("Instructor")) expect(text).toContain(name);
      }
      expect(html).toContain('src="/manus-storage/uoia_mural_art_7cebb486.jpg"');
      expect(text).toContain("Universal One International Academy");
      expect(text).toContain("Knowledge Seekers");
      expect(text).toContain("LIOTA");
      for (const value of ["150k+", "50+", "100%", "Mérida", "Denver", "Colorado", "MX$15,000–MX$25,000"]) expect(text).toContain(value);
      expect(text).toContain(language === "es" ? "MX$15,000–MX$25,000 / mes" : "MX$15,000–MX$25,000 / month");
      expect(html.match(/href="\/apply"/g)).toHaveLength(2);
      expect(html.match(/href="\/contact"/g)).toHaveLength(1);
      expect(text).not.toMatch(/gap[ -]?year|año sabático|dallas/i);
    });

    it("localizes both mural and avatar accessibility descriptions without translating proper names", () => {
      const html = render(language);
      expect(html).toContain(language === "es" ? 'alt="Estudiantes de UOIA pintando un mural juntos: la comunidad global en acción"' : 'alt="UOIA students painting a mural together — global community in action"');
      expect(html).toContain(language === "es" ? 'alt="Avatar ilustrado de Bubba Dabis"' : 'alt="Illustrated avatar for Bubba Dabis"');
      expect(html).toContain(language === "es" ? 'alt="Avatar ilustrado de Instructor de capoeira"' : 'alt="Illustrated avatar for Capoeira Instructor"');
    });
  });
}

describe("About shared language and native source contracts", () => {
  it("takes the current shared language on each render without local language state, requests or reloads", () => {
    expect(visibleText(render("en"))).toContain("Our Story");
    expect(visibleText(render("es"))).toContain("Nuestra historia");
    expect(visibleText(render("en"))).toContain("Our Story");
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage()");
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).not.toMatch(/useState|useEffect|localStorage|sessionStorage|location\.reload|fetch\(|axios|google\.translate|document\./);
  });

  it("keeps list keys independent of language and no unconditional visitor-facing JSX text", () => {
    expect(unconditionalText).toEqual([]);
    for (const stableKey of ["key={stat.label}", "key={item.title}", "key={v.title}", "key={member.name}", "key={campus.city}"]) expect(source).toContain(stableKey);
    expect(source).not.toMatch(/key=\{(?:language|isSpanish)|key=\{[^}]*Es\}/);
  });
});
