import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const locale = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => locale }));
// These shared sections have their own owners and tests. Test the page's own
// native copy and the real, already-bilingual UNI Forex integration in isolation.
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/ProgramStats", () => ({ default: () => null }));
vi.mock("@/components/AcademyBotanySection", () => ({ default: ({ isSpanish }: { isSpanish: boolean }) => React.createElement("section", { "data-botany-language": isSpanish ? "es" : "en" }) }));
vi.mock("@/components/AcademyParentResources", () => ({ default: ({ isSpanish }: { isSpanish: boolean }) => React.createElement("section", { "data-parent-resources-language": isSpanish ? "es" : "en" }) }));
import AIAcademy from "../client/src/pages/AIAcademy";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/AIAcademy.tsx"), "utf8");
const tree = ts.createSourceFile("AIAcademy.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
type CatalogCopy = { title: string; tag: string; desc?: string; skills?: string[] };

function catalog(name: string): CatalogCopy[] {
  for (const statement of tree.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== name) continue;
      let initializer = declaration.initializer;
      if (initializer && ts.isSatisfiesExpression(initializer)) initializer = initializer.expression;
      if (!initializer || !ts.isArrayLiteralExpression(initializer)) throw new Error(`Missing ${name} array`);
      return initializer.elements.map(element => {
        if (!ts.isObjectLiteralExpression(element)) throw new Error(`Invalid ${name} copy`);
        const copy: Record<string, string | string[]> = {};
        for (const property of element.properties) {
          if (!ts.isPropertyAssignment(property) || !ts.isIdentifier(property.name)) continue;
          if (ts.isStringLiteral(property.initializer)) copy[property.name.text] = property.initializer.text;
          if (ts.isArrayLiteralExpression(property.initializer)) {
            copy[property.name.text] = property.initializer.elements.map(value => {
              if (!ts.isStringLiteral(value)) throw new Error(`Invalid ${name} skill`);
              return value.text;
            });
          }
        }
        return copy as CatalogCopy;
      });
    }
  }
  throw new Error(`Missing ${name}`);
}

function render(language: "en" | "es") {
  locale.language = language;
  return renderToStaticMarkup(React.createElement(Router, { ssrPath: "/ai-academy" }, React.createElement(AIAcademy)));
}

