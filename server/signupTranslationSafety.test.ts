import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const appSource = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");
const applySource = readFileSync(resolve(root, "client/src/pages/Apply.tsx"), "utf8");
const languageSource = readFileSync(resolve(root, "client/src/contexts/LanguageContext.tsx"), "utf8");
const errorBoundarySource = readFileSync(resolve(root, "client/src/components/ErrorBoundary.tsx"), "utf8");
const domGuardSource = readFileSync(resolve(root, "client/src/components/TranslationDomGuard.tsx"), "utf8");

describe("signup translation safety", () => {
  it("does not mount the Google translation bridge on public enrollment or visit forms", () => {
    expect(appSource).toContain('const isSignupRoute = location.startsWith("/apply") || location.startsWith("/admissions") || location.startsWith("/schedule-visit")');
    expect(appSource).toContain('!isPrivateRoute && !isCampaignRoute && !isSignupRoute');
  });

  it("marks the admission form as a native, non-translatable React surface", () => {
    expect(applySource).toContain('className="notranslate min-h-screen bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900"');
    expect(applySource).toContain('translate="no"');
    expect(applySource).toContain('data-translation-safe-form="admissions"');
  });

  it("keeps the language control native on signup routes and clears the translator cookie", () => {
    expect(languageSource).toContain('const isSignupRoute = window.location.pathname.startsWith("/apply") || window.location.pathname.startsWith("/admissions") || window.location.pathname.startsWith("/schedule-visit")');
    expect(languageSource).toContain('document.cookie = "googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax"');
    expect(languageSource).toContain('setLanguage(lang);');
  });

  it("safely ignores only a removeChild call after an external translator moved the node", () => {
    expect(appSource).toContain('import TranslationDomGuard from "./components/TranslationDomGuard"');
    expect(appSource).toContain("<TranslationDomGuard />");
    expect(domGuardSource).toContain("const nativeRemoveChild = Node.prototype.removeChild;");
    expect(domGuardSource).toContain("const nativeInsertBefore = Node.prototype.insertBefore;");
    expect(domGuardSource).toContain("const nativeReplaceChild = Node.prototype.replaceChild;");
    expect(domGuardSource).toContain("if (child.parentNode !== this) return child;");
    expect(domGuardSource).toContain("if (referenceChild && referenceChild.parentNode !== this)");
    expect(domGuardSource).toContain("return nativeRemoveChild.call(this, child) as T;");
  });

  it("shows families a safe recovery message instead of technical stack traces", () => {
    expect(errorBoundarySource).toContain("Your information was not submitted.");
    expect(errorBoundarySource).toContain("Tu información no se envió.");
    expect(errorBoundarySource).not.toContain("this.state.error?.stack");
  });
});
