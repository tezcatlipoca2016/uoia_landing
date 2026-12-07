import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import EdTechTimeFeature from "../client/src/components/EdTechTimeFeature";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import { edTechTools } from "../client/src/lib/edTechTools";
import { EDTECH_LICENSE_CATALOG } from "../shared/edTechLicenseCatalog";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const render = (isSpanish: boolean) => renderToStaticMarkup(
  React.createElement(EdTechTimeFeature, { isSpanish }),
);

const feature = (html: string) => html.match(/<section[^>]+data-edtech-time-feature[\s\S]*?<\/section>/)?.[0] ?? "";

const expectedCopy = {
  en: {
    lang: "en",
    title: "UniversalOne EdTech Time — 2027",
    description: "Students organize their 90-minute daily EdTech block across Science, Math, Reading, Typing, Coding, and Languages. They record minutes and learning notes each day, submit a weekly activity card, and view their progress with a bilingual English–Spanish weekly time-allocation chart.",
    action: "Open Student Tracker",
    newTab: "Opens in a new tab",
    account: "Sign in with your student tracker account. This separate portal manages its own accounts and activity records.",
    block: "Your daily EdTech block",
    minutes: "90 minutes",
    subjectsLabel: "Six learning subjects",
    subjects: ["Science", "Math", "Reading", "Typing", "Coding", "Languages"],
    steps: [
      ["Record your day", "Log minutes and learning notes for each subject."],
      ["Submit your week", "Send a weekly activity card and revisit submission history."],
      ["See your allocation", "Review a weekly time-allocation chart in English or Spanish."],
    ],
  },
  es: {
    lang: "es",
    title: "UniversalOne EdTech Time — 2027",
    description: "Los estudiantes organizan su bloque diario de tecnología educativa de 90 minutos entre Ciencias, Matemáticas, Lectura, Mecanografía, Programación e Idiomas. Registran minutos y notas cada día, envían una tarjeta semanal y visualizan su progreso con un gráfico semanal bilingüe en inglés y español.",
    action: "Abrir el registro del estudiante",
    newTab: "Se abre en una pestaña nueva",
    account: "Inicia sesión con tu cuenta del registro del estudiante. Este portal independiente gestiona sus propias cuentas y registros de actividad.",
    block: "Tu bloque diario de tecnología educativa",
    minutes: "90 minutos",
    subjectsLabel: "Seis materias de aprendizaje",
    subjects: ["Ciencias", "Matemáticas", "Lectura", "Mecanografía", "Programación", "Idiomas"],
    steps: [
      ["Registra tu día", "Anota minutos y notas de aprendizaje por materia."],
      ["Envía tu semana", "Entrega una tarjeta semanal y consulta el historial de envíos."],
      ["Visualiza la distribución", "Consulta un gráfico semanal del tiempo en inglés o español."],
    ],
  },
} as const;

describe("UniversalOne EdTech Time — 2027", () => {
  it.each([false, true])("renders the exact bilingual daily-block copy and six subjects (Spanish=%s)", isSpanish => {
    const language = isSpanish ? expectedCopy.es : expectedCopy.en;
    const html = render(isSpanish);
    const section = feature(html);

    expect(section).toContain('id="edtech-time-2027"');
    expect(section).toContain(`aria-labelledby="edtech-time-title"`);
    expect(section).toContain(`lang="${language.lang}" translate="no"`);
    expect(section).toContain(`<h2 id="edtech-time-title"`);
    expect(section).toContain(language.title);
    expect(section).toContain(isSpanish ? "Cada minuto de aprendizaje cuenta." : "Make every learning minute count.");
    expect(section).toContain(language.description);
    expect(section).toContain(language.block);
    expect(section).toContain(language.minutes);
    expect(section).toContain(`aria-label="${language.subjectsLabel}"`);
    const subjectList = section.match(new RegExp(`<ul[^>]+aria-label="${language.subjectsLabel}"[\\s\\S]*?</ul>`))?.[0] ?? "";
    expect(subjectList.match(/<li[^>]*>/g)).toHaveLength(6);
    for (const subject of language.subjects) expect(subjectList).toContain(`>${subject}</li>`);
    for (const [title, description] of language.steps) {
      expect(section).toContain(title);
      expect(section).toContain(description);
    }
  });

  it.each([false, true])("uses the exact safe tracker CTA, accessible new-tab cue, and separate-account guidance (Spanish=%s)", isSpanish => {
    const language = isSpanish ? expectedCopy.es : expectedCopy.en;
    const section = feature(render(isSpanish));
    const trackerAnchor = section.match(/<a href="https:\/\/uni1track-lvxubkon\.manus\.space"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";

    expect(trackerAnchor).toContain(`href="https://uni1track-lvxubkon.manus.space"`);
    expect(trackerAnchor).toContain('target="_blank"');
    expect(trackerAnchor).toContain('rel="noopener noreferrer"');
    expect(trackerAnchor).toContain(language.action);
    expect(trackerAnchor).toContain(language.newTab);
    expect(section).toContain(language.account);
    expect(section).not.toMatch(/<iframe|<form|type="password"|teacher analytics|analítica docente|PDF export|exportación PDF|file uploads|subida de archivos|Google import|importación de Google|paid license|licencia de pago|unavailable|no está disponible/i);
  });

  it("preserves the seven directory IDs and three-tool paid catalog scope", () => {
    expect(learningSoftwareDirectory.map(tool => tool.id)).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    expect(edTechTools.map(tool => tool.id)).toEqual(["typebridge", "starnetquest", "amoxcalli"]);
    expect(Object.keys(EDTECH_LICENSE_CATALOG)).toEqual(["typebridge", "starnetquest", "amoxcalli", "bundle"]);
  });

  it("is placed above the existing LicensePlans call without changing Academy scope", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/LearningSoftware.tsx"), "utf8");
    const featureImport = source.indexOf('from "@/components/EdTechTimeFeature"');
    const featureRender = source.indexOf("<EdTechTimeFeature isSpanish={isSpanish} />");
    const licensePlans = source.indexOf("<LicensePlans isSpanish={isSpanish} />");

    expect(featureImport).toBeGreaterThanOrEqual(0);
    expect(featureRender).toBeGreaterThan(featureImport);
    expect(featureRender).toBeLessThan(licensePlans);
    expect(source).not.toContain("StarsTimebackFeature");
  });
});