function text(html: string) {
  return html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
}

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("AI Academy native page localization", () => {
  it.each(["en", "es"] as const)("renders all 37 elective catalogs natively in %s", language => {
    const rendered = text(render(language));
    for (const [name, count] of [["elementaryElectives", 12], ["middleElectives", 13], ["highSchoolElectives", 12]] as const) {
      const english = catalog(name);
      const spanish = catalog(`${name}Es`);
      expect(english).toHaveLength(count);
      expect(spanish).toHaveLength(count);
      for (const [idx, copy] of (language === "es" ? spanish : english).entries()) {
        expect(rendered).toContain(copy.title);
        expect(rendered).toContain(copy.tag);
        if (copy.desc) expect(rendered).toContain(copy.desc);
        for (const skill of copy.skills ?? []) expect(rendered).toContain(skill);
        if (language === "es" && english[idx].desc) {
          expect(rendered).not.toContain(english[idx].desc);
          expect(copy.skills).toHaveLength(english[idx].skills!.length);
        }
      }
    }
  });

  it("provides natural Spanish labels, schedule details, actions, and accessible image text", () => {
    const html = render("es");
    const rendered = text(html);
    for (const label of [
      "Diseño gráfico", "Producción y edición de video", "Animación y gráficos en movimiento",
      "Gestión de canales de YouTube", "Estudio de podcast y blog", "IA e ingeniería de instrucciones",
      "Desarrollo de videojuegos", "Música — aprende a tocar en una banda", "Negocios y educación financiera",
      "Producción de video y cine", "IA y aprendizaje automático", "Impresión 3D y diseño de ingeniería",
      "Pilotaje de drones y fotografía aérea", "Estudios multilingües Polyglot", "NUEVO",
      "Completar una sesión Pomodoro", "Calificación perfecta en una tarea", "Ayudar a un compañero",
      "Puntualidad diaria (toda la semana)", "Proyecto STEAM completado", "Actos de amabilidad",
      "Conducta que interrumpe la clase", "Faltas de respeto", "Hacer trampa en los trabajos",
      "Acoso escolar", "Uso indebido del teléfono", "Trabajo incompleto", "Contactar a Admisiones",
      "nivel Lexile", "20 WPM a 60+ WPM", "Compañeros internacionales", "agregar o quitar Estrellas desde casa",
      "Agenda una visita en familia", "Guía para familias", "4 pausas de 5 min", "Rutas por edad3",
      "no un tipo de cambio en vivo", "Confirmar mi ruta con Admisiones",
    ]) expect(rendered).toContain(label);
    expect(html).toContain('alt="Estudiantes de UOIA compitiendo en un torneo de ajedrez"');
    expect(html).toContain('alt="Estudiantes de UOIA trabajando en el jardín botánico escolar"');
    expect(html).toContain('alt="Estudiante de UOIA tocando la guitarra en clase de música"');
    expect(rendered).not.toContain("NEW");
    expect(rendered).not.toContain("Complete Pomodoro Session");
  });

  it("reads the shared context on every render, including switching back to English", () => {
    const english = text(render("en"));
    const spanish = text(render("es"));
    const englishAgain = text(render("en"));
    expect(english).toContain("AI Academy.Focus to grow. Room to create.");
    expect(english).toContain("Online Learning Pathway");
    expect(english).not.toContain("En línea");
    expect(spanish).toContain("Academia de IA.Enfoque para crecer. Espacio para crear.");
    expect(spanish).toContain("Ruta de aprendizaje en línea");
    expect(spanish).toContain("Secundaria — optativas elegidas por el estudiante");
    expect(englishAgain).toBe(english);
    expect(source).toContain('const { language } = useLanguage()');
    expect(source).not.toMatch(/useState|localStorage|sessionStorage|document\.|window\.|fetch\(|createElement\(["']script|translate\.google/i);
  });

  it("preserves source links, photos, grades, schedule times, prices, brands, and reward amounts", () => {
    const englishHtml = render("en");
    const spanishHtml = render("es");
    const linksAndImages = (html: string) => [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1]);
    expect(linksAndImages(spanishHtml)).toEqual(linksAndImages(englishHtml));
    expect(linksAndImages(spanishHtml)).toEqual(expect.arrayContaining([
      "/apply", "#schedule", "/contact", "https://uni1starstimeback.click",
      "#parent-resources", "/student-software", "/academy-data", "/parent-stories",
      "https://uni1starstimeback.click/login", "https://uniforex-gwqvmkys.manus.space/",
      "/manus-storage/uoia_chess_tournament_e0534a1c.jpg",
      "/manus-storage/uoia_botany_garden_def8d4d5.jpg",
      "/manus-storage/uoia_guitar_music_351546ac.jpg",
    ]));
    const english = text(englishHtml);
    const spanish = text(spanishHtml);
    for (const rendered of [english, spanish]) {
      for (const fact of [
        "K–5", "6–8", "9–12", "8:00 – 8:20", "9:40 – 10:00", "8:00 AM – 10:00 AM",
        "10:30 AM – 2:30 PM", "US$199/", "MX$3,400/", "20 WPM", "60+ WPM",
        "LIOTA Institute", "Polyglot Magic", "FAA Part 107", "Uni1 Stars Timeback",
        "Canva", "DaVinci Resolve", "ChatGPT", "Python", "JavaScript", "Scratch",
        "Unity", "Godot", "Tinkercad", "Fusion 360", "Arduino", "Solarpunk",
      ]) expect(rendered).toContain(fact);
    }
    for (const value of ["+10", "+25", "+15", "+30", "+50", "+20", "-15", "-20", "-25", "-30", "-10", "-5"]) {
      expect(english).toContain(`${value} Stars`);
      expect(spanish).toContain(`${value} Estrellas`);
    }
    expect(english).toContain("4 hours daily · US$199/month");
    expect(spanish).toContain("4 horas diarias · US$199/mes");
    expect(english).toContain("external certification requirements, eligibility, testing, and outcomes are separate and are not guaranteed by UOIA.");
    expect(spanish).toContain("los requisitos de certificación externa, la elegibilidad, los exámenes y los resultados son independientes y UOIA no los garantiza.");
    expect(english).toContain("Progress and assessment outcomes vary with starting level, attendance, practice, and course pathway.");
    expect(spanish).toContain("El progreso y los resultados de las evaluaciones varían según el nivel inicial, la asistencia, la práctica y la ruta del curso.");
    expect(source).not.toMatch(/Gap Year|Dallas/);
  });

  it.each(["en", "es"] as const)("renders all seven canonical resources, not license purchasing, in %s", language => {
    const html = render(language);
    const rendered = text(html);
    expect([...html.matchAll(/data-learning-tool="([^"]+)"/g)].map(match => match[1])).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    for (const brand of ["Typebridge", "StarNet Quest", "Amoxcalli", "Numera", "UNI Forex", "UNI1 Stars FC", "STEAM Arcade"]) expect(rendered).toContain(brand);
    expect(html).not.toContain("data-license-plan");
    expect(html).not.toContain('id="license-plans"');
    expect(html).toContain(`data-botany-language="${language}"`);
    expect(html).toContain(`data-parent-resources-language="${language}"`);
    expect(html).toContain(`<main lang="${language}" translate="no" class="notranslate">`);
  });

  it.each(["en", "es"] as const)("shows complete authentic photos with separate captions and no decorative emoji in %s", language => {
    const html = render(language);
    const photos = [...html.matchAll(/<img\b[^>]*src="\/manus-storage\/uoia_[^>]*>/g)].map(match => match[0]);
    expect(photos).toHaveLength(3);
    for (const photo of photos) expect(photo).toContain("object-contain");
    // Three hero photo captions, plus separate captions beneath all seven real
    // software previews, including the appended STEAM Arcade.
    expect(html.match(/<figcaption/g)).toHaveLength(10);
    expect(html).not.toMatch(/object-cover|group-hover:scale/);
    expect(text(html)).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("removes unsupported international reach and universal online elective claims in both languages", () => {
    for (const rendered of [text(render("en")), text(render("es"))]) expect(rendered).not.toMatch(/50\+|Every elective, every Pomodoro block|Cada optativa y cada bloque Pomodoro/);
    expect(text(render("en"))).toContain("Confirm your elective pathway and hands-on arrangements with Admissions");
    expect(text(render("es"))).toContain("Confirma tu ruta de optativas y los acuerdos para actividades prácticas con Admisiones");
  });
});
