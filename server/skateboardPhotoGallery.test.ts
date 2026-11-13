import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import SkateboardPhotoGallery from "../client/src/components/SkateboardPhotoGallery";

// A deterministic 16-item fixture tests presentation only, not real-photo provenance.
// The parent owns approving original photos, captions, and neutral storage filenames.
const photos = vi.hoisted(() => Array.from({ length: 16 }, (_, index) => ({
  src: `/manus-storage/skate-class-${String(index + 1).padStart(2, "0")}.webp`,
  captionEn: `Group skateboard practice — photo ${index + 1}.`,
  captionEs: `Práctica grupal de skateboard — fotografía ${index + 1}.`,
  altEn: `A group practicing skateboard skills during class, photo ${index + 1}.`,
  altEs: `Un grupo practicando habilidades de skateboard en clase, fotografía ${index + 1}.`,
  width: index % 2 ? 900 : 1600,
  height: index % 2 ? 1200 : 900,
})));
vi.mock("../client/src/lib/skateboardAcademy", () => ({ skateboardPhotos: photos }));

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const renderGallery = (isSpanish: boolean) => renderToStaticMarkup(React.createElement(SkateboardPhotoGallery, { isSpanish }));
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const source = readFileSync(resolve(process.cwd(), "client/src/components/SkateboardPhotoGallery.tsx"), "utf8");

for (const isSpanish of [false, true]) {
  describe(`Skateboard photo gallery native ${isSpanish ? "es" : "en"}`, () => {
    it("SSR-renders protected native copy with the required section and heading anchors", () => {
      const html = renderGallery(isSpanish);
      expect(html).toContain('id="skateboard-gallery"');
      expect(html).toContain('aria-labelledby="skateboard-gallery-heading"');
      expect(html).toContain('id="skateboard-gallery-heading"');
      expect(html).toContain(`lang="${isSpanish ? "es" : "en"}"`);
      expect(html).toContain('translate="no"');
      expect(html).toContain("notranslate");
      expect(text(html)).toContain(isSpanish ? "Clases reales. Comunidad real." : "Real classes. Real community.");
      expect(text(html)).not.toContain(isSpanish ? "Real classes. Real community." : "Clases reales. Comunidad real.");
    });

    it("shows only the first nine original-frame photographs with native captions and alt text", () => {
      const html = renderGallery(isSpanish);
      expect(html.match(/<figure\b/g)).toHaveLength(9);
      expect(html.match(/<img\b/g)).toHaveLength(9);
      for (const photo of photos.slice(0, 9)) {
        expect(html).toContain(`src="${photo.src}"`);
        expect(html).toContain(isSpanish ? photo.captionEs : photo.captionEn);
        expect(html).toContain(`alt="${isSpanish ? photo.altEs : photo.altEn}"`);
        expect(html).toContain(`width="${photo.width}" height="${photo.height}"`);
      }
      for (const photo of photos.slice(9)) {
        expect(html).not.toContain(`src="${photo.src}"`);
        expect(html).not.toContain(isSpanish ? photo.captionEs : photo.captionEn);
      }
      expect(html.match(/loading="lazy"/g)).toHaveLength(9);
      expect(html.match(/decoding="async"/g)).toHaveLength(9);
      expect(html.match(/object-contain/g)).toHaveLength(9);
      expect(html).toContain("h-auto w-full");
      expect(html).toContain("columns-1");
      expect(html).toContain("sm:columns-2 lg:columns-3");
      expect(html).toContain("break-inside-avoid");
      expect(html).not.toMatch(/object-cover|aspect-\[/);
    });

    it("provides keyboard-reachable named photo buttons and a collapsed View more control", () => {
      const html = renderGallery(isSpanish);
      expect(html.match(/<button\b/g)).toHaveLength(10);
      expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(9);
      expect(html.match(/type="button"/g)).toHaveLength(10);
      expect(html).toContain(`aria-label="${isSpanish ? "Abrir fotografía" : "Open photo"} 1: ${isSpanish ? photos[0].captionEs : photos[0].captionEn}"`);
      expect(html).toContain('aria-expanded="false"');
      expect(html).toContain('aria-controls="skateboard-gallery-photos"');
      expect(html).toContain('id="skateboard-gallery-photos"');
      expect(text(html)).toContain(isSpanish ? "Ver más" : "View more");
      expect(html).toContain("focus-visible:ring-2");
      expect(html).not.toMatch(/tabindex="-1"|role="dialog"/);
    });

    it("visibly discloses real user-provided photographs, not AI placeholders, without invented claims", () => {
      const html = renderGallery(isSpanish);
      const body = text(html);
      expect(html).toContain('aria-describedby="skateboard-gallery-disclosure"');
      expect(body).toContain(isSpanish ? "Momentos originales de nuestras clases" : "Original moments from our classes");
      expect(body).toContain(isSpanish ? "acompañamiento real del coach" : "real coaching support");
      expect(body).not.toMatch(/user-provided|AI-generated|generadas con IA|marcadores de posición|provided by the user/i);
      expect(body).not.toMatch(/champion|medals?|guaranteed|award-winning|testimonials?|campeon|campeón|medallas?|garantizad|testimonios?|\bgrades?\b|\b(roster|edades?|años|years old)\b|\b\d{7,}\b/i);
      expect(html).not.toMatch(/<blockquote\b|<form\b|<iframe\b|<video\b|(?:src|href)="https?:\/\//i);
    });
  });
}

describe("manual full-size lightbox safeguards", () => {
  it("uses the parent catalog, native portal language, and manual expansion without external fallbacks", () => {
    expect(source).toContain('import { skateboardPhotos } from "@/lib/skateboardAcademy"');
    expect(source).toContain("expanded ? skateboardPhotos : skateboardPhotos.slice(0, 9)");
    expect(source).toContain("setExpanded(value => !value)");
    expect(source).toContain('showCloseButton={false} lang={language} translate="no"');
    expect(source).not.toMatch(/https?:\/\/|WhatsApp|\+\d{7,}|setInterval|setTimeout|autoplay|object-cover|aspect-\[|useEffect|useLanguage|window\.|document\./i);
  });

  it("provides arrows, count, caption, localized close, focus return, and dialog-scoped keyboard controls", () => {
    expect(source).toContain("<DialogContent");
    expect(source).toContain("<DialogTitle aria-live=\"polite\"");
    expect(source).toContain("{copy.of} {skateboardPhotos.length}");
    expect(source).toContain("<DialogDescription");
    expect(source).toContain("photo.captionEs : photo.captionEn");
    expect(source).toContain("<DialogClose asChild>");
    expect(source).toContain("{copy.close}");
    expect(source).toContain('close: "Cerrar"');
    expect(source).toContain('previous: "Previous photo"');
    expect(source).toContain('next: "Fotografía siguiente"');
    expect(source).toContain("onClick={() => move(-1)}");
    expect(source).toContain("onClick={() => move(1)}");
    expect(source).toContain('event.key === "ArrowLeft" || event.key === "ArrowRight"');
    expect(source).toContain('move(event.key === "ArrowLeft" ? -1 : 1)');
    expect(source).toContain("event.preventDefault()");
    expect(source).toContain("event.nativeEvent.isComposing");
    expect(source).toContain("onCloseAutoFocus=");
    expect(source).toContain("opener.current?.focus()");
    expect(source).toContain("(index + direction + skateboardPhotos.length) % skateboardPhotos.length");
    expect(source).toContain('max-w-full object-contain');
  });
});
