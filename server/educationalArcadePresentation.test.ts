import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NAV_LINKS } from "../client/src/components/NavBar";
import EdTechToolsFeature from "../client/src/components/EdTechToolsFeature";
import SoftwareScreenshotPreview from "../client/src/components/SoftwareScreenshotPreview";
import { StudentDashboardContent } from "../client/src/pages/StudentDashboard";
import { StudentSoftwareContent } from "../client/src/pages/StudentSoftware";
import { LearningToolsDirectory } from "../client/src/pages/LearningSoftware";
import { STEAM_ARCADE_URL, educationalArcadeResource } from "../client/src/lib/educationalArcade";
import { edTechTools } from "../client/src/lib/edTechTools";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import { navigationDescription, navigationLabel } from "../client/src/lib/navigationLocalization";
import { softwareScreenshots } from "../client/src/lib/softwareScreenshots";
import { filterStudentResources, studentLearningResources } from "../client/src/lib/studentLearningResources";
import { ACADEMY_TOOL_IDS } from "./academyAccessSecurity";
import { EDTECH_LICENSE_CATALOG, EDTECH_TOOL_IDS, validateEdTechLicenseSelection } from "../shared/edTechLicenseCatalog";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const canonicalDestination = "https://steamarcade-iemb9qev.manus.space/";
const licensedToolIds = ["typebridge", "starnetquest", "amoxcalli"];
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const render = (element: React.ReactElement) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/student-dashboard" }, element),
);
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const arcadeCard = (html: string, attribute: string) => html.match(
  new RegExp(`<article[^>]+${attribute}="steam-arcade"[\\s\\S]*?</article>`),
)?.[0] ?? "";

