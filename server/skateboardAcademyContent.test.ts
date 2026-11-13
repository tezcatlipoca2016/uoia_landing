import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import SkateboardAcademy, { SkateboardAcademyContent } from "../client/src/pages/SkateboardAcademy";
import SkateboardAcademyFeature from "../client/src/components/SkateboardAcademyFeature";
import { skateboardMedia, skateboardPhotos, skateboardVideoId, skateboardVideoUrl, niikSkateUrl, skateboardInquiryUrl } from "../client/src/lib/skateboardAcademy";

const languageState = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("../client/src/contexts/LanguageContext", () => ({ useLanguage: () => languageState }));
vi.mock("../client/src/components/NavBar", () => ({ default: () => React.createElement("nav", { "aria-label": "Test navigation" }) }));
vi.mock("../client/src/components/Footer", () => ({ default: () => React.createElement("footer", null, "Test footer") }));
vi.mock("../client/src/lib/skateboardAcademy", async importOriginal => {
  const actual = await importOriginal<typeof import("../client/src/lib/skateboardAcademy")>();
  return { ...actual, skateboardMedia: {
    hero: "/test-skate-halfpipe.webp", miniRamp: "/test-skate-miniramp.webp",
    cones: "/test-skate-cones.webp", rail: "/test-skate-rail.webp", videoPoster: "/test-skate-poster.webp",
  } };
});

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const renderPage = (isSpanish: boolean) => renderToStaticMarkup(React.createElement(SkateboardAcademyContent, { isSpanish }));
const renderFeature = (isSpanish: boolean) => renderToStaticMarkup(React.createElement(SkateboardAcademyFeature, { isSpanish }));
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const pageSource = readFileSync(resolve(process.cwd(), "client/src/pages/SkateboardAcademy.tsx"), "utf8");
const featureSource = readFileSync(resolve(process.cwd(), "client/src/components/SkateboardAcademyFeature.tsx"), "utf8");

