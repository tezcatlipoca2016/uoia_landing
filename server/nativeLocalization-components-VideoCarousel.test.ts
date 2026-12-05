import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ language: "en", current: 0, playing: null as number | null }));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));

// Seed only the component's carousel state to cover every card and playback mode.
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: number | null) => actual.useState(initial === 0 ? state.current : state.playing),
  };
});

// Animation is unrelated to the native labels and is omitted for node-only SSR.
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const element = (tag: string) => ({
    children, initial, animate, whileInView, viewport, transition, layout, ...props
  }: any) => createElement(tag, props, children);
  return { motion: { div: element("div"), p: element("p") } };
});

import VideoCarousel from "../client/src/components/VideoCarousel";

// Vitest's node TSX transform uses classic JSX; the app uses the Vite React plugin.
vi.stubGlobal("React", React);
afterAll(() => vi.unstubAllGlobals());

const source = readFileSync(resolve(process.cwd(), "client/src/components/VideoCarousel.tsx"), "utf8");
const ids = ["5lDWygBbjsc", "hrv1l3ztU-w", "2hT2TiZ3B-4", "80K9XKw1y0M", "tHz2b2gUvhA"];
const copy = {
  en: {
    titles: ["Student Voices", "Life at UOIA", "Why UOIA?", "From the Director", "Student Council Speaks"],
    subtitles: [
      "Hear directly from our students about their UOIA experience",
      "A day in the life — what makes our academy truly different",
      "Students share what they love most about learning here",
      "Our vision for global education and what sets UOIA apart",
      "Student council members share their honest take on the 2-hour Ed Tech block",
    ],
    tags: ["Student Story", "Student Story", "Student Story", "Director", "Student Council"],
    badge: "Real Stories from Real Students",
    heading: "Hear It From ",
    community: "Our Community",
    description: "No marketing scripts — just students and our director speaking from the heart about what makes UOIA special.",
    previous: "Previous video", next: "Next video", play: "Play video", goTo: "Go to video",
    cta: "See all videos on our YouTube channel",
  },
  es: {
    titles: ["Voces de nuestros estudiantes", "La vida en UOIA", "¿Por qué UOIA?", "Mensaje del director", "El consejo estudiantil toma la palabra"],
    subtitles: [
      "Conoce la experiencia en UOIA de viva voz de nuestros estudiantes",
      "Un día en nuestra academia — lo que realmente nos hace diferentes",
      "Nuestros estudiantes comparten lo que más disfrutan de aprender aquí",
      "Nuestra visión de la educación global y lo que distingue a UOIA",
      "Integrantes del consejo estudiantil comparten su opinión sincera sobre el bloque de 2 horas de Ed Tech",
    ],
    tags: ["Historia estudiantil", "Historia estudiantil", "Historia estudiantil", "Director", "Consejo estudiantil"],
    badge: "Historias reales de nuestros estudiantes",
    heading: "Escucha a ",
    community: "nuestra comunidad",
    description: "Sin guiones publicitarios — solo nuestros estudiantes y nuestro director hablando de corazón sobre lo que hace especial a UOIA.",
    previous: "Video anterior", next: "Siguiente video", play: "Reproducir video", goTo: "Ir al video",
    cta: "Ver todos los videos en nuestro canal de YouTube",
  },
};

function render(language: "en" | "es", current = 0, playing: number | null = null) {
  Object.assign(state, { language, current, playing });
  return renderToStaticMarkup(createElement(VideoCarousel));
}

describe("VideoCarousel native localization", () => {
  for (const language of ["en", "es"] as const) {
    it(`renders every editorial caption, tag and accessible thumbnail title in ${language}`, () => {
      const labels = copy[language];
      for (let index = 0; index < ids.length; index++) {
        const html = render(language, index);
        expect(html).toContain(labels.titles[index]);
        expect(html).toContain(labels.subtitles[index]);
        expect(html).toContain(labels.tags[index]);
        expect(html).toContain(`alt="${labels.titles[index]}"`);
        expect(html).toContain(`https://img.youtube.com/vi/${ids[index]}/hqdefault.jpg`);
        expect(html).toContain(labels.badge);
        expect(html).toContain(labels.heading);
        expect(html).toContain(labels.community);
        expect(html).toContain(labels.description);
        expect(html).toContain(`aria-label="${labels.previous}"`);
        expect(html).toContain(`aria-label="${labels.next}"`);
        expect(html).toContain(`aria-label="${labels.play}"`);
        for (let dot = 1; dot <= ids.length; dot++) {
          expect(html).toContain(`aria-label="${labels.goTo} ${dot}"`);
        }
        expect(html).toContain(labels.cta);
        expect(html).toContain('href="https://www.youtube.com/@universalonemerida"');
        expect(html).toContain('target="_blank" rel="noopener noreferrer"');
      }
      if (language === "es") {
        const html = render(language);
        expect(html).not.toContain(copy.en.badge);
        expect(html).not.toContain(copy.en.cta);
        expect(html).not.toContain('aria-label="Play video"');
      }
    });

    it(`localizes iframe titles without changing original recordings or embed parameters in ${language}`, () => {
      for (let index = 0; index < ids.length; index++) {
        const html = render(language, index, index);
        expect(html).toContain(`<iframe src="https://www.youtube.com/embed/${ids[index]}?autoplay=1&amp;rel=0&amp;modestbranding=1&amp;playsinline=1"`);
        expect(html).toContain(`title="${copy[language].titles[index]}"`);
        expect(html).toContain(copy[language].subtitles[index]);
        expect(html).toContain('allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"');
      }
    });
  }

  it("uses shared language without language-triggered resets, route remounts or translation services", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain('const { language } = useLanguage()');
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).toContain('key={vidIdx}');
    expect(source).toContain('setCurrent((c) => (c - 1 + videos.length) % videos.length)');
    expect(source).toContain('setCurrent((c) => (c + 1) % videos.length)');
    expect(source).toContain('onClick={() => setPlaying(vidIdx)}');
    expect(source).not.toMatch(/useEffect|useState\([^)]*["'](?:en|es)["']|key=\{(?:language|isSpanish)\}|location\.reload|localStorage|sessionStorage|fetch\(|translate\.google|google_translate|document\./);
    expect(source.match(/id: "/g)).toHaveLength(ids.length);
    for (const id of ids) expect(source).toContain(`id: "${id}"`);
  });
});
