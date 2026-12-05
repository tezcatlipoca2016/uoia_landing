import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

const sharedLanguage = vi.hoisted(() => ({ language: "en" as "en" | "es" }));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => sharedLanguage,
}));
// Shared navigation/footer are outside this page's localization contract.
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

import CoachTraining from "../client/src/pages/CoachTraining";

const source = readFileSync(
  new URL("../client/src/pages/CoachTraining.tsx", import.meta.url),
  "utf8",
);
const syntax = ts.createSourceFile(
  "CoachTraining.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);

function page(language: "en" | "es") {
  // This project's Vitest config uses the classic JSX transform.
  vi.stubGlobal("React", { createElement });
  sharedLanguage.language = language;
  return renderToStaticMarkup(createElement(CoachTraining));
}

function readable(markup: string) {
  return markup
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, " $1 ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function walk(node: ts.Node, visit: (node: ts.Node) => void) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

afterEach(() => {
  sharedLanguage.language = "en";
  vi.unstubAllGlobals();
});

describe("CoachTraining native EN/ES localization", () => {
  it("renders every inline native copy branch in its selected language", () => {
    const english = page("en");
    const spanish = page("es");
    const pairs: [string, string][] = [];
    walk(syntax, (node) => {
      if (
        ts.isConditionalExpression(node) &&
        node.condition.getText(syntax) === "isSpanish" &&
        ts.isStringLiteral(node.whenTrue) &&
        ts.isStringLiteral(node.whenFalse)
      ) {
        pairs.push([node.whenTrue.text.trim(), node.whenFalse.text.trim()]);
      }
    });
    expect(pairs.length).toBeGreaterThan(35);
    for (const [es, en] of pairs) {
      // Include image alt attributes as well as visible text.
      expect(readable(english)).toContain(en);
      expect(readable(spanish)).toContain(es);
      expect(readable(spanish)).not.toContain(en);
      expect(readable(english)).not.toContain(es);
    }
  });

  it("localizes all curriculum, residency, eligibility, and conduct entries", () => {
    const english = readable(page("en"));
    const spanish = readable(page("es"));
    const pairs: [string, string][] = [];
    walk(syntax, (node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const fields = new Map<string, string>();
        for (const property of node.properties) {
          if (ts.isPropertyAssignment(property) && ts.isStringLiteral(property.initializer)) {
            fields.set(property.name.getText(syntax), property.initializer.text);
          }
        }
        for (const field of ["title", "detail", "text"]) {
          const en = fields.get(field);
          const es = fields.get(`${field}Es`);
          if (en && es) pairs.push([es, en]);
        }
        if (fields.has("en") && fields.has("es")) {
          pairs.push([fields.get("es")!, fields.get("en")!]);
        }
      }
      if (ts.isArrayLiteralExpression(node) && node.elements.every(ts.isStringLiteral)) {
        const strings = node.elements.map((element) => (element as ts.StringLiteral).text);
        if (strings.length === 3) pairs.push([strings[2], strings[1]]);
        if (strings.length === 5) {
          pairs.push([strings[3], strings[1]], [strings[4], strings[2]]);
        }
      }
    });
    expect(pairs.length).toBe(41);
    for (const [es, en] of pairs) {
      expect(english).toContain(en);
      expect(spanish).toContain(es);
      expect(spanish).not.toContain(en);
    }
  });

  it("preserves the six-month pathway, conditional residency, and participant obligations in both languages", () => {
    const english = readable(page("en"));
    const spanish = readable(page("es"));
    for (const text of [english, spanish]) {
      for (const invariant of ["UOIA × LIOTA Global Intensive", "Universal One Academy", "LIOTA Institute", "Denver, Colorado", "ESL + STEAM", "8:00 AM–3:30 PM", "Au Pair", "ESTA", "01", "02", "03", "04", "05"]) {
        expect(text).toContain(invariant);
      }
      expect(text).not.toMatch(/Gap Year|Dallas/);
    }
    expect(english).toContain("six-month international pathway");
    expect(spanish).toContain("programa internacional de seis meses");
    expect(english).toContain("U.S. residency dates are not guaranteed at enrollment.");
    expect(spanish).toContain("Las fechas de residencia en EE. UU. no están garantizadas al inscribirse.");
    expect(english).toContain("Participants book and pay for their own round-trip flight to the Denver campus.");
    expect(spanish).toContain("Cada participante reserva y paga su propio vuelo de ida y vuelta al campus de Denver.");
    expect(english).toContain("all five monthly program payments");
    expect(spanish).toContain("los cinco pagos mensuales del programa");
    expect(spanish).toContain("Hospedaje y alimentos incluidos");
    expect(spanish).toContain("La aprobación de una visa o ESTA no garantiza el ingreso");
    expect(spanish).toContain("Agenda una visita con admisiones");
  });

  it("keeps all original destinations and media sources unchanged across languages", () => {
    const expectedLinks = [
      "https://languageinstituteoftheamericas.com",
      "/apply",
      "#how-it-works",
      "https://liota.institute",
      "https://languageinstituteoftheamericas.com/books",
      "/apply",
      "/schedule-visit",
      "https://travel.state.gov/content/travel/en/us-visas.html",
    ];
    for (const language of ["en", "es"] as const) {
      const markup = page(language);
      expect([...markup.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1])).toEqual(expectedLinks);
      expect([...markup.matchAll(/<img[^>]*src="([^"]+)"/g)].map((match) => match[1])).toEqual([
        "/manus-storage/liota_steam_coach_3ce29295.png",
      ]);
    }
  });

  it("has no untranslated static JSX copy beyond brands and decorative marks", () => {
    const bareText: string[] = [];
    walk(syntax, (node) => {
      if (ts.isJsxText(node)) {
        const text = node.text.replace(/\s+/g, " ").trim();
        if (text) bareText.push(text);
      }
    });
    expect(bareText).toEqual([
      "UOIA × LIOTA Global Intensive",
      "U",
      "Universal One Academy",
      "×",
      "L",
      "LIOTA Institute",
      "Denver, Colorado",
    ]);
  });

  it("uses shared context without a reload, external translator, or language-dependent remount keys", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage();");
    expect(source).toContain('const isSpanish = language === "es";');
    expect(source).not.toMatch(/useState|useEffect|localStorage|sessionStorage|location\.reload|window\.|document\.|fetch\(|googtrans|translate\.google|GoogleTranslate/);
    walk(syntax, (node) => {
      if (ts.isJsxAttribute(node) && node.name.getText(syntax) === "key") {
        expect(node.getText(syntax)).not.toMatch(/language|isSpanish|titleEs|labelEs/);
      }
    });
  });
});
