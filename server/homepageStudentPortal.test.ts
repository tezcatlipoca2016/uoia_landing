import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Footer from "../client/src/components/Footer";
const locale = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => locale }));
vi.mock("@/components/NewsletterPopup", () => ({ default: () => null }));
const home = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => vi.unstubAllGlobals());
describe("separate existing-family homepage utility", () => {
  it.each(["en", "es"])("keeps course access and resources reachable in the %s footer, separate from application status", language => {
    locale.language = language;
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, React.createElement(Footer)));
    expect(html).toContain('id="existing-families"');
    expect(html).toContain(language === "es" ? "Familias actuales" : "Existing families");
    expect(html).toContain('href="https://uni1starstimeback.click/login" target="_blank" rel="noopener noreferrer"');
    expect(html).toContain('href="/student-dashboard"'); expect(html).toContain('href="/portal"');
    expect(html).toContain(language === "es" ? "Cursos del estudiante" : "Student courses");
  });
  it("uses the hero for admissions/program choices and preserves a clear family-utility link", () => {
    const hero = home.slice(home.indexOf('className="homepage-editorial-hero"'), home.indexOf('id="programs" className="public-home-section'));
    expect(hero).toContain('href="/apply"'); expect(hero).toContain('href="#programs"');
    expect(hero).not.toContain("uni1starstimeback.click");
    expect(home).toContain('href: "#existing-families"'); expect(home).toContain("<Footer />");
  });
});
