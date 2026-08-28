import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("CMS shared language support", () => {
  it("uses language context for CMS navigation and staff-session controls", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/CMSLayout.tsx"), "utf8");
    expect(source).toContain('useLanguage');
    expect(source).toContain('labelKey: "cms.sidebar.dashboard"');
    expect(source).toContain('t("cms.sidebar.admissions")');
    expect(source).toContain('t("cms.access.signOut")');
  });

  it("includes matching English and Spanish CMS access messaging", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");
    expect(source).toContain('"cms.access.required": "CMS Access Required"');
    expect(source).toContain('"cms.access.required": "Se requiere acceso al CMS"');
  });
});
