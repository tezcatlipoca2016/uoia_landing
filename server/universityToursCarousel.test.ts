import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const carouselSource = readFileSync(
  resolve(process.cwd(), "client/src/components/UniversityToursCarousel.tsx"),
  "utf8"
);
const homeSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/Home.tsx"),
  "utf8"
);

// Keep a separate, exact baseline so dropped, replaced, or reordered assets fail.
const originalPhotos = [
  "/manus-storage/IMG-20230622-WA0088_f47315d5.jpg",
  "/manus-storage/IMG-20230622-WA0090_cdd52ece.jpg",
  "/manus-storage/IMG-20230622-WA0091_342675a9.jpg",
  "/manus-storage/IMG-20230622-WA0124_74ef7f77.jpg",
  "/manus-storage/IMG-20230622-WA0125_2e64f1d5.jpg",
  "/manus-storage/IMG-20230622-WA0126_67a54097.jpg",
  "/manus-storage/IMG-20230622-WA0128-Copy_43c038bd.jpg",
  "/manus-storage/IMG-20230622-WA0143-Copy_b6512dcf.jpg",
  "/manus-storage/IMG-20230622-WA0144-Copy_aa699939.jpg",
  "/manus-storage/IMG-20230622-WA0148_24a3f0c8.jpg",
  "/manus-storage/IMG-20230626-WA0050_bd0aeba6.jpg",
  "/manus-storage/IMG-20230626-WA0051_1b8e965f.jpg",
  "/manus-storage/IMG-20230626-WA0053_2dc26da2.jpg",
];

type Slide = {
  src: string;
  alt: string;
  altEs: string;
  source?: string;
  en: { title: string; body: string };
  es: { title: string; body: string };
};
type Element = {
  type: unknown;
  props: Record<string, any>;
};

const sharedCarousel = Symbol("EditorialPhotoCarousel");
const link = Symbol("Link");

// Exercise the actual component in the server's Node test environment. Stub
// only its boundaries; no browser or in-progress shared component is required.
function renderSection(language: "en" | "es"): Element {
  const output = ts.transpileModule(carouselSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const module = { exports: {} as { default: () => Element } };
  const element = (type: unknown, props: Element["props"]) => ({ type, props });
  runInNewContext(output, {
    module,
    exports: module.exports,
    require: (name: string) => {
      if (name === "react/jsx-runtime") return { jsx: element, jsxs: element };
      if (name === "lucide-react") {
        return {
          ArrowUpRight: Symbol("ArrowUpRight"),
          GraduationCap: Symbol("GraduationCap"),
          MapPin: Symbol("MapPin"),
        };
      }
      if (name === "wouter") return { Link: link };
      if (name === "@/contexts/LanguageContext")
        return { useLanguage: () => ({ language }) };
      if (name === "./EditorialPhotoCarousel")
        return { __esModule: true, default: sharedCarousel };
      throw new Error(`Unexpected tour component dependency: ${name}`);
    },
  });
  return module.exports.default();
}

function elements(node: unknown): Element[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!node || typeof node !== "object" || !("props" in node)) return [];
  const element = node as Element;
  return [element, ...elements(element.props.children)];
}

function text(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join(" ");
  if (!node || typeof node !== "object" || !("props" in node)) return "";
  return text((node as Element).props.children);
}

function gallery(section: Element): Element {
  const matches = elements(section).filter(
    node => node.type === sharedCarousel
  );
  expect(matches).toHaveLength(1);
  return matches[0];
}

