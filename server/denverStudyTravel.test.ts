import { containingDetails, jsxElements, parseTsx } from "./frontendContractTestUtils";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import StudyTravelFeature from "../client/src/components/StudyTravelFeature";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const featureSource = source("client/src/components/StudyTravelFeature.tsx");
const homeSource = source("client/src/pages/Home.tsx");
const render = (isSpanish: boolean) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/" }, React.createElement(StudyTravelFeature, { isSpanish })),
);
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const images = (html: string) => html.match(/<img\b[^>]*>/g) ?? [];
const figures = (html: string) => html.match(/<figure\b[\s\S]*?<\/figure>/g) ?? [];
const photoButtons = (html: string) => html.match(/<button\b[^>]*data-denver-photo="[^"]+"[^>]*>[\s\S]*?<\/button>/g) ?? [];
const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";
const fingerprint = (path: string) => createHash("sha256").update(readFileSync(resolve(process.cwd(), path))).digest("hex");

// Vitest's server-only configuration uses the classic JSX transform.
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

// These acceptance tests intentionally await the Denver component replacement.
// Subject checks inspect bilingual rendered alt/caption context, never image pixels.
describe("Denver study-travel homepage feature", () => {
  it("presents Denver, Colorado as the English world-school hub", () => {
    const html = render(false);
    const heading = text(html.match(/<h2\b[\s\S]*?<\/h2>/)?.[0] ?? "");
    expect(heading).toMatch(/World School Hub in the Mile High City/i);
    expect(text(html)).toMatch(/Denver,? Colorado/i);
    expect(text(html)).toMatch(/\bhub\b/i);
    expect(text(html)).not.toContain("El aprendizaje puede llevarte más lejos.");
  });

  it("renders native Spanish heading, description, and accessible image copy", () => {
    const html = render(true);
    const heading = text(html.match(/<h2\b[\s\S]*?<\/h2>/)?.[0] ?? "");
    expect(heading).toMatch(/escuela mundial|aprendizaje mundial|World School Hub en/i);
    expect(heading).toMatch(/ciudad|milla|altura/i);
    expect(text(html)).toMatch(/Denver,? Colorado/i);
    expect(text(html)).not.toContain("World School Hub in the Mile High City");
    expect(text(html)).not.toContain("Ask about study travel");
    expect(html).toContain('lang="es" translate="no"');
    expect(text(html)).toMatch(/Estudia\. Practica inglés\. Entrena\./);
    expect(images(html).length).toBeGreaterThanOrEqual(7);
    expect(images(html).map(tag => attribute(tag, "alt")).join(" ")).toMatch(/fútbol|voleibol|béisbol|atletismo/i);
  });

  it("labels CU Buffs / Folsom Field as nearby Boulder, never as a Denver stadium", () => {
    for (const isSpanish of [false, true]) {
      const html = render(isSpanish);
      const context = photoButtons(html).find(button => /data-denver-photo="cu-buffs-stadium"/.test(button)) ?? "";
      expect(context).toMatch(/CU Buffs|Colorado Buffaloes/i);
      expect(context).toContain("Boulder");
      expect(text(html)).toMatch(isSpanish ? /Folsom Field[^.]{0,130}cercana ciudad de Boulder/ : /Folsom Field[^.]{0,80}nearby Boulder/);
      expect(context).not.toMatch(/Folsom Field\s*[,–—-]\s*Denver|Folsom Field (?:in|en) Denver/i);
    }
  });

  it("includes Red Rocks with running context in each language", () => {
    for (const isSpanish of [false, true]) {
      const context = figures(render(isSpanish)).find(figure => /Red Rocks/i.test(figure)) ?? "";
      expect(context).toContain("Red Rocks");
      expect(context).toMatch(isSpanish ? /correr|corriendo|carrera|corredor/i : /running|runner|\brun\b/i);
    }
  });

  it("gives each requested sport its own accessible image subject in EN and ES", () => {
    const subjects = [
      [/American football/i, /fútbol americano/i],
      [/soccer/i, /fútbol(?! americano)/i],
      [/volleyball/i, /voleibol|vóleibol/i],
      [/baseball/i, /béisbol/i],
      [/track|athletics/i, /atletismo|pista/i],
    ];
    for (const isSpanish of [false, true]) {
      const buttons = photoButtons(render(isSpanish));
      expect(buttons).toHaveLength(7);
      const alts = buttons.map(button => attribute(images(button)[0] ?? "", "alt"));
      const matched = subjects.map(subject => alts.findIndex(alt => subject[Number(isSpanish)].test(alt)));
      expect(matched.every(index => index >= 0)).toBe(true);
      expect(new Set(matched).size).toBe(subjects.length);
      const football = buttons.find(button => subjectFootball(isSpanish).test(button)) ?? "";
      expect(football).toMatch(/8\s*(?:v|vs\.?|×|x|contra)\s*8/i);
      for (const index of matched) expect(alts[index]).toMatch(isSpanish ? /Ilustración creada con IA/i : /AI illustration/i);
    }
  });

  it("shows complete image frames and an accessible full-size Dialog without image zoom", () => {
    for (const isSpanish of [false, true]) {
      const html = render(isSpanish);
      const tags = images(html);
      expect(tags.length).toBeGreaterThanOrEqual(7);
      for (const tag of tags) {
        expect(attribute(tag, "src")).not.toBe("");
        expect(attribute(tag, "alt").length).toBeGreaterThan(15);
        expect(Number(attribute(tag, "width"))).toBeGreaterThan(0);
        expect(Number(attribute(tag, "height"))).toBeGreaterThan(0);
        const classes = attribute(tag, "class");
        expect(classes).toContain("object-contain");
        expect(classes).not.toMatch(/object-cover|scale-|\b(?:h|w)-\[(?:1[1-9]\d|[2-9]\d\d)%\]/);
      }
      expect(html).toContain(isSpanish ? 'aria-label="Abrir imagen completa:' : 'aria-label="Open full image:');
      expect(html).toContain('aria-haspopup="dialog"');
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    }
    expect(featureSource).toMatch(/<DialogTrigger asChild>/);
    expect(featureSource).toMatch(/<DialogTitle\b/);
    expect(featureSource).toMatch(/<DialogDescription\b/);
    expect(featureSource).toMatch(/<DialogClose asChild>/);
    const dialog = featureSource.slice(featureSource.indexOf("<DialogContent"));
    expect(dialog).toContain("object-contain");
    expect(dialog).not.toContain("object-cover");
  });

  it("visibly discloses representative sports illustrations rather than real academy-trip photos", () => {
    const english = text(render(false));
    const spanish = text(render(true));
    expect(english).toMatch(/five sports images are AI-generated illustrations/i);
    expect(spanish).toMatch(/cinco imágenes deportivas son ilustrativas, creadas con IA/i);
    expect(english).toMatch(/not[\s\S]{0,100}(?:photos|photographs)[\s\S]{0,100}(?:trip|academy)|not[\s\S]{0,100}(?:trip|academy)[\s\S]{0,100}(?:photos|photographs)/i);
    expect(spanish).toMatch(/no[\s\S]{0,100}(?:fotos|fotografías)[\s\S]{0,100}(?:viaje|academia)|no[\s\S]{0,100}(?:viaje|academia)[\s\S]{0,100}(?:fotos|fotografías)/i);
    expect(featureSource).not.toMatch(/usaTravelGallery|usa-stadium-day_62d8f9cf|usa-team-visit_acc7079d|usa-athlete-focus_59cf83bb/);
    expect(featureSource.match(/illustrative: true/g)).toHaveLength(5);
    expect(featureSource.match(/illustrative: false/g)).toHaveLength(2);
  });

  it("qualifies opportunities without promising partners, admission, or a fixed itinerary", () => {
    const english = text(render(false));
    const spanish = text(render(true));
    expect(english).toMatch(/not guaranteed|no guarantee|subject to|depend|require[\s\S]{0,50}confirmation/i);
    expect(spanish).toMatch(/no (?:se )?garantiza|sin garantía|sujet[oa]s? a|depend|requiere[\s\S]{0,50}confirmación/i);
    expect(english).toMatch(/No affiliation with CU or Red Rocks is implied/i);
    expect(spanish).toMatch(/No se implica una afiliación con CU ni con Red Rocks/i);
    expect(english).toMatch(/admission|enrolment|enrollment/i);
    expect(spanish).toMatch(/admisi[oó]n(?:es)?|inscripción|inscripciones/i);
    expect(english).toMatch(/schedule|dates|itinerary/i);
    expect(spanish).toMatch(/calendario|fechas|itinerario|horario/i);
    expect(english).toMatch(/Admissions confirms ages, dates, eligibility, activities and availability/);
    expect(spanish).toMatch(/Admisiones confirma edades, fechas, requisitos, actividades y disponibilidad/);
    for (const value of [english, spanish]) {
      expect(value).not.toMatch(/\b(?:Book now|Reserve your trip|Guaranteed admission!|Reserva tu viaje|Admisión garantizada!)\b/i);
    }
  });

  it("makes the CTA a bilingual contact inquiry, not Gap Year, booking, or checkout", () => {
    for (const isSpanish of [false, true]) {
      const html = render(isSpanish);
      const contact = html.match(/<a\b[^>]*href="\/contact"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";
      expect(contact).toContain('href="/contact"');
      expect(text(contact)).toMatch(isSpanish ? /consulta|pregunta|contact|habla/i : /ask|inquir|contact|talk/i);
      expect(html).not.toMatch(/href="\/(?:gap-year|apply|payment[^"/]*|checkout)(?:[/?"])/);
      expect(html).not.toMatch(/<form\b|<iframe\b/);
    }
    expect(featureSource).not.toMatch(/useAuth|protectedProcedure|checkout|stripe|academyAccess/i);
  });

  it("preserves worldschool then Denver in the named closed campus-details section, with original videos discoverable separately", () => {
    const placement = '<StudyTravelFeature isSpanish={isSpanish} />';
    expect(homeSource).toContain('import StudyTravelFeature from "@/components/StudyTravelFeature"');
    expect(homeSource.split(placement)).toHaveLength(2);
    const index = homeSource.indexOf(placement);
    expect(homeSource.indexOf('<WorldschoolCommunityFeature isSpanish={isSpanish} />')).toBeGreaterThan(-1);
    expect(index).toBeGreaterThan(homeSource.indexOf('<WorldschoolCommunityFeature isSpanish={isSpanish} />'));
    const ast = parseTsx("client/src/pages/Home.tsx");
    const denver = jsxElements(ast, "StudyTravelFeature")[0];
    const campus = containingDetails(denver, ast);
    expect(campus).toBeDefined();
    expect(campus!.openingElement.getText(ast)).toContain('id="campus-experiences"');
    expect(campus!.openingElement.attributes.properties.some(attribute => attribute.name?.getText(ast) === "open")).toBe(false);
    expect(jsxElements(ast, "WorldschoolCommunityFeature")[0].getStart()).toBeLessThan(denver.getStart());
    const videos = jsxElements(ast, "VideoCarousel");
    expect(videos).toHaveLength(1);
    expect(containingDetails(videos[0], ast)?.openingElement.getText(ast)).toContain('id="community-stories"');
  });

  it("preserves the original archived USA gallery byte-for-byte and its Gap Year consumer", () => {
    expect(fingerprint("shared/usaTravelGallery.ts")).toBe("12026f8cb74d6354dbb67d0aece6eb3453e2fd39766b3c87a95fb0ddd075a1c2");
    const gapYear = source("client/src/pages/GapYear.tsx");
    expect(gapYear).toContain('import { usaTravelGallery } from "@shared/usaTravelGallery"');
    expect(gapYear).toContain("const travelGallery = [...gapYearGallery, ...usaTravelGallery]");
  });
});

function subjectFootball(isSpanish: boolean) {
  return isSpanish ? /fútbol americano/i : /American football/i;
}
