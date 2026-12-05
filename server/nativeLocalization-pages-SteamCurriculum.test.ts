import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const context = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => context }));
// Navigation and footer are separately owned and have application dependencies.
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
import SteamCurriculum from "../client/src/pages/SteamCurriculum";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/SteamCurriculum.tsx"), "utf8");
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

function render(language: "en" | "es") {
  context.language = language;
  const html = renderToStaticMarkup(React.createElement(SteamCurriculum));
  const text = html.replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ");
  return { html, text };
}

const labels = [
  ["Science · Technology · Engineering · Arts · Mathematics", "Ciencia · Tecnología · Ingeniería · Artes · Matemáticas"],
  ["The S.T.E.A.M. Curriculum", "El plan de estudios S.T.E.A.M."],
  ["Enroll Now", "Inscríbete ahora"],
  ["Explore the Curriculum", "Explora el plan de estudios"],
  ["Download Brochure", "Descargar folleto"],
  ["of future jobs require STEAM skills", "de los empleos del futuro requieren habilidades STEAM"],
  ["higher salaries for STEAM graduates", "salarios más altos para egresados con formación STEAM"],
  ["integrated disciplines", "disciplinas integradas"],
  ["project-based learning", "aprendizaje basado en proyectos"],
  ["What is S.T.E.A.M.?", "¿Qué es S.T.E.A.M.?"],
  ["Integration is the Key", "La integración es la clave"],
  ["integrated approach", "enfoque integrado"],
  ["Students learn how things work in reality", "Los estudiantes aprenden cómo funcionan las cosas en la realidad"],
  ["Reflects how professionals work in the real world", "Refleja cómo trabajan los profesionales en el mundo real"],
  ["Develops critical thinking and creativity simultaneously", "Desarrolla el pensamiento crítico y la creatividad al mismo tiempo"],
  ["Prepares for jobs that don't yet exist", "Prepara para empleos que aún no existen"],
  ["Technical focus. Produces competent professionals in specific disciplines.", "Enfoque técnico. Forma profesionales competentes en disciplinas específicas."],
  ["Holistic focus. Integrates Arts to add creativity, design thinking, and human perspective.", "Enfoque integral. Incorpora las artes para aportar creatividad, pensamiento de diseño y una perspectiva humana."],
  ["The Five Pillars", "Los cinco pilares"],
  ["The Five Components of S.T.E.A.M.", "Los cinco componentes de S.T.E.A.M."],
  ["The Innovative Thinker", "El pensamiento innovador"],
  ["Project-Based Learning", "Aprendizaje basado en proyectos"],
  ["How S.T.E.A.M. Works in Practice", "Cómo funciona S.T.E.A.M. en la práctica"],
  ["Example: Sustainable Water System", "Ejemplo: sistema sostenible de agua"],
  ["Water quality analysis, ecosystem study, and natural filtration methods.", "Análisis de la calidad del agua, estudio del ecosistema y métodos de filtración natural."],
  ["Using sensors to measure water purity and programming automated alerts.", "Uso de sensores para medir la pureza del agua y programación de alertas automáticas."],
  ["Structural design and physical construction of pipes, pumps, and distribution mechanisms.", "Diseño estructural y construcción de tuberías, bombas y mecanismos de distribución."],
  ["Ergonomic system design and creating visual campaigns to raise community awareness.", "Diseño ergonómico del sistema y creación de campañas visuales para sensibilizar a la comunidad."],
  ["Calculating flow rates, storage volume, spatial geometry, and project budget.", "Cálculo de caudales, volumen de almacenamiento, geometría espacial y presupuesto del proyecto."],
  ["Project Results", "Resultados del proyecto"],
  ["Students understand the relevance of what they learn.", "Los estudiantes comprenden la relevancia de lo que aprenden."],
  ["They develop soft skills like communication and leadership.", "Desarrollan habilidades interpersonales como la comunicación y el liderazgo."],
  ["They collaborate exactly as they would in a modern work environment.", "Colaboran tal como lo harían en un entorno laboral moderno."],
  ["Skills for Life", "Habilidades para la vida"],
  ["Skills Students Develop with S.T.E.A.M.", "Habilidades que desarrollan los estudiantes con S.T.E.A.M."],
  ["Why It Matters", "Por qué es importante"],
  ["Why S.T.E.A.M. is Essential for Modern Academies", "Por qué S.T.E.A.M. es esencial para las academias modernas"],
  ["Global Trend", "Tendencia global"],
  ["Economic Impact", "Impacto económico"],
  ["Solvers", "Personas resolutivas"],
  ["Labor Demand", "Demanda laboral"],
  ["Innovation", "Innovación"],
  ["Mexico's Position", "La posición de México"],
  ["Real-World Careers", "Carreras en el mundo real"],
  ["S.T.E.A.M. Careers in the Real World", "Carreras S.T.E.A.M. en el mundo real"],
  ["For Your Child", "Para tu hijo"],
  ["Direct Benefits for Your Child", "Beneficios directos para tu hijo"],
  ["Myths vs. Reality", "Mitos y realidad"],
  ["Common Myths About S.T.E.A.M.", "Mitos comunes sobre S.T.E.A.M."],
  ["MYTH:", "MITO:"],
  ["Mexico's Educational Reform", "La reforma educativa de México"],
  ["S.T.E.A.M. & the Future of Mexico", "S.T.E.A.M. y el futuro de México"],
  ["SEP Modernization", "Modernización de la SEP"],
  ["Educational Equity", "Equidad educativa"],
  ["Strategic Alliances", "Alianzas estratégicas"],
  ["Mexico's Historic Opportunity", "La oportunidad histórica de México"],
  ["S.T.E.A.M. Is the Present, Not the Future", "S.T.E.A.M. es el presente, no el futuro"],
  ["Apply Now", "Solicita admisión ahora"],
  ["Contact Admissions", "Contacta a admisiones"],
] as const;

