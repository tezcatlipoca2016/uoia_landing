import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "wouter";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LanguageSwitcher from "../client/src/components/LanguageSwitcher";
import NavBar from "../client/src/components/NavBar";

const locale = vi.hoisted(() => ({ language: "en" as "en" | "es", switchLanguage: vi.fn() }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => locale }));
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const togglePath = "client/src/components/NavigationLanguageToggle.tsx";
const css = () => source("client/src/components/NavigationLanguageToggle.css");
const render = (props: React.ComponentProps<typeof LanguageSwitcher> = {}) => renderToStaticMarkup(React.createElement(LanguageSwitcher, props));

beforeEach(() => { vi.stubGlobal("React", React); locale.language = "en"; locale.switchLanguage.mockClear(); });
afterEach(() => vi.unstubAllGlobals());

describe("native navigation language pill", () => {
  it.each(["en", "es"] as const)("retains full accessible labels and exactly one selected language in %s", language => {
    locale.language = language;
    const html = render({ variant: "navigation", className: "fixture-class" });
    expect(html).toContain('data-language-selector="native"');
    expect(html).toContain('data-language-toggle="navigation"');
    expect(html).toContain(`data-language="${language}"`);
    expect(html).toContain('data-motion="instant"');
    expect(html).toContain('role="group"');
    expect(html).toContain(`aria-label="${language === "es" ? "Idioma del sitio" : "Website language"}"`);
    expect(html).toContain('translate="no"');
    expect(html).toContain("notranslate navigation-language-toggle fixture-class");
    expect(html.match(/data-language-thumb=""/g)).toHaveLength(1);
    expect(html).toMatch(/data-language-thumb="" aria-hidden="true"/);
    const buttons = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? [];
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toContain('type="button" lang="en"');
    expect(buttons[0]).toContain(">English</button>");
    expect(buttons[1]).toContain('type="button" lang="es"');
    expect(buttons[1]).toContain(">Español</button>");
    expect(buttons.filter(button => button.includes('aria-pressed="true"'))).toHaveLength(1);
    expect(buttons.find(button => button.includes(`lang="${language}"`))).toContain('aria-pressed="true"');
    expect(html).not.toMatch(/<a\b|<script\b|<iframe\b|<img\b/);
  });

  it.each(["en", "es"] as const)("keeps the original standalone variant and custom class API in %s", language => {
    locale.language = language;
    const html = render({ className: "standalone-fixture" });
    expect(html).toBe(render({ variant: "standalone", className: "standalone-fixture" }));
    expect(html).toContain('data-language-selector="native"');
    expect(html).toContain("inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/20 bg-white/5 p-1 standalone-fixture");
    expect(html).toContain("min-h-9 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors duration-150");
    expect(html).toContain("bg-teal-400 text-slate-950 shadow-sm");
    expect(html).toContain("text-white/80 hover:bg-white/10 hover:text-white");
    expect(html).toContain("<svg");
    expect(html).not.toMatch(/data-language-toggle|data-language-thumb|navigation-language-toggle/);
  });

  it.each(["en", "es"] as const)("renders the same native pill inside the header in %s", language => {
    locale.language = language;
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/", children: React.createElement(NavBar) }));
    expect(html).toContain(`lang="${language}"`);
    expect(html).toContain('data-language-toggle="navigation"');
    expect(html).toContain("English");
    expect(html).toContain("Español");
    expect(html).toContain(`lang="${language}" aria-pressed="true"`);
  });

  it("opts into navigation styling in both the persistent header and mobile dialog without changing the import", () => {
    const path = "client/src/components/NavBar.tsx";
    const text = source(path);
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const nodes: ts.JsxSelfClosingElement[] = [];
    function visit(node: ts.Node) {
      if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === "LanguageSwitcher") nodes.push(node);
      ts.forEachChild(node, visit);
    }
    visit(file);
    expect(nodes).toHaveLength(2);
    for (const node of nodes) expect(node.attributes.getText(file)).toContain('variant="navigation"');
    const ancestors = (node: ts.Node) => {
      const tags: string[] = [];
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (ts.isJsxElement(parent)) tags.push(parent.openingElement.tagName.getText(file));
      }
      return tags;
    };
    expect(ancestors(nodes[0])).toContain("header");
    expect(ancestors(nodes[0])).not.toContain("Dialog.Content");
    expect(ancestors(nodes[1])).toContain("Dialog.Content");
    expect(text).toContain('import LanguageSwitcher from "@/components/LanguageSwitcher";');
  });

  it("uses native context persistence without navigation, focus changes, translation requests, or remount keys", () => {
    const text = source(togglePath);
    expect(text).toContain("const { language, switchLanguage } = useLanguage()");
    expect(text).toContain("switchLanguage(option.value)");
    expect(text).toContain("key={option.value}");
    expect(text).not.toMatch(/key=\{language\}|location\.|navigate\(|\.focus\(|preventDefault|fetch\(|https?:\/\/|google|localStorage|sessionStorage/);
    const context = source("client/src/contexts/LanguageContext.tsx");
    expect(context).toContain('localStorage.setItem("uoia_language", language)');
    expect(context).toContain("setLanguageState(lang)");
  });

  it("animates only pointer-triggered changes, with instant keyboard/AT and reduced-motion states", () => {
    const text = source(togglePath);
    expect(text).toContain('data-motion={pointerSelection === language ? "pointer" : "instant"}');
    expect(text).toContain("setPointerSelection(event.detail > 0 ? option.value : null)");
    expect(text).toContain("onKeyDownCapture={() => setPointerSelection(null)}");
    expect(text).toContain("onBlurCapture={() => setPointerSelection(null)}");
    expect(text).toContain("onTransitionEnd={() => setPointerSelection(null)}");
    expect(css()).toMatch(/@media\s*\(prefers-reduced-motion: no-preference\)\s*\{[^}]*\[data-motion="pointer"\][^}]*transition: transform 200ms ease-out/);
    expect(css()).toMatch(/@media\s*\(prefers-reduced-motion: reduce\)\s*\{[^}]*transition: none/);
    expect(css()).not.toMatch(/transition: all|@keyframes|transition: (?:background|color|width|left)/);
  });

  it("keeps one sliding emerald indicator, transparent buttons, visible focus, and 44px targets within a compact track", () => {
    const styles = css();
    expect(styles).toContain('transform: translateX(100%)');
    expect(styles).toContain("background: #68c8a3");
    expect(styles).toContain("background: #f1f0e5");
    expect(styles).toContain("width: 164px");
    expect(styles).toContain("max-width: 100%");
    expect(styles).toContain("min-width: 44px");
    expect(styles).toContain("min-height: 44px");
    expect(styles).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    // Higher specificity than .public-site-nav [data-language-selector] button[aria-pressed="true"].
    expect(styles).toMatch(/\.navigation-language-toggle\[data-language-toggle="navigation"\]\[data-language-selector="native"\] > button\[aria-pressed\]\s*\{[^}]*background: transparent;[^}]*color: #143d32;[^}]*transition: none;/);
    expect(styles).toMatch(/button\[aria-pressed\]:focus-visible\s*\{[^}]*outline: 2px solid #143d32/);
    expect(styles).toContain("pointer-events: none");
    // The same label color passes WCAG AA on the track and pill, including during travel.
    const luminance = (hex: string) => hex.match(/.{2}/g)!.map(value => parseInt(value, 16) / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
      .reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
    for (const background of ["68c8a3", "f1f0e5"]) {
      expect((luminance(background) + 0.05) / (luminance("143d32") + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
