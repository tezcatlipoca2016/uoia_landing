import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import AcademyBotanySection from "../client/src/components/AcademyBotanySection";
import { academyBotanyGuides } from "../shared/academyParentMaterials";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("Academy science and botany guides", () => {
  it.each([false, true])("preserves all three complete illustrated guides, Spanish source context and accessible actions (%s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(AcademyBotanySection, { isSpanish }));
    for (const guide of academyBotanyGuides) {
      expect(html).toContain(guide.url);
      expect(html).toContain(`data-botany-guide="${guide.id}"`);
      expect(html).toContain(guide.title[isSpanish ? "es" : "en"]);
    }
    expect(html).toContain("object-contain");
    expect(html).toContain('id="science-botany"');
    expect(html).toContain("Cornell Cooperative Extension");
    expect(html).not.toContain("object-cover");
    expect(html).toContain(isSpanish ? "No es un fertilizante instantáneo" : "not an instant fertilizer");
    expect(html).toContain(isSpanish ? "requieren supervisión" : "require supervision");
    expect(html).toContain(isSpanish ? "Guía original · Español" : "Original guide · Spanish");
  });
  it("keeps all guide paths in managed storage, not the repository public directory", () => {
    expect(academyBotanyGuides).toHaveLength(3);
    for (const guide of academyBotanyGuides) expect(guide.url).toMatch(/^\/manus-storage\/public\/.+\.jpeg$/);
  });
});
