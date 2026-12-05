import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const context = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => context }));
// Shared navigation/footer have separate localization ownership and app dependencies.
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
import Athletics from "../client/src/pages/Athletics";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Athletics.tsx"), "utf8");
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

function render(language: "en" | "es") {
  context.language = language;
  const html = renderToStaticMarkup(React.createElement(Athletics));
  const text = html.replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ");
  return { html, text };
}

// Every section, program-list item, CTA, gallery caption, and marketing slogan.
const labels = [
  ["Comprehensive Development for Athletes", "Desarrollo integral para deportistas"],
  ["TRAIN.", "ENTRENA."],
  ["COMPETE.", "COMPITE."],
  ["TRANSFORM.", "TRANSFÓRMATE."],
  ["Take your athletic development to the next level.", "Lleva tu desarrollo deportivo al siguiente nivel."],
  ["A structured athletic development program for dedicated student-athletes ready to elevate their game on a global stage.", "Un programa estructurado de desarrollo deportivo para estudiantes deportistas comprometidos, listos para mejorar su desempeño en el ámbito internacional."],
  ["Start Your Journey", "Comienza tu camino"],
  ["How the Program Works", "Cómo funciona el programa"],
  ["DO THIS", "QUÉ HARÁS"],
  ["Commit to professional daily training", "Comprométete con el entrenamiento profesional diario"],
  ["Compete in international club matches", "Compite en partidos internacionales entre clubes"],
  ["Engage in cultural immersion", "Participa en experiencias de inmersión cultural"],
  ["IN THIS TIME", "EN ESTE TIEMPO"],
  ["6 MONTHS - Mexico & USA", "6 MESES - México y Estados Unidos"],
  ["3 MONTHS - Denver", "3 MESES - Denver"],
  ["Structured progression", "Progreso estructurado"],
  ["WITH THIS SUPPORT", "CON ESTE APOYO"],
  ["Premium housing included", "Alojamiento de primera incluido"],
  ["Academic & college placement support", "Apoyo académico y orientación para el ingreso a la universidad"],
  ["24/7 on-site mentorship", "Acompañamiento presencial 24/7"],
  ["Global Training Hubs", "Centros de entrenamiento internacional"],
  ["Choose your base. Own your future.", "Elige tu sede. Toma las riendas de tu futuro."],
  ["DENVER, USA", "DENVER, ESTADOS UNIDOS"],
  ["High-altitude performance training.", "Entrenamiento de alto rendimiento en altitud."],
  ["VIENNA, AUSTRIA", "VIENA, AUSTRIA"],
  ["European tactical immersion.", "Inmersión en la táctica europea."],
  ["MÉRIDA, MEXICO", "MÉRIDA, MÉXICO"],
  ["Technical mastery & Latin flair.", "Dominio técnico y estilo latinoamericano."],
  ["If You Put In The Work, We Guarantee The Transformation:", "Si te esfuerzas, garantizamos tu transformación:"],
  ["Global Match Experience", "Experiencia en partidos internacionales"],
  ["College Recruitment Support", "Apoyo para el reclutamiento deportivo universitario"],
  ['"No fluff. No tourism. Just elite development."', '"Sin promesas vacías. Sin turismo. Solo desarrollo de élite."'],
  ['"THIS ISN\'T A VACATION. IT\'S A CAREER LAUNCHPAD."', '"NO SON VACACIONES. ES EL IMPULSO PARA TU CARRERA."'],
  ["Who Is This For?", "¿Para quién es este programa?"],
  ["High school graduates seeking college placement", "Egresados de preparatoria que buscan ingresar a la universidad"],
  ["Athletes wanting European/Latin American exposure", "Deportistas que buscan experiencia en Europa o Latinoamérica"],
  ["Students needing time to mature before university", "Estudiantes que necesitan tiempo para madurar antes de la universidad"],
  ["Players recovering from injury needing a bridge year", "Jugadores en recuperación de una lesión que necesitan un año de transición"],
  ["Limited spots available for the upcoming season.", "Cupo limitado para la próxima temporada."],
  ["Earn Your Spot. Own Your Future.", "Gana tu lugar. Toma las riendas de tu futuro."],
  ["Campus Life in Action", "Vida en el campus en acción"],
  ["Real students. Real achievements. Real moments from our Conkal campus.", "Estudiantes reales. Logros reales. Momentos reales de nuestro campus en Conkal."],
  ["Award-Winning Athletes", "Deportistas premiados"],
  ["Our students compete — and win — at every level.", "Nuestros estudiantes compiten — y ganan — en todos los niveles."],
  ["Martial Arts & Discipline", "Artes marciales y disciplina"],
  ["Taekwondo builds focus, respect, and physical excellence.", "El taekwondo desarrolla concentración, respeto y excelencia física."],
] as const;

