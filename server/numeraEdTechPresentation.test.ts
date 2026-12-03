import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { NumeraQuestsFeature } from "../client/src/pages/LearningSoftware";
import { edTechTools } from "../client/src/lib/edTechTools";
import { EDTECH_LICENSE_CATALOG } from "../shared/edTechLicenseCatalog";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("Numera on the EdTech page", () => {
  it.each([false, true])(
    "renders the exact owner-supplied quests URL with native copy (Spanish=%s)",
    isSpanish => {
      const html = renderToStaticMarkup(
        React.createElement(NumeraQuestsFeature, { isSpanish })
      );
      expect(html).toContain('id="numera-quests"');
      expect(html).toContain('aria-labelledby="numera-quests-title"');
      expect(html).toContain(
        `lang="${isSpanish ? "es" : "en"}" translate="no"`
      );
      expect(html).toContain("Numera");
      expect(html).toContain("Cities of Wisdom");
      expect(html).toContain(
        'src="/manus-storage/public/numera-official-mark_cc19403a.svg"'
      );
      expect(html).toContain('width="64" height="64"');
      expect(html).toContain(
        'href="https://numera-aznmvqt4.manus.space/quests"'
      );
      expect(html).toContain('target="_blank" rel="noopener noreferrer"');
      expect(html).toContain(
        isSpanish ? "Abrir misiones de matemáticas" : "Open Math Quests"
      );
      expect(html).toContain(isSpanish ? "tu docente" : "your teacher");
      expect(html).not.toMatch(
        /<iframe|5150|#ticket=|checkout|Stripe|license-numera|data-license-plan|paid=true/
      );
    }
  );
  it("is prominent on the existing EdTech page but does not invent a paid product or school entitlement", () => {
    const source = readFileSync(
      resolve(process.cwd(), "client/src/pages/LearningSoftware.tsx"),
      "utf8"
    );
    expect(source).toContain("<NumeraQuestsFeature isSpanish={isSpanish} />");
    expect(source.indexOf("<NumeraQuestsFeature")).toBeLessThan(
      source.indexOf('id="license-plans-title"')
    );
    expect(edTechTools.map(tool => tool.id)).toEqual([
      "typebridge",
      "starnetquest",
      "amoxcalli",
    ]);
    expect(Object.keys(EDTECH_LICENSE_CATALOG)).toEqual([
      "typebridge",
      "starnetquest",
      "amoxcalli",
      "bundle",
    ]);
    expect(source).not.toContain("Three tools our students use");
    expect(source).not.toContain(
      "Tres herramientas que usan nuestros estudiantes"
    );
  });
});
