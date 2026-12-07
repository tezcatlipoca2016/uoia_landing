import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import Uni1StarsFeature from "../client/src/components/Uni1StarsFeature";
import MicroAcademyPathways from "../client/src/components/MicroAcademyPathways";

const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const destination = "https://uni1stars-e47huwxu.manus.space/";
const athletics = source("client/src/pages/Athletics.tsx");
const nav = source("client/src/components/NavBar.tsx");
const feature = source("client/src/components/Uni1StarsFeature.tsx");

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("UNI1 Stars student-athlete integration", () => {
  it("places the football feature just below the Athletics hero", () => {
    const placement = athletics.indexOf('<Uni1StarsFeature isSpanish={language === "es"} />');
    expect(placement).toBeGreaterThan(athletics.indexOf("{/* Hero Section */}"));
    expect(placement).toBeLessThan(athletics.indexOf("{/* How It Works Section */}"));
    expect(athletics).toContain("const { language } = useLanguage()");
  });

  it("adds the destination beside Athletics in the shared desktop/mobile menu without replacing the student portal", () => {
    const studentLife = nav.slice(nav.indexOf('label: "Student Life"'), nav.indexOf('label: "Admissions"'));
    expect(studentLife).toContain(`label: "UNI1 Stars FC", href: "${destination}"`);
    expect(studentLife.indexOf('label: "UNI1 Stars FC"')).toBeGreaterThan(studentLife.indexOf('label: "Athletics"'));
    expect(studentLife).toContain("external: true");
    expect(nav.match(/https:\/\/uni1starstimeback.click\/login/g)).toHaveLength(1);
    expect(nav).toContain("<NavigationLinks group={EXISTING_FAMILIES}");
    expect(nav).toContain("<NavigationLinks group={group}");
  });

  it.each([false, true])("renders the athlete feature in native bilingual copy (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(Uni1StarsFeature, { isSpanish }));
    expect(html).toContain("UNI1 Stars FC");
    expect(html).toContain(`href="${destination}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html.replace(/<[^>]*>/g, "")).toContain(isSpanish ? "Abrir UNI1 Stars FC" : "Open UNI1 Stars FC");
    expect(html).toContain('translate="no"');
    expect(html).toContain("object-contain");
    expect(html).toContain("uni1stars-football-learning_67815250.webp");
    expect(html).toContain('width="1920" height="823"');
    expect(html).not.toMatch(/<iframe|<form/i);
  });

  it.each([false, true])("adds the homepage link within the sports pathway (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, React.createElement(MicroAcademyPathways, { isSpanish })));
    expect(html).toContain('id="uni1-stars-home"');
    expect(html).toContain(`href="${destination}" target="_blank" rel="noopener noreferrer"`);
    expect(html).toContain(isSpanish ? "Fútbol para nuestros estudiantes-atletas" : "Football for our student athletes");
    expect(html).toContain(isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab");
  });

  it("keeps the new feature privacy-safe and distinct from recruitment or main-portal promises", () => {
    expect(feature).not.toMatch(/Luna|2,247|2,340|scholarship guarantee|guaranteed recruitment|college placement|<iframe/i);
    expect(feature).not.toContain("uni1starstimeback.click");
    expect(feature).not.toContain("/login");
  });
});
