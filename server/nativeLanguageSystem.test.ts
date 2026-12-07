import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NAV_LINKS, EXISTING_FAMILIES } from "../client/src/components/NavBar";
import LanguageSwitcher from "../client/src/components/LanguageSwitcher";
import { navigationLabel, navigationDescription, navigationSpanishLabels, navigationSpanishDescriptions } from "../client/src/lib/navigationLocalization";
import { localizeStaticCopy, nativeSpanishCopy } from "../client/src/lib/nativeStaticCopy";
import { readOptionalStorage, writeOptionalStorage } from "../client/src/lib/optionalBrowserStorage";

const state = vi.hoisted(() => ({ language: "en" as "en" | "es", switchLanguage: vi.fn() }));
vi.mock("../client/src/contexts/LanguageContext", () => ({ useLanguage: () => state }));
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
beforeEach(() => { vi.stubGlobal("React", React); state.language = "en"; });
afterEach(() => vi.unstubAllGlobals());

describe("professional native EN/ES language system", () => {
  it.each(["en", "es"] as const)("shows accessible full language names and selected state in %s", language => {
    state.language = language;
    const html = renderToStaticMarkup(React.createElement(LanguageSwitcher));
    expect(html).toContain('data-language-selector="native"');
    expect(html).toContain('role="group"');
    expect(html).toContain('translate="no"');
    expect(html).toMatch(/lang="en" aria-pressed="(?:true|false)"/);
    expect(html).toMatch(new RegExp(`lang="${language}" aria-pressed="true"`));
    expect(html).toContain("English");
    expect(html).toContain("Español");
    expect(html.match(/type="button"/g)).toHaveLength(2);
    expect(html).not.toMatch(/<script|<iframe|google|🇺🇸|🇲🇽/);
  });

  it("covers every current navigation label and description in native Spanish", () => {
    const items = [...NAV_LINKS, EXISTING_FAMILIES].flatMap(item => [item, ...("children" in item ? item.children ?? [] : [])]);
    for (const item of items) {
      expect(navigationLabel(item, "en")).toBe(item.label);
      const expectedLabel = ("labelEs" in item ? item.labelEs : undefined) ?? navigationSpanishLabels[item.label];
      expect(expectedLabel, item.label).toBeTruthy();
      const spanish = navigationLabel(item, "es");
      expect(spanish).toBe(expectedLabel);
      if ("desc" in item && item.desc) {
        expect(navigationDescription(item, "en")).toBe(item.desc);
        const expectedDescription = ("descEs" in item ? item.descEs : undefined) ?? navigationSpanishDescriptions[item.desc];
        expect(expectedDescription, item.desc).toBeTruthy();
        expect(navigationDescription(item, "es")).toBe(expectedDescription);
      }
    }
    expect(navigationSpanishLabels.Athletics).not.toBe("Atletismo");
    expect(source("client/src/components/CompanyChat.tsx")).not.toContain("uoia-guide-esl-welcome-dismissed");
  });

  it("removes the Google widget and all site-provided translation requests globally", () => {
    expect(existsSync(resolve(process.cwd(), "client/src/components/SiteTranslationBridge.tsx"))).toBe(false);
    for (const path of ["client/src/App.tsx", "client/src/components/NavBar.tsx", "client/src/components/LanguageSwitcher.tsx", "client/src/components/NavigationLanguageToggle.tsx", "client/src/contexts/LanguageContext.tsx", "client/src/lib/nativeStaticCopy.ts"]) {
      expect(source(path)).not.toMatch(/translate\.google|translate_a\/element|google\.translate|TranslateElement|location\.(?:reload|assign|replace)|key=\{language\}/);
    }
    expect(source("client/src/components/NavBar.tsx").match(/<LanguageSwitcher variant="navigation" \/>/g)).toHaveLength(2);
  });

  it.each([
    [undefined, "en"],
    [{ localStorage: { getItem: () => "es" }, navigator: { language: "en-US" } }, "es"],
    [{ localStorage: { getItem: () => "en" }, navigator: { language: "es-MX" } }, "en"],
    [{ localStorage: { getItem: () => { throw new Error("storage denied"); } }, navigator: { language: "es-MX" } }, "es"],
    [{ localStorage: { getItem: () => "invalid" }, navigator: { language: "en-US" } }, "en"],
  ])("initializes safely for SSR, stored preferences and denied storage", async (browser, expected) => {
    const actual = await vi.importActual<typeof import("../client/src/contexts/LanguageContext")>("../client/src/contexts/LanguageContext");
    if (browser) vi.stubGlobal("window", browser); else vi.stubGlobal("window", undefined);
    function Probe() { return React.createElement("span", {}, actual.useLanguage().language); }
    const html = renderToStaticMarkup(React.createElement(actual.LanguageProvider, { children: React.createElement(Probe) }));
    expect(html).toBe(`<span>${expected}</span>`);
  });

  it("only expires the retired translator preference and preserves session boundaries", () => {
    const context = source("client/src/contexts/LanguageContext.tsx");
    expect(context.match(/document\.cookie\s*=/g)).toHaveLength(1);
    expect(context).toContain("googtrans=; path=/; expires=");
    expect(context).not.toMatch(/SESSION_COOKIE|STAFF_COOKIE|ENROLLMENT_COOKIE|school_code\s*=/);
    expect(context).toContain('localStorage.setItem("uoia_language", language)');
    expect(context).toContain('setLanguageState(lang);');
    expect(source("client/src/App.tsx")).toContain("<TranslationDomGuard />");
  });
});

