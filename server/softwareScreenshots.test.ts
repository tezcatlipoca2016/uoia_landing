import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

// Storage fixtures keep these regressions independent of capture/upload timing.
vi.mock("../client/src/lib/softwareScreenshots", async importOriginal => {
  const actual =
    await importOriginal<
      typeof import("../client/src/lib/softwareScreenshots")
    >();
  return {
    ...actual,
    softwareScreenshots: Object.fromEntries(
      Object.entries(actual.softwareScreenshots).map(([id, screenshot]) => [
        id,
        { ...screenshot, url: `/manus-storage/public/test-${id}-capture.png` },
      ])
    ),
  };
});

// Radix portals intentionally do not render in node SSR. Capture their props so
// the dialog's localized body can also be checked without a DOM dependency.
vi.mock("@/components/ui/dialog", async importOriginal => {
  const actual =
    await importOriginal<typeof import("../client/src/components/ui/dialog")>();
  return { ...actual, DialogContent: vi.fn(() => null) };
});

import SoftwareScreenshotPreview from "../client/src/components/SoftwareScreenshotPreview";
import EdTechToolsFeature from "../client/src/components/EdTechToolsFeature";
import { LearningToolsDirectory } from "../client/src/pages/LearningSoftware";
import { Dialog, DialogContent } from "../client/src/components/ui/dialog";
import { edTechTools } from "../client/src/lib/edTechTools";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import {
  softwareScreenshots,
  type SoftwareScreenshot,
  type SoftwareScreenshotId,
} from "../client/src/lib/softwareScreenshots";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => vi.clearAllMocks());

const render = (element: React.ReactElement) =>
  renderToStaticMarkup(
    React.createElement(Router, { ssrPath: "/learning-software" }, element)
  );
const cardById = (html: string, id: string) =>
  html.match(
    new RegExp(`<article[^>]+data-learning-tool="${id}"[\\s\\S]*?</article>`)
  )?.[0] ?? "";