for (const isSpanish of [false, true]) {
  const language = isSpanish ? "es" : "en";
  describe(`Skateboard Academy native ${language} content`, () => {
    it("SSR-renders the pure page and feature with protected native-language wrappers", () => {
      for (const html of [renderPage(isSpanish), renderFeature(isSpanish)]) {
        expect(html).toContain(`lang="${language}"`);
        expect(html).toContain('translate="no"');
        expect(html).toContain("notranslate");
        expect(text(html)).toContain("NIIK Skate");
      }
      expect(text(renderPage(isSpanish))).toContain(isSpanish ? "Academia de skateboard." : "Skateboard Academy.");
      expect(text(renderFeature(isSpanish))).toContain(isSpanish ? "Una tabla. Nuevas posibilidades." : "One board. New possibilities.");
    });

    it("separates school-day twice-weekly training from Friday and Saturday public classes", () => {
      const body = text(renderPage(isSpanish));
      expect(body).toContain(isSpanish ? "Dos veces por semana" : "Twice weekly");
      expect(body).toContain(isSpanish ? "durante la jornada escolar" : "during the school day");
      expect(body).toContain(isSpanish ? "Viernes y sábado" : "Friday and Saturday");
      expect(body).toContain(isSpanish ? "Clases abiertas al público" : "Classes open to the public");
      expect(body).toContain(isSpanish ? "No es necesario estar inscrito en UOIA" : "Children do not need to be enrolled at UOIA");
      expect(body).toContain("Conkal");
      expect(body).toContain("Mérida");
      expect(body).toContain(isSpanish ? "Desde la primera vez" : "From first-timers");
      expect(body).toContain(isSpanish ? "ya tienen experiencia" : "more experienced riders");
    });

    it("uses the approved contact, partner and original-video destinations", () => {
      const html = renderPage(isSpanish);
      expect(html.match(new RegExp(`href="${skateboardInquiryUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "g"))).toHaveLength(2);
      expect(html).toContain('href="/#programs"');
      expect(html).toContain(`href="${niikSkateUrl}" target="_blank" rel="noopener noreferrer"`);
      expect(html).toContain('href="#skateboard-class-video"');
      expect(skateboardVideoUrl).toBe("https://www.youtube.com/shorts/tZjhqJp0oDY");
      expect(html).toContain(`href="${skateboardVideoUrl}" target="_blank" rel="noopener noreferrer"`);
    });

    it("shows one full responsive 9:16 privacy-enhanced player with controls and a descriptive title", () => {
      const html = renderPage(isSpanish);
      expect(html.match(/<iframe\b/g)).toHaveLength(1);
      expect(html).toContain(`https://www.youtube-nocookie.com/embed/${skateboardVideoId}?controls=1&amp;rel=0&amp;playsinline=1`);
      expect(html).toContain("aspect-[9/16]");
      expect(html).toContain('loading="lazy"');
      expect(html).toContain("allowFullScreen");
      expect(html).toContain(isSpanish ? 'title="Clase real de skateboard de UOIA con NIIK Skate"' : 'title="Real UOIA skateboard class with NIIK Skate"');
      expect(html).not.toMatch(/autoplay=1|youtube\.com\/embed|<video\b/i);
    });

    it("limits real-video descriptions to verified footage rather than generated obstacle illustrations", () => {
      const section = renderPage(isSpanish).match(/<section id="skateboard-class-video"[\s\S]*?<\/section>/)?.[0];
      expect(section).toBeDefined();
      expect(text(section!)).toContain(isSpanish ? "apoyo físico del instructor" : "hands-on instructor support");
      expect(text(section!)).toContain("quarter-pipe");
      expect(text(section!)).toContain(isSpanish ? "plataformas bajas de madera" : "low wooden practice platforms");
      expect(text(section!)).not.toMatch(/half-pipe|halfpipe|cones|conos|metal rail|riel/i);
    });

    it("shows original class photography with full framing and nine gallery photos before expansion", () => {
      const html = renderPage(isSpanish);
      const gallery = html.match(/<section\b[^>]*aria-labelledby="skateboard-gallery-heading"[\s\S]*?<\/section>/)?.[0];
      expect(gallery).toBeDefined();
      expect(gallery!.match(/<figure\b/g)).toHaveLength(9);
      expect(gallery!.match(/loading="lazy"/g)).toHaveLength(9);
      for (const photo of skateboardPhotos.slice(0, 9)) expect(gallery).toContain(`src="${photo.src}"`);
      expect(text(gallery!)).toContain(isSpanish ? "Clases reales. Comunidad real." : "Real classes. Real community.");
      expect(text(html)).toContain(isSpanish ? "Fotografía original de nuestras clases" : "An original photograph from our classes");
      expect(gallery!.match(/object-contain/g)).toHaveLength(9);
      expect(html).not.toContain("object-cover");
      expect(html).toContain(`src="${skateboardMedia.hero}"`);
      expect(html).toContain('loading="eager"');
      expect(html).not.toContain("AI-generated illustrative placeholders");
      expect(pageSource.indexOf("<SkateboardPhotoGallery")).toBeLessThan(pageSource.indexOf('<section id="skateboard-class-video"'));
    });

    it("qualifies March 2027 as a starting squad's preparation goal, not confirmed entry or promised results", () => {
      const body = text(renderPage(isSpanish));
      expect(body).toContain(isSpanish ? "está empezando" : "is just starting");
      expect(body).toContain(isSpanish ? "La meta es preparar al equipo" : "The goal is to prepare the team");
      expect(body).toContain(isSpanish ? "marzo de 2027" : "March 2027");
      expect(body).toContain(isSpanish ? "no una participación confirmada" : "not confirmed competition entry");
      expect(body).toContain(isSpanish ? "ni una garantía de resultados" : "or a guarantee of competition results");
    });

    it("advises protection, coach-confirmed readiness, guardian support and direct inquiries without inventing logistics", () => {
      for (const html of [renderPage(isSpanish), renderFeature(isSpanish)]) {
        const body = text(html);
        expect(body).not.toMatch(/[$€£]|\b\d+\s*(MXN|USD|pesos|years old|años)\b|\b\d{1,2}:\d{2}\b|\b(free trial|prueba gratis|book your seat|reserva tu lugar)\b/i);
        expect(html).not.toMatch(/<form\b|<blockquote\b|testimonial/i);
      }
      const body = text(renderPage(isSpanish));
      expect(body).toContain(isSpanish ? "casco, rodilleras, coderas y calzado cerrado" : "helmet, knee and elbow pads, and closed-toe shoes");
      expect(body).toContain(isSpanish ? "Confirma con el coach" : "with the coach before class");
      expect(body).toContain(isSpanish ? "Madres, padres y tutores" : "Parents and guardians");
      expect(body).toContain(isSpanish ? "horarios, precios y requisitos de equipo" : "hours, pricing and equipment requirements");
      expect(body).toContain(isSpanish ? "no des por hecho que se proporcionan tablas" : "do not assume boards or protective gear are supplied");
    });

    it("makes the reusable feature a pure public-program promotion linked to the dedicated page", () => {
      const html = renderFeature(isSpanish);
      expect(html).toContain('href="/skateboard-academy"');
      expect(html).toContain(`href="${skateboardInquiryUrl}"`);
      expect(text(html)).toContain(isSpanish ? "Clases públicas de viernes y sábado" : "Friday and Saturday public classes");
      expect(text(html)).toContain(isSpanish ? "No es necesario estar inscrito en UOIA" : "Children do not need to be enrolled at UOIA");
      expect(text(html)).toContain(isSpanish ? "durante la jornada escolar" : "during the school day");
      expect(html).toContain(`src="${skateboardMedia.miniRamp}"`);
      expect(text(html)).toContain(isSpanish ? "Fotografía original de nuestras clases" : "An original photograph from our classes");
      expect(html).toContain("object-contain");
      expect(html).not.toMatch(/<iframe|<form|<nav|<footer/i);
      expect(featureSource).not.toMatch(/useEffect|useState|useLanguage|window\.|document\./);
    });

    it("connects the default page to native language, shared navigation and footer", () => {
      languageState.language = language;
      const html = renderToStaticMarkup(React.createElement(SkateboardAcademy));
      expect(html).toContain("Test navigation");
      expect(html).toContain("Test footer");
      expect(html).toContain(`lang="${language}"`);
      expect(pageSource).toContain("useLanguage()");
      expect(pageSource).toContain("window.scrollTo({ top: 0");
    });
  });
}

describe("replaceable media catalog behavior", () => {
  it("renders informative nonbroken placeholders when parent-owned image paths are temporarily empty", () => {
    const previous = { ...skateboardMedia };
    try {
      Object.keys(skateboardMedia).forEach(key => { skateboardMedia[key as keyof typeof skateboardMedia] = ""; });
      for (const isSpanish of [false, true]) {
        const html = renderPage(isSpanish) + renderFeature(isSpanish);
        expect(html).not.toContain('src=""');
        expect(html.match(/role="img"/g)).toHaveLength(2);
        expect(text(html)).toContain(isSpanish ? "Fotografía de clase no disponible" : "Class photo unavailable");
        expect(html).toContain(skateboardPhotos[0].src);
        expect(html).toContain("youtube-nocookie.com/embed/");
      }
    } finally {
      Object.assign(skateboardMedia, previous);
    }
  });
});
