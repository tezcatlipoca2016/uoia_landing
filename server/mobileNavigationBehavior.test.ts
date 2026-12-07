import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NavBar, { NAV_LINKS, EXISTING_FAMILIES, NavigationLinks } from "../client/src/components/NavBar";
import { navigationLabel, navigationDescription } from "../client/src/lib/navigationLocalization";
import { claimPublicOverlay, releasePublicOverlay, getPublicOverlay, hasPublicBlockingDialog } from "../client/src/lib/publicUiOverlays";
import { STUDENT_COUNCIL_VOTING_URL } from "../client/src/lib/studentCouncilVoting";
import { STEAM_ARCADE_URL } from "../client/src/lib/educationalArcade";
const locale = vi.hoisted(() => ({ language: "en" as "en" | "es", switchLanguage: vi.fn() }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => locale }));
beforeEach(() => { vi.stubGlobal("React", React); locale.language = "en"; releasePublicOverlay("chat"); releasePublicOverlay("navigation"); });
afterEach(() => { releasePublicOverlay("chat"); releasePublicOverlay("navigation"); vi.unstubAllGlobals(); });
const render = (element: React.ReactElement) => renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, element));

describe("parent-first typed navigation behavior", () => {
  it("has exactly four prospect groups and separate existing-family utilities", () => {
    expect(NAV_LINKS.map(group => group.label)).toEqual(["Programs", "Campuses", "Admissions", "About"]);
    expect(NAV_LINKS[1].children.map(item => item.label)).toEqual(["Mérida", "Denver"]);
    expect(EXISTING_FAMILIES.children.map(item => item.href)).toEqual(expect.arrayContaining(["/student-dashboard", "/learning-software", "/student-software", "/track-selection", "https://uni1starstimeback.click/login", STUDENT_COUNCIL_VOTING_URL, STEAM_ARCADE_URL]));
    expect(EXISTING_FAMILIES.children.find(item => item.href === "/student-software")?.desc).toBe("Typebridge · StarNet Quest · Amoxcalli");
  });
  it.each(["en", "es"] as const)("renders native %s labels and safe external destinations through the same shared renderer", language => {
    locale.language = language;
    for (const group of [...NAV_LINKS, EXISTING_FAMILIES]) {
      const html = render(React.createElement(NavigationLinks, { group, onNavigate: vi.fn() }));
      for (const item of group.children) {
        expect(html).toContain(`href="${item.href.replaceAll("&", "&amp;")}"`);
        const text = html.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&").replaceAll("’", "’");
        expect(text).toContain(navigationLabel(item, language).replaceAll("’", "’"));
        if (item.external) expect(html).toContain(`href="${item.href}" target="_blank" rel="noopener noreferrer"`);
        if (item.desc) expect(navigationDescription(item, language)).toBeTruthy();
      }
    }
  });
  it.each(["en", "es"] as const)("keeps visible native language choices and one dominant header action in %s", language => {
    locale.language = language;
    const html = render(React.createElement(NavBar));
    expect(html).toContain("English"); expect(html).toContain("Español");
    expect(html).toContain(language === "es" ? "Familias actuales" : "Existing families");
    expect(html).toContain(language === "es" ? "Conoce Admisiones" : "Explore admissions");
    expect(html).not.toContain('href="/cms"');
    expect(html).toContain('data-public-menu-open="false"');
    expect(html).toContain('aria-haspopup="dialog"');
  });
  it("preserves the full public destination inventory without withdrawn or private admin navigation", () => {
    const paths = new Set([...NAV_LINKS, EXISTING_FAMILIES].flatMap(group => group.children.map(item => item.href)));
    for (const path of ["/ai-academy", "/steam-curriculum", "/polyglot", "/english-placement", "/skateboard-academy", "/worldschool", "/athletics", "/schedule-visit", "/new-family", "/parent-stories", "/apply", "/enrollment", "/apply#scholarships", "/portal", "/about", "/academy-data", "/media", "/merch", "/blog", "/careers", "/international-coach-training", "/contact"]) expect(paths.has(path), path).toBe(true);
    expect([...paths].join(" ")).not.toMatch(/gap-year|\/admin|\/cms|dallas/i);
  });
});

describe("public overlay slot", () => {
  it("closes chat when navigation opens and ignores stale cleanup", () => {
    const chatClose = vi.fn(); const navClose = vi.fn();
    claimPublicOverlay("chat", chatClose); expect(getPublicOverlay()).toBe("chat");
    claimPublicOverlay("navigation", navClose); expect(chatClose).toHaveBeenCalledOnce();
    releasePublicOverlay("chat"); expect(getPublicOverlay()).toBe("navigation");
    releasePublicOverlay("navigation"); expect(getPublicOverlay()).toBeNull();
  });
  it("closes navigation when chat opens and does not close a same-owner update", () => {
    const close = vi.fn(); claimPublicOverlay("navigation", close);
    claimPublicOverlay("navigation", close); expect(close).not.toHaveBeenCalled();
    claimPublicOverlay("chat", vi.fn()); expect(close).toHaveBeenCalledOnce();
  });
  it("recognizes existing open Radix, native and modal surfaces without treating chat as a dialog", () => {
    const querySelector = vi.fn().mockReturnValue({});
    expect(hasPublicBlockingDialog({ querySelector })).toBe(true);
    expect(querySelector).toHaveBeenCalledWith(expect.stringContaining('dialog[open]'));
    expect(querySelector.mock.calls[0][0]).toContain('[role="dialog"][data-state="open"]');
    querySelector.mockReturnValue(null); expect(hasPublicBlockingDialog({ querySelector })).toBe(false);
  });
});
