import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { recentInstagramHighlights } from "../client/src/lib/recentInstagramHighlights";
import SocialMediaHub from "../client/src/components/SocialMediaHub";
import CommunitySlideshow from "../client/src/components/CommunitySlideshow";
const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const slides = source("client/src/components/CommunitySlideshow.tsx");
const social = source("client/src/components/SocialMediaHub.tsx");
const gallery = source("client/src/components/EditorialPhotoCarousel.tsx");
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("November Instagram image refresh", () => {
  it("stores three source-attributed recent public graphics in durable project storage", () => {
    expect(recentInstagramHighlights).toHaveLength(3);
    for (const item of recentInstagramHighlights) {
      expect(item.src).toMatch(/^\/manus-storage\/.+\.webp$/);
      expect(item.source).toMatch(/^https:\/\/www\.instagram\.com\/uone\.international\.academy\/p\/.+\/$/);
      expect(item.width).toBeGreaterThanOrEqual(1066);
      expect(item.height).toBeGreaterThanOrEqual(1600);
      expect(item.published).toMatch(/^2026-11-0[78]$/);
      expect(item.alt).toContain("graphic");
      expect(item.en.body).toContain("Published academy graphic");
      expect(item.es.body).toContain("Gráfico publicado por la academia");
    }
  });
  it("replaces older homepage slides without replacing the authentic lead photo or covering poster text", () => {
    expect(slides).toContain("...recentInstagramHighlights");
    expect(slides).not.toContain("WhatsAppImage2026-06-22at2.58.23PM(1)_1d27fb78.jpeg");
    expect(slides).not.toContain("uni1vday_4dbc8069.jpg");
    expect(gallery).toContain('className="editorial-gallery-photo"');
    expect(gallery).toContain('className="editorial-gallery-caption"');
    expect(gallery).toContain('href={active.source}');
    const html = renderToStaticMarkup(React.createElement(CommunitySlideshow, { isSpanish: false }));
    expect(html).toContain("WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg");
    expect(html.match(/aria-label="Go to photo \d+"/g)).toHaveLength(11);
  });
  it.each([false, true])("shows a source-linked fresh Instagram lead graphic with captions below it (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(SocialMediaHub, { isSpanish }));
    expect(html).toContain(recentInstagramHighlights[0].src);
    expect(html).toContain(`href="${recentInstagramHighlights[0].source}"`);
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).toContain(isSpanish ? "Ver publicación original" : "View original post");
    expect(html).toContain(isSpanish ? "no es un feed automático" : "not an automatically updating feed");
    expect(html).toContain("object-contain");
    expect(social).not.toContain("bg-gradient-to-t from-slate-950/90");
    expect(html).not.toContain("cdninstagram.com");
  });
});