const anchorTags = (html: string) =>
  [...html.matchAll(/<a[^>]+href="https:[^>]+>/g)].map(match => match[0]);

function dialogProps() {
  return vi
    .mocked(DialogContent)
    .mock.calls.at(-1)?.[0] as React.ComponentProps<typeof DialogContent>;
}

function renderDialogBody() {
  return renderToStaticMarkup(
    React.createElement(Dialog, null, dialogProps().children)
  );
}

describe("real-software screenshot previews", () => {
  it("limits the manifest to the three supported tools with native bilingual metadata", () => {
    expect(Object.keys(softwareScreenshots)).toEqual([
      "typebridge",
      "starnetquest",
      "amoxcalli",
    ]);
    for (const screenshot of Object.values(softwareScreenshots)) {
      for (const language of ["en", "es"] as const) {
        expect(screenshot.name[language]).toBeTruthy();
        expect(screenshot.alt[language]).toBeTruthy();
        expect(screenshot.caption[language]).toBeTruthy();
      }
    }
  });

  it.each([false, true])(
    "renders accessible equal-ratio, uncropped SSR previews (Spanish=%s)",
    isSpanish => {
      const language = isSpanish ? "es" : "en";
      for (const tool of edTechTools) {
        const screenshot = softwareScreenshots[tool.id];
        const html = render(
          React.createElement(SoftwareScreenshotPreview, {
            toolId: tool.id,
            isSpanish,
          })
        );
        expect(html).toContain(`data-software-screenshot="${tool.id}"`);
        expect(html).toContain(`lang="${language}" translate="no"`);
        expect(html).toContain(`src="${screenshot.url}"`);
        expect(html).toContain(`alt="${screenshot.alt[language]}"`);
        expect(html).toContain('aria-haspopup="dialog"');
        expect(html).toContain('aria-expanded="false"');
        expect(html).toContain(
          `aria-label="${isSpanish ? "Ver en pantalla completa" : "View full screen"}: ${screenshot.name[language]}"`
        );
        expect(html).toContain(
          isSpanish ? "Vista del software" : "Software preview"
        );
        expect(html).toContain("aspect-[6/5]");
        expect(html).toContain("<figcaption");
        expect(html).toContain(screenshot.caption[language]);
        expect(html).toContain('class="block h-full w-full object-contain"');
        expect(html).toContain('loading="lazy" decoding="async"');
        expect(html).not.toContain("object-cover");
        expect(html).not.toContain("<iframe");
      }
    }
  );

  it.each([false, true])(
    "provides a fullscreen localized dialog, heading, caption, close control and exact original link (Spanish=%s)",
    isSpanish => {
      const language = isSpanish ? "es" : "en";
      for (const tool of edTechTools) {
        render(
          React.createElement(SoftwareScreenshotPreview, {
            toolId: tool.id,
            isSpanish,
          })
        );
        const props = dialogProps();
        expect(props.lang).toBe(language);
        expect(props.translate).toBe("no");
        expect(props.showCloseButton).toBe(false);
        for (const className of [
          "h-dvh",
          "w-screen",
          "max-w-none",
          "sm:max-w-none",
          "rounded-none",
          "overflow-y-auto",
        ]) {
          expect(props.className?.split(" ")).toContain(className);
        }
        const html = renderDialogBody();
        const screenshot = softwareScreenshots[tool.id];
        expect(html).toContain('data-slot="dialog-title"');
        expect(html).toContain(
          isSpanish
            ? `Conoce ${screenshot.name.es} por dentro`
            : `Inside ${screenshot.name.en}`
        );
        expect(html).toContain('data-slot="dialog-description"');
        expect(html).toContain(screenshot.caption[language]);
        expect(html).toContain(
          isSpanish ? "Cerrar vista previa" : "Close preview"
        );
        expect(html).toContain(
          isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab"
        );
        expect(html).toContain("object-contain");
        expect(html).not.toContain("object-cover");
        expect(anchorTags(html)).toEqual([
          expect.stringContaining(`href="${tool.url}"`),
        ]);
        expect(anchorTags(html)[0]).toContain('target="_blank"');
        expect(anchorTags(html)[0]).toContain('rel="noopener noreferrer"');
      }
    }
  );

  it("renders nothing for unsupported resources or a capture that has not been uploaded", () => {
    // The floating chat launcher sat above the full-screen preview and covered
    // its tool link, so it must be hidden whenever any dialog is open.
    const css = readFileSync(resolve(__dirname, "../client/src/index.css"), "utf8");
    const chat = readFileSync(
      resolve(__dirname, "../client/src/components/CompanyChat.tsx"),
      "utf8"
    );
    expect(chat.match(/data-company-chat/g)).toHaveLength(2);
    expect(css).toContain(
      'body:has([data-slot="dialog-content"]) [data-company-chat]'
    );
    expect(css).toMatch(
      /body:has\(\[data-slot="dialog-content"\]\) \[data-company-chat\] \{\s*display: none;/
    );

    for (const toolId of [
      "numera-quests",
      "uni-forex",
      "uni1-stars-fc",
      "unknown",
      "toString",
    ]) {
      expect(
        render(
          React.createElement(SoftwareScreenshotPreview, {
            toolId,
            isSpanish: false,
          })
        )
      ).toBe("");
    }
    const fixtures = softwareScreenshots as Record<
      SoftwareScreenshotId,
      SoftwareScreenshot
    >;
    const original = fixtures.typebridge;
    try {
      fixtures.typebridge = { ...original, url: "" };
      expect(
        render(
          React.createElement(SoftwareScreenshotPreview, {
            toolId: "typebridge",
            isSpanish: true,
          })
        )
      ).toBe("");
      expect(vi.mocked(DialogContent)).not.toHaveBeenCalled();
    } finally {
      fixtures.typebridge = original;
    }
  });

  it.each([false, true])(
    "places all three homepage previews before logos while preserving links and school access (Spanish=%s)",
    isSpanish => {
      const html = render(
        React.createElement(EdTechToolsFeature, { isSpanish })
      );
      expect(html.match(/<article/g)).toHaveLength(3);
      expect(html.match(/data-software-screenshot=/g)).toHaveLength(3);
      const articles = html.match(/<article[\s\S]*?<\/article>/g) ?? [];
      edTechTools.forEach((tool, index) => {
        const card = articles[index];
        expect(
          card.indexOf(`data-software-screenshot="${tool.id}"`)
        ).toBeLessThan(card.indexOf(`src="${tool.logo}"`));
        expect(card).toContain(`href="${tool.url}"`);
        expect(card).toContain(tool.description[isSpanish ? "es" : "en"]);
      });
      expect(html).toContain('href="/learning-software"');
      expect(html).toContain('href="/student-software"');
      expect(html).toContain(
        isSpanish ? "acceso incluido, sin pagar" : "included access, no payment"
      );
      for (const anchor of anchorTags(html)) {
        expect(anchor).toContain('target="_blank"');
        expect(anchor).toContain('rel="noopener noreferrer"');
      }
    }
  );

  it.each([false, true])(
    "keeps six directory cards, exact links and five aligned subgrid rows with screenshots only in supported headers (Spanish=%s)",
    isSpanish => {
      const html = render(
        React.createElement(LearningToolsDirectory, { isSpanish })
      );
      expect(html.match(/data-learning-tool=/g)).toHaveLength(6);
      expect(html.match(/data-software-screenshot=/g)).toHaveLength(3);
      for (const resource of learningSoftwareDirectory) {
        const card = cardById(html, resource.id);
        expect(card).toContain("row-span-5");
        expect(card).toContain("grid-rows-subgrid");
        expect(card.match(/data-tool-section=/g)).toHaveLength(5);
        for (const section of [
          "header",
          "description",
          "details",
          "notice",
          "actions",
        ]) {
          expect(card).toContain(`data-tool-section="${section}"`);
        }
        expect(card).toContain(`href="${resource.url}"`);
        const headerStart = card.indexOf('data-tool-section="header"');
        const descriptionStart = card.indexOf(
          'data-tool-section="description"'
        );
        if (edTechTools.some(tool => tool.id === resource.id)) {
          const screenshotStart = card.indexOf(
            `data-software-screenshot="${resource.id}"`
          );
          expect(screenshotStart).toBeGreaterThan(headerStart);
          expect(screenshotStart).toBeLessThan(descriptionStart);
          expect(screenshotStart).toBeLessThan(
            card.indexOf(`id="${resource.id}-title"`)
          );
        } else {
          expect(card).not.toContain("data-software-screenshot");
        }
      }
      expect(anchorTags(html)).toHaveLength(7);
      for (const anchor of anchorTags(html)) {
        expect(anchor).toContain('target="_blank"');
        expect(anchor).toContain('rel="noopener noreferrer"');
      }
      expect(html).not.toMatch(/<iframe|data-license-plan|#ticket=/);
    }
  );
});
