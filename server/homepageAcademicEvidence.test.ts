import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const locale = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: locale.language }),
}));
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
// Keep Home, annual/monthly evidence and the seven-resource feature real. Only
// unrelated carousels, global chrome and API-backed features are isolated.
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/CommunitySlideshow", () => ({
  default: ({ isSpanish }: { isSpanish: boolean }) =>
    React.createElement("div", { "data-community-language": isSpanish ? "es" : "en" }),
}));
vi.mock("@/components/HomeMerchSlider", () => ({ default: () => null }));
vi.mock("@/components/MicroAcademyPathways", () => ({ default: () => null }));
vi.mock("@/components/ParentRecommendationsCarousel", () => ({ default: () => null }));
vi.mock("@/components/ParentStoriesFeature", () => ({ default: () => null }));
vi.mock("@/components/SocialMediaHub", () => ({ default: () => null }));
vi.mock("@/components/StudyTravelFeature", () => ({ default: () => null }));
vi.mock("@/components/UniversalOneOrigin", () => ({ default: () => null }));
vi.mock("@/components/SkateboardAcademyFeature", () => ({ default: () => null }));
vi.mock("@/components/UniForexCourseCard", () => ({ default: () => null }));
vi.mock("@/components/UOIASeekerFeature", () => ({ default: () => null }));
vi.mock("@/components/UniversityToursCarousel", () => ({ default: () => null }));
vi.mock("@/components/VideoCarousel", () => ({ default: () => null }));
vi.mock("@/components/WorldschoolCommunityFeature", () => ({ default: () => null }));

import Home from "../client/src/pages/Home";
import ProgramStats from "../client/src/components/ProgramStats";
import FirstWeekLearningProof from "../client/src/components/FirstWeekLearningProof";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import { edTechTools } from "../client/src/lib/edTechTools";
import { ACADEMY_TOOL_IDS } from "./academyAccessSecurity";
import {
  EDTECH_LICENSE_CATALOG,
  EDTECH_LICENSE_DURATION_MONTHS,
  EDTECH_LICENSE_SEAT_COUNTS,
  EDTECH_TOOL_IDS,
} from "../shared/edTechLicenseCatalog";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

interface HtmlNode {
  tag: string;
  attributes: Record<string, string>;
  children: HtmlNode[];
  parent?: HtmlNode;
  text: string;
  position: number;
}

const decode = (text: string) => text
  .replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

// An SSR-only ancestry fixture: no browser, jsdom, source-code matching or
// network is needed to distinguish visible content from closed descendants.
function parseMarkup(html: string) {
  const root: HtmlNode = { tag: "root", attributes: {}, children: [], text: "", position: -1 };
  const stack = [root];
  const nodes: HtmlNode[] = [];
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  for (const match of html.matchAll(/<!--[\s\S]*?-->|<\/?[a-z][^>]*>|[^<]+/gi)) {
    const token = match[0];
    if (token.startsWith("<!--")) continue;
    if (token.startsWith("</")) {
      const tag = token.match(/^<\/([\w-]+)/)![1].toLowerCase();
      const index = stack.findLastIndex(node => node.tag === tag);
      if (index > 0) stack.length = index;
    } else if (token.startsWith("<")) {
      const tag = token.match(/^<([\w-]+)/)![1].toLowerCase();
      const attributes: Record<string, string> = {};
      for (const attribute of token.matchAll(/\s([\w:-]+)(?:="([^"]*)")?/g)) {
        attributes[attribute[1]] = attribute[2] ?? "";
      }
      const parent = stack[stack.length - 1];
      const node: HtmlNode = { tag, attributes, children: [], parent, text: "", position: match.index! };
      parent.children.push(node);
      nodes.push(node);
      if (!voidTags.has(tag) && !token.endsWith("/>")) stack.push(node);
    } else {
      for (const node of stack) node.text += token;
    }
  }
  return {
    nodes,
    byId(id: string) {
      const matches = nodes.filter(node => node.attributes.id === id);
      expect(matches, `exactly one rendered #${id}`).toHaveLength(1);
      return matches[0];
    },
  };
}