describe("Athletics native localization", () => {
  it.each(["en", "es"] as const)("renders all static page copy in %s from shared context", language => {
    const { html, text } = render(language);
    const index = language === "es" ? 1 : 0;
    for (const pair of labels) {
      expect(text).toContain(pair[index]);
      expect(text).not.toContain(pair[index === 0 ? 1 : 0]);
    }
    expect(html).toContain(`lang="${language}"`);
    expect(html).toContain(language === "es"
      ? 'alt="Estudiante de UOIA mostrando con orgullo sus medallas de competencia"'
      : 'alt="UOIA student proudly displaying her competition medals"');
    expect(html).toContain(language === "es"
      ? 'alt="Estudiantes de UOIA en una sesión grupal de entrenamiento de taekwondo"'
      : 'alt="UOIA students in taekwondo group training session"');
    // The existing bilingual feature components receive the same selected language.
    expect(text).toContain(language === "es" ? "Aprende el juego." : "Learn the game.");
    expect(text).toContain(language === "es" ? "Una tabla. Nuevas posibilidades." : "One board. New possibilities.");
  });

  it.each(["en", "es"] as const)("preserves existing destinations, durations, links and media in %s", language => {
    const { html, text } = render(language);
    expect(html.match(/href="https:\/\/universaloneacademy.com\/registration-2026" target="_blank" rel="noopener noreferrer"/g)).toHaveLength(2);
    for (const src of ["/manus-storage/uoia_medal_girl_0bc5e00c.jpg", "/manus-storage/uoia_taekwondo_0fd1bdec.jpg"]) {
      expect(html).toContain(`src="${src}"`);
    }
    expect(html).toContain('href="https://uni1stars-e47huwxu.manus.space/"');
    expect(html).toContain('href="/skateboard-academy"');
    expect(html).toContain('href="/contact?program=skateboard-academy"');
    expect(text).toContain(language === "es" ? "6 MESES" : "6 MONTHS");
    expect(text).toContain(language === "es" ? "3 MESES" : "3 MONTHS");
    expect(text).toContain("24/7");
    expect(text).not.toMatch(/Gap Year|gap year|año sabático|Dallas/i);
  });

  it("keeps static prose native without local language state, network translation or DOM rewriting", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).not.toMatch(/useState|localStorage|sessionStorage|location\.reload|fetch\(|google\.translate|translate\.google|document\.|innerHTML/);
    const ast = ts.createSourceFile("Athletics.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const untranslated: string[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node) && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(node.text)) untranslated.push(node.text.trim());
      if (ts.isJsxAttribute(node) && ["alt", "title", "aria-label", "placeholder"].includes(node.name.getText(ast)) && node.initializer && ts.isStringLiteral(node.initializer)) {
        untranslated.push(node.getText(ast));
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    expect(untranslated).toEqual([]);
    expect(ts.transpileModule(source, {
      fileName: "Athletics.tsx",
      reportDiagnostics: true,
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX },
    }).diagnostics).toEqual([]);
  });
});
