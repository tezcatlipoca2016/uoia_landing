import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { LearningToolsDirectory } from "../client/src/pages/LearningSoftware";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import { edTechTools } from "../client/src/lib/edTechTools";
import { EDTECH_LICENSE_CATALOG } from "../shared/edTechLicenseCatalog";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const render = (isSpanish: boolean) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/learning-software" }, React.createElement(LearningToolsDirectory, { isSpanish }))
);
const article = (html: string, id: string) => html.match(new RegExp(`<article[^>]+data-learning-tool="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";

describe("uniform seven-resource learning directory", () => {
  it("includes all seven exact destinations without adding prices or school-code entitlements", () => {
    expect(learningSoftwareDirectory.map(tool => tool.id)).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    expect(learningSoftwareDirectory.map(tool => tool.url)).toEqual([
      "https://typebridge.click/", "https://starnetquest.club/", "https://amoxcalli.club/",
      "https://numera-aznmvqt4.manus.space/quests", "https://uniforex-gwqvmkys.manus.space/", "https://uni1stars-e47huwxu.manus.space/",
      "https://steamarcade-iemb9qev.manus.space/",
    ]);
    expect(edTechTools.map(tool => tool.id)).toEqual(["typebridge", "starnetquest", "amoxcalli"]);
    expect(Object.keys(EDTECH_LICENSE_CATALOG)).toEqual(["typebridge", "starnetquest", "amoxcalli", "bundle"]);
  });

  it.each([false, true])("renders Numera as a normal bilingual card, not a top feature (Spanish=%s)", isSpanish => {
    const html = render(isSpanish);
    const card = article(html, "numera-quests");
    expect(card).toContain('id="numera-quests"');
    expect(card).toContain('aria-labelledby="numera-quests-title"');
    expect(html).toContain(`lang="${isSpanish ? "es" : "en"}" translate="no"`);
    expect(card).toContain("Numera");
    expect(card).toContain("Cities of Wisdom");
    expect(card).toContain('src="/manus-storage/public/numera-official-mark_cc19403a.svg"');
    expect(card).toContain('width="64" height="64"');
    expect(card).toContain('href="https://numera-aznmvqt4.manus.space/quests"');
    expect(card).toContain(isSpanish ? "Abrir misiones de matemáticas" : "Open Math Quests");
    expect(card).toContain(isSpanish ? "tu docente" : "your teacher");
    expect(card).not.toMatch(/<iframe|5150|#ticket=|checkout|Stripe|license-numera|data-license-plan|paid=true|student-software/);
    expect(html.indexOf('data-learning-tool="numera-quests"')).toBeGreaterThan(html.indexOf('data-learning-tool="amoxcalli"'));
  });

  it.each([false, true])("uses shared aligned sections and safe links for every card (Spanish=%s)", isSpanish => {
    const html = render(isSpanish);
    expect([...html.matchAll(/data-learning-tool="([^"]+)"/g)].map(match => match[1])).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    expect(html).toContain("grid-cols-1");
    expect(html).toContain("md:grid-cols-2");
    expect(html).toContain("xl:grid-cols-3");
    const classes = learningSoftwareDirectory.map(tool => article(html, tool.id).match(/<article[^>]+class="([^"]+)"/)?.[1]);
    expect(new Set(classes).size).toBe(1);
    for (const resource of learningSoftwareDirectory) {
      const card = article(html, resource.id);
      expect(card).toContain(resource.title[isSpanish ? "es" : "en"]);
      expect(card).toContain("row-span-5");
      expect(card).toContain("grid-rows-subgrid");
      for (const section of ["header", "description", "details", "notice", "actions"]) {
        expect(card).toContain(`data-tool-section="${section}"`);
      }
      expect(card).toContain(`href="${resource.url}"`);
    }
    const anchors = [...html.matchAll(/<a[^>]+href="https:[^>]+>/g)].map(match => match[0]);
    expect(anchors).toHaveLength(8);
    for (const anchor of anchors) {
      expect(anchor).toContain('target="_blank"');
      expect(anchor).toContain('rel="noopener noreferrer"');
    }
    expect(html).not.toMatch(/<iframe|type="password"|<form|data-license-plan|#ticket=/);
  });

  it.each([false, true])("preserves financial education and separate sports-access guidance (Spanish=%s)", isSpanish => {
    const html = render(isSpanish);
    const forex = article(html, "uni-forex");
    expect(forex).toContain(isSpanish ? "no para operar con dinero real" : "not real-money trading");
    expect(forex).toContain('href="https://uniforex-gwqvmkys.manus.space/risk-disclosure"');
    const stars = article(html, "uni1-stars-fc");
    expect(stars).toContain(isSpanish ? "no sustituye" : "does not replace");
    expect(stars).not.toContain('href="/student-software"');
  });

  it("replaces the separate feature with the directory while retaining the existing license offers", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/LearningSoftware.tsx"), "utf8");
    expect(source).toContain("<LearningToolsDirectory isSpanish={isSpanish} />");
    expect(source.indexOf("<LearningToolsDirectory")).toBeLessThan(source.indexOf('id="license-plans-title"'));
    expect(source).not.toContain("NumeraQuestsFeature");
    expect(source).toContain('plan("bundle", "annual", "family")');
    expect(source).toContain('plan(tool.id, term, "individual")');
    expect(source).toContain('plan(tool.id, term, "family")');
  });
});