describe("YES Yucatán university tour editorial gallery", () => {
  it.each(["en", "es"] as const)(
    "preserves all 13 original managed-storage photos in %s",
    language => {
      const slides = gallery(renderSection(language)).props.slides as Slide[];
      expect(slides.map(slide => slide.src)).toEqual(originalPhotos);
      expect(new Set(slides.map(slide => slide.src)).size).toBe(13);
      slides.forEach((slide, index) => {
        expect(slide.source).toBeUndefined();
        expect(slide.alt).toBe(
          `UOIA university tour photo at the YES Yucatán English Summit — photo ${index + 1}`
        );
        expect(slide.altEs).toBe(
          `Fotografía de la gira universitaria de UOIA en YES Yucatán English Summit — foto ${index + 1}`
        );
        expect(slide.en).toEqual({
          title: "YES Yucatán English Summit",
          body: "University tour · AI, language acquisition, and English learning.",
        });
        expect(slide.es).toEqual({
          title: "YES Yucatán English Summit",
          body: "Gira universitaria · IA, adquisición del lenguaje y aprendizaje del inglés.",
        });
      });
    }
  );

  it("retains the exact original Summit narrative in natural English and Mexican Spanish", () => {
    const english = renderSection("en");
    const spanish = renderSection("es");
    expect(text(english)).toContain(
      "During a YES Yucatán English Summit university tour, we shared a conversation about the power of AI, language acquisition, and English learning."
    );
    expect(text(spanish)).toContain(
      "Durante una gira universitaria de YES Yucatán English Summit, compartimos una conversación sobre el poder de la IA, la adquisición del lenguaje y el aprendizaje del inglés."
    );
    expect(text(english)).toContain(
      "Conversations that take learning further."
    );
    expect(text(spanish)).toContain(
      "Conversaciones que llevan el aprendizaje más lejos."
    );
    expect(text(spanish)).toContain("Una mirada a la gira");
    expect(text(spanish)).not.toContain("Schedule a visit");
    expect(english.props.lang).toBe("en");
    expect(spanish.props.lang).toBe("es-MX");
    expect(spanish.props.translate).toBe("no");
  });

  it("binds the shared gallery to the live language and stable gallery identity", () => {
    const english = gallery(renderSection("en"));
    const spanish = gallery(renderSection("es"));
    expect(english.props).toMatchObject({
      id: "university-tour-gallery",
      isSpanish: false,
      label: "UOIA university tour gallery at the YES Yucatán English Summit",
    });
    expect(spanish.props).toMatchObject({
      id: "university-tour-gallery",
      isSpanish: true,
      label:
        "Galería de la gira universitaria de UOIA en YES Yucatán English Summit",
    });
    expect(carouselSource).toContain("type EditorialPhotoSlide");
    expect(carouselSource).not.toMatch(
      /\buse(?:State|Effect|Ref)\b|setInterval|onKeyDown|onPointerDown|onTouchStart/
    );
    expect(carouselSource).not.toContain("<img");
  });

  it.each([
    ["en", "Schedule a visit to UOIA"],
    ["es", "Agenda una visita a UOIA"],
  ] as const)(
    "provides a correctly labeled visit CTA and accessible section in %s",
    (language, label) => {
      const section = renderSection(language);
      const cta = elements(section).find(node => node.type === link);
      expect(cta?.props.href).toBe("/schedule-visit");
      expect(text(cta)).toContain(label);
      expect(cta?.props.className).toContain("focus-visible:ring");
      expect(section.props["aria-labelledby"]).toBe("university-tours-title");
      expect(
        elements(section).some(
          node =>
            node.type === "h2" &&
            node.props.id === section.props["aria-labelledby"]
        )
      ).toBe(true);
    }
  );

  it("keeps the tour section on the homepage after parent recommendations and before merchandise", () => {
    expect(homeSource).toContain("<UniversityToursCarousel />");
    const tourIndex = homeSource.indexOf("<UniversityToursCarousel />");
    const recommendationIndex = homeSource.indexOf(
      "<ParentRecommendationsCarousel "
    );
    const merchandiseIndex = homeSource.indexOf("<HomeMerchSlider ");
    expect(recommendationIndex).toBeGreaterThan(-1);
    expect(recommendationIndex).toBeLessThan(tourIndex);
    expect(merchandiseIndex).toBeGreaterThan(tourIndex);
  });
});
