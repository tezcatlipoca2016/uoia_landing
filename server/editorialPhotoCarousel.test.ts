import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import EditorialPhotoCarousel, { type EditorialPhotoSlide } from "../client/src/components/EditorialPhotoCarousel";
import CommunitySlideshow from "../client/src/components/CommunitySlideshow";
const source = readFileSync(resolve(process.cwd(), "client/src/components/EditorialPhotoCarousel.tsx"), "utf8");
const css = readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8");
const slides: EditorialPhotoSlide[] = [{ src: "/manus-storage/example.webp", alt: "Whole community photograph", altEs: "Fotografía completa de la comunidad", source: "https://www.instagram.com/uone.international.academy/p/example/", en: { title: "Community learning", body: "An authentic school moment." }, es: { title: "Aprendizaje comunitario", body: "Un momento auténtico de la escuela." } }];
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("editorial homepage photo system", () => {
  it.each([false, true])("renders native captions, alt text and keyboard guidance (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(EditorialPhotoCarousel, { slides, isSpanish, label: "Gallery", id: "gallery-example", priority: true }));
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain('aria-describedby="gallery-example-instructions"');
    expect(html).toContain(isSpanish ? "Aprendizaje comunitario" : "Community learning");
    expect(html).toContain(isSpanish ? "Fotografía completa de la comunidad" : "Whole community photograph");
    expect(html).toContain(isSpanish ? "teclas de flecha" : "arrow keys");
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).toContain(isSpanish ? "Ver publicación original" : "View original post");
    expect(html).toContain('fetchPriority="high"');
  });
  it("retains the original community lead and eleven individual thumbnail buttons", () => {
    const html = renderToStaticMarkup(React.createElement(CommunitySlideshow, { isSpanish: false }));
    expect(html).toContain("WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg");
    expect(html.match(/aria-label="Go to photo \d+"/g)).toHaveLength(11);
    expect(html.match(/aria-roledescription="slide"/g)).toHaveLength(11);
    expect(html.match(/aria-label="\d+ of 11" aria-hidden="true"/g)).toHaveLength(10);
    expect(html).toContain('id="community-gallery"');
  });
  it("uses the installed drag engine rather than one-dimensional touch-end heuristics", () => {
    expect(source).toContain('from "embla-carousel-react"');
    expect(source).toContain('touch-pan-y');
    expect(source).toContain('pointerDown');
    expect(source).toContain('pointerUp');
    expect(source).toContain('event.key === "ArrowLeft"');
    expect(source).toContain('event.key === "Home"');
  });
  it("keeps manual pause separate from hover and guards automatic motion", () => {
    expect(source).toContain('setManualPaused(current => !current)');
    expect(source).toContain('onMouseLeave={() => setHovered(false)}');
    expect(source).not.toContain('onMouseLeave={() => setManualPaused(false)}');
    expect(source).toContain('(!focused || resumeWhileFocused)');
    expect(source).toContain('setResumeWhileFocused(manualPaused)');
    for (const guard of ['!manualPaused', '!hovered', '!focused', '!dragging', 'inView', 'pageVisible', '!reducedMotion', '!saveData', '!open', 'loaded[active.src]', '!failed[active.src]']) expect(source).toContain(guard);
    expect(source).toContain('cancelAnimationFrame(frame)');
    expect(source).toContain('query.addEventListener("change", update)');
    expect(source).toContain('observer.disconnect()');
  });
  it("preserves whole photos with independent captions and accessible zoom/focus restoration", () => {
    expect(css).toMatch(/\.editorial-gallery-photo \{[^}]*object-fit: contain/);
    expect(css).toMatch(/\.editorial-gallery-full-photo \{[^}]*object-fit: contain/);
    expect(source).toContain('DialogTitle');
    expect(source).toContain('DialogDescription');
    expect(source).toContain('expandRef.current?.focus()');
    expect(source).toContain('editorial-gallery-error');
    expect(source).toContain('editorial-gallery-source-slot');
    expect(css).toContain('prefers-reduced-motion: no-preference');
    expect(css).toContain('body:has(.editorial-gallery-dialog) [data-slot="dialog-overlay"]');
    expect(css).toContain('animation: none !important');
  });
});