describe("static form copy is not a private-content translator", () => {
  it("keeps English verbatim, preserves whitespace, and translates only exact known static strings", () => {
    expect(localizeStaticCopy("  Student Name ", "en")).toBe("  Student Name ");
    expect(localizeStaticCopy("  Student Name ", "es")).toBe("  Nombre del estudiante ");
    for (const value of ["Example Parent", "parent@example.invalid", "My child's confidential story", "UNI-PRIVATE-ID", "toString", "__proto__"]) {
      expect(localizeStaticCopy(value, "es")).toBe(value);
    }
    expect(localizeStaticCopy(undefined, "es")).toBe("");
  });

  it("uses native public program display copy without changing program IDs or selected values", () => {
    expect(localizeStaticCopy("USA Residency Program", "es")).toBe("Programa de residencia en Estados Unidos");
    expect(localizeStaticCopy("Online Academy · 4 Hours Daily", "es")).toBe("Academia en línea · 4 horas al día");
    expect(localizeStaticCopy("A new independently authored program", "es")).toBe("A new independently authored program");
    const apply = source("client/src/pages/Apply.tsx");
    expect(apply).toContain("nativeCopy(prog.name)");
    expect(apply).toContain('nativeCopy(prog.description ?? "")');
    // All public name displays remain localized; the number of review surfaces may grow.
    expect(apply).toMatch(/nativeCopy\(selectedProgram\??\.name/);
    expect(apply).not.toMatch(/>\s*\{selectedProgram\??\.name\}/);
    expect(apply).toContain("setSelectedProgramId(prog.id)");
    expect(apply).toContain("selectedProgramId === prog.id");
    expect(apply).not.toMatch(/nativeCopy\((?:prog.id|selectedProgram.id|form\.)/);
  });

  it("retains numeric facts, currencies and file format/size rules in all fixed translations", () => {
    const numbers = (value: string) => (value.match(/\d+(?:[,.]\d+)*/g) ?? []).sort();
    for (const [english, spanish] of Object.entries(nativeSpanishCopy)) {
      expect(numbers(spanish), english).toEqual(numbers(english));
      for (const unit of ["USD", "MXN", "EUR", "GBP", "MB", "PDF", "JPG", "PNG"]) {
        if (new RegExp(`\\b${unit}\\b`).test(english)) expect(spanish, english).toContain(unit);
      }
    }
  });

  it("localizes admissions, tour, contact and payment UI through context without resetting forms", () => {
    for (const page of ["Apply", "ScheduleVisit", "Contact", "PaymentSuccess", "NotFound"]) {
      const text = source(`client/src/pages/${page}.tsx`);
      expect(text).toContain("useNativeStaticCopy");
      expect(text).toContain("nativeCopy(");
      expect(text).not.toMatch(/key=\{language\}|key=\{isSpanish\}|google\.translate|translate\.google/);
    }
    const apply = source("client/src/pages/Apply.tsx");
    expect(apply).toContain('data-translation-safe-form="admissions"');
    expect(apply).toContain('value={form.parentEmail}');
    expect(apply).not.toContain('value={nativeCopy(form.');
    const visit = source("client/src/pages/ScheduleVisit.tsx");
    expect(visit).toMatch(/submitVisit\.mutate\(\{\s*\.\.\.form,[\s\S]*?preferredLanguage:\s*language\s*\}\)/);
    expect(visit.indexOf("validateVisitRequest(form)")).toBeLessThan(visit.indexOf("submitVisit.mutate("));
    expect(visit).not.toMatch(/nativeCopy\(form\./);
    expect(visit).toContain('value={form.email}');
    expect(visit).toContain('nativeCopy(vt.label)');
    const careers = source("client/src/pages/Careers.tsx");
    expect(careers).toContain('language: lang, switchLanguage: setLang');
    expect(careers).not.toContain('useState<Lang>');
  });
});

describe("blocked optional storage does not interrupt native language pages", () => {
  it("is safe without a browser", () => {
    vi.stubGlobal("window", undefined);
    expect(readOptionalStorage("preference")).toBeNull();
    expect(writeOptionalStorage("preference", "es")).toBe(false);
  });

  it("is safe when the localStorage getter throws", () => {
    vi.stubGlobal("window", { get localStorage() { throw new Error("SecurityError"); } });
    expect(readOptionalStorage("preference")).toBeNull();
    expect(writeOptionalStorage("preference", "es")).toBe(false);
  });

  it("is safe when storage read or write methods throw", () => {
    vi.stubGlobal("window", { localStorage: { getItem: () => { throw new Error("Denied"); }, setItem: () => { throw new Error("QuotaExceeded"); } } });
    expect(readOptionalStorage("preference")).toBeNull();
    expect(writeOptionalStorage("preference", "es")).toBe(false);
  });

  it("preserves existing preferences and cache behavior when storage is available", () => {
    const cache = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => cache.get(key) ?? null, setItem: (key: string, value: string) => cache.set(key, value) } });
    expect(writeOptionalStorage("preference", "es")).toBe(true);
    expect(readOptionalStorage("preference")).toBe("es");
    for (const path of ["client/src/_core/hooks/useAuth.ts", "client/src/components/NewsletterPopup.tsx"]) {
      expect(source(path)).toContain("writeOptionalStorage(");
      expect(source(path)).not.toContain("localStorage.setItem(");
    }
  });
});