const ast = ts.createSourceFile("SteamCurriculum.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

// Read file-local bilingual data so every card description/myth is exercised,
// including new cards, without duplicating the whole page's prose in this test.
function bilingualCards() {
  const pairs: [string, string][] = [];
  const visit = (node: ts.Node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const properties = new Map<string, string>();
      for (const prop of node.properties) {
        if (ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name) && ts.isStringLiteral(prop.initializer)) {
          properties.set(prop.name.text, prop.initializer.text);
        }
      }
      for (const key of ["desc", "myth", "reality"]) {
        if (properties.has(key) && properties.has(`${key}Es`)) {
          pairs.push([properties.get(key)!, properties.get(`${key}Es`)!]);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  return pairs;
}

const bilingualTitles = [
  ["Science", "Ciencia"], ["Technology", "Tecnología"], ["Engineering", "Ingeniería"], ["Arts", "Artes"], ["Mathematics", "Matemáticas"],
  ["Critical Thinking", "Pensamiento Crítico"], ["Creativity", "Creatividad"], ["Collaboration", "Colaboración"], ["Adaptability", "Adaptabilidad"], ["Resilience", "Resiliencia"], ["Digital Literacy", "Alfabetización Digital"],
  ["Renewable Energy Engineer", "Ingeniero en Energía Renovable"], ["Data Scientist", "Científico de Datos"], ["UX/UI Designer", "Diseñador UX/UI"], ["Biomedical Engineer", "Ingeniero Biomédico"], ["Environmental Scientist", "Científico Ambiental"], ["Digital Artist & Animator", "Artista Digital y Animador"],
  ["Greater Engagement", "Mayor Compromiso"], ["Confidence & Self-Esteem", "Confianza y Autoestima"], ["Future-Ready", "Preparación para el Futuro"], ["Soft Skills", "Habilidades Blandas"], ["Unlimited Creativity", "Creatividad Sin Límites"], ["Economic Opportunity", "Oportunidad Económica"],
] as const;

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/'/g, "&#x27;");

describe("SteamCurriculum native localization", () => {
  it.each(["en", "es"] as const)("renders all sections, project details, cards, and CTAs natively in %s", language => {
    const { html, text } = render(language);
    const index = language === "es" ? 1 : 0;
    for (const pair of [...labels, ...bilingualCards()]) {
      expect(text).toContain(pair[index]);
      expect(text).not.toContain(pair[index === 0 ? 1 : 0]);
    }
    expect(bilingualCards()).toHaveLength(31);
    expect(html).toContain(`<div lang="${language}"`);
    // Preserve the intentional dual-language labels, promoting the chosen language
    // to each card heading and marking the other language for assistive technology.
    for (const pair of bilingualTitles) {
      expect(html).toMatch(new RegExp(`<h3[^>]*>${escapeHtml(pair[index])}</h3>`));
      expect(html).toMatch(new RegExp(`<p lang="${language === "es" ? "en" : "es"}"[^>]*>${escapeHtml(pair[index === 0 ? 1 : 0])}</p>`));
    }
  });

  it.each(["en", "es"] as const)("preserves statistics, brand names, navigation, and the original brochure in %s", language => {
    const { html, text } = render(language);
    expect(text.match(/80%/g)).toHaveLength(2);
    expect(text.match(/\+20–30%/g)).toHaveLength(2);
    expect(text).toContain("100%");
    expect(text).toContain("5");
    expect(text).toContain("Universal One");
    expect(text).toContain("S.T.E.A.M. vs. S.T.E.M.");
    expect(text).toContain("S.T.E.A.M. ✓");
    expect(html.match(/href="\/apply"/g)).toHaveLength(2);
    expect(html).toContain('href="#components"');
    expect(html).toContain('id="components"');
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="/manus-storage/S.T.E.A.M._The_Future_of_Education_in_Mexico_381810d8.pdf" download="UOIA-STEAM-Curriculum-Brochure.pdf" target="_blank" rel="noopener noreferrer"');
    expect(text).not.toMatch(/Gap Year|gap year|año sabático|Dallas/i);
  });

  it("uses shared context without reloads, local language state, network translation, or DOM rewriting", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).not.toMatch(/useState|localStorage|sessionStorage|location\.reload|fetch\(|google\.translate|translate\.google|document\.|innerHTML/);
    const untranslated: string[] = [];
    const allowedBrandLabels = new Set(["S.T.E.A.M.", "S.T.E.M.", "S.T.E.A.M. vs. S.T.E.M.", "S.T.E.A.M. ✓"]);
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node) && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(node.text) && !allowedBrandLabels.has(node.text.trim())) {
        untranslated.push(node.text.trim());
      }
      if (ts.isJsxAttribute(node) && ["alt", "title", "aria-label", "placeholder"].includes(node.name.getText(ast)) && node.initializer && ts.isStringLiteral(node.initializer)) {
        untranslated.push(node.getText(ast));
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    expect(untranslated).toEqual([]);
    expect(ts.transpileModule(source, {
      fileName: "SteamCurriculum.tsx",
      reportDiagnostics: true,
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX },
    }).diagnostics).toEqual([]);
  });
});