function expectSafeArcadeLink(html: string) {
  const anchors = [...html.matchAll(/<a\b[^>]+>/g)].map(match => match[0]);
  expect(anchors).toHaveLength(1);
  expect(anchors[0]).toContain(`href="${canonicalDestination}"`);
  expect(anchors[0]).toContain('target="_blank"');
  expect(anchors[0]).toContain('rel="noopener noreferrer"');
  expect(html).not.toMatch(/<iframe|<form|type="password"|data-license-plan|#ticket=|checkout|paid=true|href="\/student-software"/i);
}

describe("STEAM Arcade public educational-game presentation", () => {
  it("uses one exact canonical public destination without credentials, tickets or tracking parameters", () => {
    expect(STEAM_ARCADE_URL).toBe(canonicalDestination);
    expect(educationalArcadeResource.url).toBe(STEAM_ARCADE_URL);
    const url = new URL(STEAM_ARCADE_URL);
    expect(url.protocol).toBe("https:");
    expect(url.pathname).toBe("/");
    for (const field of [url.username, url.password, url.search, url.hash]) expect(field).toBe("");
    expect(source("client/src/components/NavBar.tsx")).toContain('import { STEAM_ARCADE_URL } from "@/lib/educationalArcade"');
    expect(source("client/src/components/NavBar.tsx")).not.toContain(canonicalDestination);
    expect(source("client/src/lib/studentLearningResources.ts")).toMatch(/import\s*\{\s*educationalArcadeResource\s*\}\s*from\s*["']\.\/educationalArcade["']/);
  });

  it("appends the shared games resource after all existing student resources and as the seventh directory entry", () => {
    expect(educationalArcadeResource).toMatchObject({
      id: "steam-arcade",
      categoryId: "games",
      category: { en: "Educational games", es: "Juegos educativos" },
      title: { en: "STEAM Arcade", es: "STEAM Arcade" },
      tagline: { en: "Play & learn around the world.", es: "Juega y aprende alrededor del mundo." },
    });
    expect(studentLearningResources.map(resource => resource.id)).toEqual([
      "uni-forex", "uni1-stars-fc", "worldschool-yucatan", "typebridge", "starnetquest", "amoxcalli", "steam-arcade",
    ]);
    expect(learningSoftwareDirectory.map(resource => resource.id)).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    expect(studentLearningResources.at(-1)).toBe(educationalArcadeResource);
    expect(learningSoftwareDirectory.at(-1)).toEqual(educationalArcadeResource);
    expect(educationalArcadeResource.secondaryLink).toBeUndefined();
  });

  it.each([false, true])("describes worldwide play-and-learn, STEAM questions and separate browser progress natively (Spanish: %s)", isSpanish => {
    const language = isSpanish ? "es" : "en";
    const resource = educationalArcadeResource;
    const educationalCopy = [resource.description[language], ...resource.details[language]].join(" ");
    expect(educationalCopy).toMatch(isSpanish ? /juegos.*mundo/i : /games.*world/i);
    expect(educationalCopy).toMatch(isSpanish ? /juega.*aprende/i : /play.*learn/i);
    expect(educationalCopy).toMatch(/S\.?T\.?E\.?A\.?M\.?/i);
    expect(educationalCopy).toMatch(isSpanish ? /pregunta/i : /question/i);
    expect(educationalCopy).toMatch(isSpanish ? /pausa/i : /pause|break/i);
    expect(educationalCopy).toMatch(isSpanish ? /inglés.*español/i : /English.*Spanish/i);
    expect(resource.notice[language]).toMatch(isSpanish ? /progreso.*navegador/i : /progress.*browser/i);
    expect(resource.notice[language]).toMatch(isSpanish ? /no se sincroniza|por separado|independiente/i : /not synced|separate/i);
    expect(educationalCopy).not.toMatch(/\b\d+\+?\s*(?:games?|countries|juegos?|países)\b/i);
    for (const key of ["category", "tagline", "description", "noticeTitle", "notice", "actionLabel"] as const) {
      expect(resource[key][language]).toBeTruthy();
      expect(resource[key].en).not.toBe(resource[key].es);
    }
  });

  it("supports the dedicated games category and bilingual, case- and accent-insensitive educational searches", () => {
    const ids = (query: string, isSpanish = false) => filterStudentResources(query, "games", isSpanish).map(resource => resource.id);
    expect(ids("")).toEqual(["steam-arcade"]);
    expect(ids("STEAM ARCADE")).toEqual(["steam-arcade"]);
    expect(ids("educational WORLD games")).toEqual(["steam-arcade"]);
    expect(ids("JUEGOS MUNDO", true)).toEqual(["steam-arcade"]);
    expect(ids("GEOGRAFIA", true)).toEqual(["steam-arcade"]);
    expect(ids("nonexistent-resource")).toEqual([]);
    expect(filterStudentResources("steam arcade", "edtech")).toEqual([]);
    expect(filterStudentResources("", "edtech").map(resource => resource.id)).toEqual(licensedToolIds);
    for (const isSpanish of [false, true]) {
      expect(filterStudentResources("steam arcade", "all", isSpanish).map(resource => resource.id)).toEqual(["steam-arcade"]);
    }
    expect(studentLearningResources).toHaveLength(7);
  });

  it.each([false, true])("renders a localized games filter and safe arcade cards on the dashboard, homepage and software directory (Spanish: %s)", isSpanish => {
    const language = isSpanish ? "es" : "en";
    const dashboard = render(React.createElement(StudentDashboardContent, { isSpanish }));
    expect(dashboard).toContain(`lang="${language}" translate="no"`);
    const filters = dashboard.match(/<div role="group"[\s\S]*?<\/div>/)?.[0] ?? "";
    expect(filters).toContain(educationalArcadeResource.category[language]);
    expect(filters.match(/<button/g)).toHaveLength(6);
    for (const [html, attribute] of [
      [dashboard, "data-resource-id"],
      [render(React.createElement(EdTechToolsFeature, { isSpanish })), "data-learning-resource"],
      [render(React.createElement(LearningToolsDirectory, { isSpanish })), "data-learning-tool"],
    ]) {
      expect(html).toContain(`lang="${language}" translate="no"`);
      const card = arcadeCard(html, attribute);
      expect(card).toBeTruthy();
      const rendered = text(card);
      for (const copy of [educationalArcadeResource.title[language], educationalArcadeResource.tagline[language], educationalArcadeResource.description[language], educationalArcadeResource.actionLabel[language]]) {
        expect(rendered).toContain(copy);
      }
      expectSafeArcadeLink(card);
    }
  });

  it("adds the bilingual arcade entry under Student Life using the shared desktop/mobile external-link path", () => {
    const studentLife = NAV_LINKS.find(link => link.label === "Student Life");
    const arcadeEntries = studentLife?.children?.filter(child => child.href === STEAM_ARCADE_URL);
    expect(arcadeEntries).toHaveLength(1);
    const entry = arcadeEntries![0];
    expect(entry).toMatchObject({ label: "World Games Arcade", labelEs: "Arcade de juegos del mundo", href: canonicalDestination, external: true });
    expect(navigationLabel(entry, "en")).toBe("World Games Arcade");
    expect(navigationLabel(entry, "es")).toBe("Arcade de juegos del mundo");
    expect(navigationDescription(entry, "en")).toMatch(/play.*learn.*world/i);
    expect(navigationDescription(entry, "es")).toMatch(/juega.*aprende.*mundo/i);
    const nav = source("client/src/components/NavBar.tsx");
    expect(nav.match(/href:\s*STEAM_ARCADE_URL/g)).toHaveLength(1);
    expect(nav.match(/NAV_LINKS\.map\(link =>/g)).toHaveLength(2);
    expect(nav.match(/link\.children\.map\(child =>/g)).toHaveLength(2);
    for (const section of [
      nav.slice(nav.indexOf("{/* Desktop Nav */}"), nav.indexOf("{/* CTA + Mobile Toggle */}")),
      nav.slice(nav.indexOf("{/* Mobile Menu */}")),
    ]) {
      expect(section).toContain('href={child.href} target="_blank" rel="noopener noreferrer"');
      expect(section).toContain("navigationLabel(child, language)");
    }
  });

  it.each([false, true])("provides a managed real screenshot and native accessible preview on both public software surfaces (Spanish: %s)", isSpanish => {
    const language = isSpanish ? "es" : "en";
    expect(Object.keys(softwareScreenshots)).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    const screenshot = softwareScreenshots["steam-arcade"];
    expect(screenshot.url).toMatch(/^\/manus-storage\/.+\.(?:webp|png|jpe?g)$/i);
    expect(screenshot.name).toEqual({ en: "STEAM Arcade", es: "STEAM Arcade" });
    expect(screenshot.alt[language]).toBeTruthy();
    expect(screenshot.caption[language]).toBeTruthy();
    expect(screenshot.alt.en).not.toBe(screenshot.alt.es);
    expect(screenshot.caption.en).not.toBe(screenshot.caption.es);
    const preview = render(React.createElement(SoftwareScreenshotPreview, { toolId: "steam-arcade", isSpanish }));
    expect(preview).toContain('data-software-screenshot="steam-arcade"');
    expect(preview).toContain(`lang="${language}" translate="no"`);
    expect(preview).toContain(`src="${screenshot.url}"`);
    expect(preview).toContain(`alt="${screenshot.alt[language]}"`);
    expect(text(preview)).toContain(screenshot.caption[language]);
    expect(preview).toContain("object-contain");
    expect(preview).toContain("<figcaption");
    expect(preview).not.toMatch(/object-cover|<iframe/);
    for (const html of [
      render(React.createElement(EdTechToolsFeature, { isSpanish })),
      render(React.createElement(LearningToolsDirectory, { isSpanish })),
    ]) expect(html).toContain('data-software-screenshot="steam-arcade"');
  });

  it("does not expand paid licenses, checkout validation or school-code entitlements beyond the original three tools", () => {
    expect(edTechTools.map(tool => tool.id)).toEqual(licensedToolIds);
    expect([...ACADEMY_TOOL_IDS]).toEqual(licensedToolIds);
    expect([...EDTECH_TOOL_IDS]).toEqual([...licensedToolIds, "bundle"]);
    expect(Object.keys(EDTECH_LICENSE_CATALOG)).toEqual([...licensedToolIds, "bundle"]);
    expect(EDTECH_LICENSE_CATALOG.bundle.title).toBe("TypeBridge + StarNet Quest + Amoxcalli");
    for (const term of ["semester", "annual"] as const) {
      for (const tier of ["individual", "family"] as const) {
        for (const currency of ["mxn", "usd"] as const) {
          expect(() => validateEdTechLicenseSelection({ productId: "steam-arcade", term, tier, currency })).toThrow(/Invalid software license selection/);
        }
      }
    }
    for (const isSpanish of [false, true]) {
      for (const view of ["locked", "unlocked"] as const) {
        const html = render(React.createElement(StudentSoftwareContent, { isSpanish, view }));
        expect(html.match(/<article/g)).toHaveLength(3);
        expect(html).not.toMatch(/STEAM Arcade|steam-arcade|steamarcade-iemb9qev/);
      }
    }
  });
});