function ancestors(node: HtmlNode) {
  const parents: HtmlNode[] = [];
  for (let parent = node.parent; parent; parent = parent.parent) parents.push(parent);
  return parents;
}

function componentInstances(node: React.ReactNode, type: React.ElementType): React.ReactElement<Record<string, unknown>>[] {
  if (!React.isValidElement(node)) return [];
  const element = node as React.ReactElement<Record<string, unknown>>;
  return [
    ...(element.type === type ? [element] : []),
    ...React.Children.toArray(element.props.children as React.ReactNode).flatMap(child => componentInstances(child, type)),
  ];
}

function render(language: "en" | "es") {
  locale.language = language;
  const element = React.createElement(Router, { ssrPath: "/" }, React.createElement(Home));
  return parseMarkup(renderToStaticMarkup(element));
}

const languages = ["en", "es"] as const;

describe("homepage visible academic evidence", () => {
  it.each(languages)("offers a visible native homeschool curriculum pathway alongside all three original program choices in %s", language => {
    const page = render(language);
    const programs = page.byId("programs");
    const cards = page.nodes.filter(node => node.tag === "a" && node.attributes.class === "public-choice-card" && ancestors(node).includes(programs));
    expect(programs.parent).toBe(page.byId("main-content"));
    expect(cards.map(card => card.attributes.href)).toEqual([
      "/ai-academy", "/learning-software#homeschool-licenses", "/polyglot", "/athletics",
    ]);
    const curriculum = cards[1];
    expect(cards.every(card => !ancestors(card).some(node => node.tag === "details" || "hidden" in node.attributes || node.attributes["aria-hidden"] === "true"))).toBe(true);
    expect(decode(curriculum.children.find(node => node.tag === "h3")!.text)).toBe(language === "es" ? "Licencias de currículo para homeschool" : "Homeschool Curriculum Licenses");
    expect(decode(curriculum.children.find(node => node.tag === "p")!.text)).toBe(language === "es"
      ? "Aprende en casa con Typebridge, StarNet Quest y Amoxcalli. Licencias de software para un estudiante o para hasta cuatro estudiantes del mismo hogar; no son una inscripción escolar."
      : "Learn at home with Typebridge, StarNet Quest and Amoxcalli. Software licenses for one student or a family of up to four students in the same household—not school enrollment.");
    expect(decode(curriculum.children.find(node => node.tag === "span")!.text)).toBe(language === "es" ? "Ver licencias de currículo" : "View curriculum licenses");
    expect(curriculum.attributes.target).toBeUndefined();
    expect(decode(curriculum.text)).not.toMatch(/\$|\b(?:MXN|USD)\b|accredited|acreditad|full curriculum|currículo completo/i);
    for (const card of [cards[0], cards[2], cards[3]]) {
      expect(decode(card.children.find(node => node.tag === "span")!.text)).toBe(language === "es" ? "Conoce la ruta" : "Explore the pathway");
    }
    expect(curriculum.parent!.attributes.class).toContain("public-choice-grid--curriculum");
    const renderedIds = page.nodes.flatMap(node => node.attributes.id ? [node.attributes.id] : []);
    expect(new Set(renderedIds).size).toBe(renderedIds.length);
  });

  it.each(languages)("keeps the original hero, then one visible annual result and compact September summary in %s", language => {
    const page = render(language);
    const main = page.byId("main-content");
    const heroTitle = page.byId("homepage-hero-title");
    const hero = ancestors(heroTitle).find(node => node.tag === "section")!;
    const highlights = page.byId("academic-highlights");
    const annual = page.byId("annual-academic-evidence");
    const familyVoices = page.byId("family-voices");
    const fullMonthly = page.byId("monthly-learning-evidence");
    const evidence = page.byId("academic-evidence");
    const monthlySections = highlights.children.filter(node => node.tag === "section" && node !== annual);

    expect(hero.tag).toBe("section");
    expect(hero.attributes["aria-labelledby"]).toBe("homepage-hero-title");
    expect(heroTitle.tag).toBe("h1");
    expect(decode(heroTitle.text)).not.toBe("");
    expect(page.nodes.filter(node => node.tag === "h1")).toHaveLength(1);
    expect(hero.parent).toBe(main);
    expect(highlights.tag).toBe("div");
    expect(main.children.indexOf(highlights)).toBe(main.children.indexOf(hero) + 1);
    expect(familyVoices.parent).toBe(main);
    expect(main.children.indexOf(familyVoices)).toBe(main.children.indexOf(highlights) + 1);
    expect(main.children.indexOf(page.byId("programs"))).toBe(main.children.indexOf(familyVoices) + 1);
    const heroNodes = page.nodes.filter(node => ancestors(node).includes(hero));
    expect(heroNodes.filter(node => node.attributes["data-community-language"] === language)).toHaveLength(1);
    for (const href of ["/apply", "#programs", "/media"]) {
      expect(heroNodes.some(node => node.tag === "a" && node.attributes.href === href)).toBe(true);
    }

    expect(highlights.children.filter(node => node.tag === "section")).toHaveLength(2);
    expect(annual.parent).toBe(highlights);
    expect(monthlySections).toHaveLength(1);
    const september = monthlySections[0];
    expect(september.position).toBeGreaterThan(annual.position);
    for (const visible of [annual, september]) {
      expect(ancestors(visible).some(node => node.tag === "details")).toBe(false);
      expect(ancestors(visible).some(node => "hidden" in node.attributes || node.attributes["aria-hidden"] === "true")).toBe(false);
    }
    for (const value of ["29", "6,506", "82.3%", "77"]) {
      expect(page.nodes.filter(node => node.tag === "p" && ancestors(node).includes(september) && decode(node.text) === value)).toHaveLength(1);
    }
    expect(decode(september.text)).toMatch(language === "es" ? /septiembre(?: de)? 2026/i : /september 2026/i);
    expect(page.byId("september-learning-highlights")).toBe(september);
    expect(fullMonthly).not.toBe(september);
    expect(ancestors(fullMonthly)).toContain(evidence);
    expect(evidence.tag).toBe("details");
    expect(evidence.attributes).not.toHaveProperty("open");
    expect(evidence.position).toBeGreaterThan(page.byId("home-faq-title").position);
    expect(ancestors(page.byId("math-accuracy-title"))).toContain(fullMonthly);
    expect(page.nodes.filter(node => node.attributes.role === "progressbar" && ancestors(node).includes(fullMonthly)))
      .toEqual([expect.objectContaining({ attributes: expect.objectContaining({ "aria-valuenow": "82.3" }) })]);

    let tree: React.ReactNode;
    function CaptureHome() {
      tree = Home();
      return tree;
    }
    renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, React.createElement(CaptureHome)));
    const annualInstances = componentInstances(tree, ProgramStats);
    expect(annualInstances).toHaveLength(1);
    expect(annualInstances[0].props.compact).not.toBe(true);
    const monthlyInstances = componentInstances(tree, FirstWeekLearningProof);
    expect(monthlyInstances).toHaveLength(2);
    expect(monthlyInstances.filter(node => node.props.compact === true)).toHaveLength(1);
    expect(monthlyInstances.filter(node => node.props.compact !== true)).toHaveLength(1);
    expect(monthlyInstances.every(node => node.props.isSpanish === (language === "es"))).toBe(true);
  });

  it.each(languages)("shows all six unchanged annual metrics immediately after the intro and before the two-hour explanation in %s", language => {
    const page = render(language);
    const annual = page.byId("annual-academic-evidence");
    const method = page.byId("two-hour-method");
    const annualNodes = page.nodes.filter(node => ancestors(node).includes(annual));
    const heading = annualNodes.find(node => node.tag === "h2")!;
    expect(decode(heading.text)).toBe(language === "es"
      ? "Un núcleo académico de 2 horas. Un año completo de trabajo que puedes revisar."
      : "A 2-hour academic core. A full year of work you can review.");
    expect(decode(annual.text)).toContain("2025–2026");
    const firstMetric = annualNodes.find(node => node.tag === "p" && decode(node.text) === "40")!;
    expect(firstMetric).toBeDefined();
    const grid = firstMetric.parent!.parent!;
    expect(grid.attributes).toHaveProperty("data-annual-metrics");
    expect(grid.children).toHaveLength(6);
    ["40", "73,496", "75.54%", "40,538", "3,843", language === "es" ? "Hasta 110" : "Up to 110"]
      .forEach((value, index) => expect(grid.children[index].children.some(node => node.tag === "p" && decode(node.text) === value)).toBe(true));
    const intro = heading.parent!;
    expect(grid.parent).toBe(intro.parent);
    expect(grid.parent!.children.indexOf(grid)).toBe(grid.parent!.children.indexOf(intro) + 1);
    expect(method.position).toBeGreaterThan(grid.position);
    expect(ancestors(method)).toContain(annual);
    expect(ancestors(method).some(node => node.tag === "details")).toBe(false);
    expect(page.nodes.filter(node => /^h[2-6]$/.test(node.tag) && ancestors(node).includes(method)).map(node => decode(node.text)))
      .toContain(language === "es" ? "¿Por qué pueden marcar la diferencia dos horas de enfoque?" : "Why can two focused hours make a difference?");
    expect(page.byId("two-hour-method-title").attributes.id).toBe(method.attributes["aria-labelledby"]);
    expect(page.nodes.filter(node => node.tag === "li" && ancestors(node).includes(method))).toHaveLength(4);
    expect(decode(method.text)).toMatch(language === "es"
      ? /5 sesiones de 20 minutos \+ 4 pausas de 5 minutos = 2 horas/
      : /5 × 20-minute sessions \+ 4 × 5-minute breaks = 2 hours/);
    expect(decode(method.text)).toMatch(/100 minut(?:e|o)s/);
    expect(decode(method.text)).toMatch(/20 minut(?:e|o)s/);
  });

  it.each(languages)("renders an accessible, correctly proportioned 120-minute schedule only in the full variant in %s", language => {
    const page = render(language);
    const schedule = page.nodes.find(node => "data-focus-schedule" in node.attributes)!;
    expect(schedule).toBeDefined();
    expect(schedule.attributes.role).toBe("img");
    expect(decode(schedule.attributes["aria-label"])).toMatch(language === "es" ? /5 sesiones de 20 minutos/ : /5 × 20-minute sessions/);
    expect(schedule.attributes.style).toContain("grid-template-columns:4fr 1fr 4fr 1fr 4fr 1fr 4fr 1fr 4fr");
    const segments = schedule.children;
    expect(segments.map(node => Number(node.attributes["data-minutes"]))).toEqual([20, 5, 20, 5, 20, 5, 20, 5, 20]);
    expect(segments.reduce((sum, node) => sum + Number(node.attributes["data-minutes"]), 0)).toBe(120);
    expect(segments.filter(node => node.attributes["data-kind"] === "focus")).toHaveLength(5);
    expect(segments.filter(node => node.attributes["data-kind"] === "break")).toHaveLength(4);
    expect(segments.every(node => node.attributes["aria-hidden"] === "true")).toBe(true);
    const compact = parseMarkup(renderToStaticMarkup(React.createElement(ProgramStats, { compact: true })));
    expect(compact.nodes.some(node => "data-focus-schedule" in node.attributes)).toBe(false);
    expect(compact.nodes.filter(node => node.tag === "article")).toHaveLength(6);
  });

  it.each(languages)("keeps the detailed example's five session times consistent with four five-minute breaks in %s", language => {
    const page = render(language);
    for (const time of ["8:00 – 8:20", "8:25 – 8:45", "8:50 – 9:10", "9:15 – 9:35", "9:40 – 10:00"]) {
      expect(page.nodes.filter(node => node.tag === "div" && decode(node.text) === time)).toHaveLength(1);
    }
  });

  it.each(languages)("retains the real seven-tool directory without adding prices or extending included access in %s", language => {
    const page = render(language);
    const directory = page.byId("learning-software");
    const directoryNodes = page.nodes.filter(node => ancestors(node).includes(directory));
    const cards = directoryNodes.filter(node => node.attributes["data-learning-resource"]);
    expect(cards.map(node => node.attributes["data-learning-resource"])).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    learningSoftwareDirectory.forEach((resource, index) => {
      expect(decode(cards[index].text)).toContain(resource.title[language]);
      expect(directoryNodes.some(node => ancestors(node).includes(cards[index]) && node.tag === "a" && node.attributes.href === resource.url)).toBe(true);
    });
    expect(directoryNodes.some(node => node.tag === "a" && node.attributes.href === "/learning-software")).toBe(true);
    expect(directoryNodes.some(node => node.tag === "a" && node.attributes.href === "/student-software")).toBe(true);
    expect(directoryNodes.some(node => "data-license-plan" in node.attributes)).toBe(false);
    expect(decode(directory.text)).not.toMatch(/\$|\b(?:MXN|USD)\b/);
    expect(decode(directory.text)).toContain(language === "es"
      ? "cubren únicamente Typebridge, StarNet Quest y Amoxcalli"
      : "cover only Typebridge, StarNet Quest and Amoxcalli");
    expect(decode(directory.text)).toContain(language === "es"
      ? "código escolar incluye únicamente Typebridge, StarNet Quest y Amoxcalli"
      : "School-code access covers only Typebridge, StarNet Quest and Amoxcalli");
  });

  it("leaves approved software prices and the separate three-tool paid/school-code entitlements unchanged", () => {
    const licensedIds = ["typebridge", "starnetquest", "amoxcalli"];
    expect(edTechTools.map(tool => tool.id)).toEqual(licensedIds);
    expect([...ACADEMY_TOOL_IDS]).toEqual(licensedIds);
    expect([...EDTECH_TOOL_IDS]).toEqual([...licensedIds, "bundle"]);
    expect(Object.keys(EDTECH_LICENSE_CATALOG)).toEqual([...licensedIds, "bundle"]);
    expect(Object.fromEntries(Object.entries(EDTECH_LICENSE_CATALOG).map(([id, product]) => [id, product.prices]))).toEqual({
      typebridge: {
        mxn: { semester: { individual: 45000, family: 85000 }, annual: { individual: 79000, family: 149000 } },
        usd: { semester: { individual: 2900, family: 4900 }, annual: { individual: 4900, family: 8900 } },
      },
      starnetquest: {
        mxn: { semester: { individual: 75000, family: 139000 }, annual: { individual: 129000, family: 239000 } },
        usd: { semester: { individual: 4500, family: 7900 }, annual: { individual: 7900, family: 13900 } },
      },
      amoxcalli: {
        mxn: { semester: { individual: 65000, family: 99000 }, annual: { individual: 115000, family: 179000 } },
        usd: { semester: { individual: 3900, family: 5900 }, annual: { individual: 6900, family: 9900 } },
      },
      bundle: { mxn: { annual: { family: 399000 } }, usd: { annual: { family: 24900 } } },
    });
    expect(EDTECH_LICENSE_DURATION_MONTHS).toEqual({ semester: 5, annual: 12 });
    expect(EDTECH_LICENSE_SEAT_COUNTS).toEqual({ individual: 1, family: 4 });
  });
});
