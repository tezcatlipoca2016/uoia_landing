import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import ts from "typescript";

const selection = vi.hoisted(() => ({
  language: "en" as "en" | "es",
  tab: "videos" as "videos" | "social" | "timeline",
}));

// Keep rendering independent of navigation/auth/browser globals. Only the tab's
// initial state is overridden so SSR can exercise each existing conditional pane.
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => initial === "videos"
      ? [selection.tab, vi.fn()]
      : actual.useState(initial),
  };
});
vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: selection.language }),
}));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

import MediaHub from "../client/src/pages/MediaHub";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const source = readFileSync(resolve(process.cwd(), "client/src/pages/MediaHub.tsx"), "utf8");
const render = (language: "en" | "es", tab: "videos" | "social" | "timeline") => {
  selection.language = language;
  selection.tab = tab;
  return renderToStaticMarkup(React.createElement(MediaHub));
};
const mediaReferences = (html: string) => [...html.matchAll(/\b(?:href|src)="[^"]+"/g)].map(match => match[0]);

const expectations = {
  videos: {
    en: ["YouTube Channel", "Visit Channel", "Featured Playlists &amp; Videos", "STEAM Education in Action", "UOIA Student Shorts #1", "UOIA Student Shorts #2", "10+ Years of Video Content", "Subscribe to Our Channel", 'title="Universal One Academy YouTube Channel"', "Week 3 at Universal One"],
    es: ["Canal de YouTube", "Visitar canal", "Listas de reproducción y videos destacados", "Educación STEAM en acción", "Videos cortos de estudiantes de UOIA #1", "Videos cortos de estudiantes de UOIA #2", "10+ años de contenido en video", "Suscríbete a nuestro canal", 'title="Canal de YouTube de Universal One Academy"', "Semana 3 en Universal One"],
  },
  social: {
    en: ["Social Media Feeds", "Watch on YouTube", "Follow on Instagram", "Follow on Facebook", "Follow on TikTok", "Subscribe for weekly content", "Daily campus life &amp; student stories", "Community updates &amp; events", "Short-form student highlights", "Campus community", "Learning in action", "Student moments", "Team spirit", "Campus life", "Community energy", "Instagram highlights", "TikTok highlights", "View more on Instagram", "View more on TikTok", "Visit the official profile for the complete, current feed.", "Follow Our Journey Everywhere", 'title="Universal One Academy Facebook Page"', 'title="Universal One Academy YouTube"', 'aria-label="Instagram visual highlights"', 'alt="UOIA students playing football together"'],
    es: ["Publicaciones en redes sociales", "Ver en YouTube", "Síguenos en Instagram", "Síguenos en Facebook", "Síguenos en TikTok", "Suscríbete para recibir contenido semanal", "Vida diaria en el campus e historias estudiantiles", "Novedades y eventos de la comunidad", "Momentos estudiantiles en videos cortos", "Comunidad del campus", "Aprendizaje en acción", "Momentos estudiantiles", "Espíritu de equipo", "Vida en el campus", "Energía de la comunidad", "Momentos destacados de Instagram", "Momentos destacados de TikTok", "Ver más en Instagram", "Ver más en TikTok", "Visita el perfil oficial para ver todas las publicaciones más recientes.", "Sigue nuestra trayectoria en todas las plataformas", 'title="Página de Facebook de Universal One Academy"', 'title="YouTube de Universal One Academy"', 'aria-label="Momentos destacados de Instagram en imágenes"', 'alt="Estudiantes de UOIA jugando fútbol juntos"'],
  },
  timeline: {
    en: ["10 Years of Universal One", "Founded in Mérida, Mexico", "First International Students", "STEAM Curriculum Launch", "Global Athletics Program", "50+ Countries Milestone", "10 Year Anniversary", "Be Part of the Next Chapter", "Apply for Admission", "Watch Our Story", "Students from 15 countries", "50 countries across 6 continents", "$150K+ in scholarships awarded"],
    es: ["10 años de Universal One", "Fundación en Mérida, México", "Primeros estudiantes internacionales", "Lanzamiento del plan de estudios STEAM", "Programa deportivo global", "Hito de 50+ países", "10.º aniversario", "Forma parte del próximo capítulo", "Iniciar proceso de admisiones", "Ver nuestra historia", "estudiantes de 15 países", "50 países en 6 continentes", "$150K+ otorgados en becas"],
  },
};

describe("MediaHub native EN/ES localization", () => {
  it.each(["videos", "social", "timeline"] as const)("renders localized visitor copy and unchanged sources on the %s tab", tab => {
    const english = render("en", tab);
    const spanish = render("es", tab);
    for (const text of expectations[tab].en) expect(english).toContain(text);
    for (const text of expectations[tab].es) expect(spanish).toContain(text);
    for (const text of ["10 AÑOS DE RECUERDOS", "Nuestra", "historia", "en movimiento", "Años de excelencia", "Países representados", "Dólares otorgados en becas", "Recuerdos capturados", "Videos de YouTube", "Redes sociales", "Trayectoria de 10 años"]) expect(spanish).toContain(text);
    for (const text of ["10 YEARS OF MEMORIES", "Years of Excellence", "Countries Represented", "Scholarship Dollars Awarded", "Memories Captured", "YouTube Videos", "Social Feeds", "10-Year Journey"]) expect(english).toContain(text);
    for (const value of [">10+<", ">50+<", ">150K+<", ">1000s<"]) {
      expect(english).toContain(value);
      expect(spanish).toContain(value);
    }
    expect(mediaReferences(spanish)).toEqual(mediaReferences(english));
    expect(spanish).not.toMatch(/atletismo|translate\.google|goog-te|\/gap-year|Dallas/i);
    // A language-only change leaves the selected pane's content selected.
    expect(render("en", tab)).toContain(expectations[tab].en[0]);
  });

  it("preserves official media URLs, handles, image sources and historical years", () => {
    const videos = render("es", "videos");
    for (const reference of [
      "https://www.youtube.com/embed/Hm0nylW5JR8?rel=0&amp;modestbranding=1&amp;autoplay=0",
      "https://www.youtube.com/watch?v=Hm0nylW5JR8",
      "https://www.youtube.com/shorts/J-OJKkjQLsk",
      "https://www.youtube.com/shorts/tHz2b2gUvhA",
      "https://img.youtube.com/vi/Hm0nylW5JR8/hqdefault.jpg",
      "https://img.youtube.com/vi/J-OJKkjQLsk/hqdefault.jpg",
      "https://img.youtube.com/vi/tHz2b2gUvhA/hqdefault.jpg",
      "@universalonemerida", "Universal One International Academy",
    ]) expect(videos).toContain(reference);
    const social = render("es", "social");
    for (const reference of [
      "https://www.instagram.com/uone.international.academy/",
      "https://www.facebook.com/universaloneacademy",
      "https://www.youtube.com/@universalonemerida",
      "https://www.tiktok.com/@universaloneacademy",
      "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg",
      "/manus-storage/WhatsAppImage2026-06-22at2.58.23PM(1)_1d27fb78.jpeg",
      "/manus-storage/uni1vday_4dbc8069.jpg",
      "/manus-storage/740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg",
      "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg",
      "/manus-storage/WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg",
      "@uone.international.academy", "@universaloneacademy", "@universalonemerida",
    ]) expect(social).toContain(reference);
    expect(social.match(/<img /g)).toHaveLength(6);
    expect(social).toContain("facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Funiversaloneacademy&amp;tabs=timeline&amp;width=500&amp;height=400");
    const timeline = render("es", "timeline");
    for (const year of ["2014", "2016", "2018", "2020", "2022", "2024"]) expect(timeline).toContain(`>${year}<`);
    expect(timeline).toContain('href="/apply"');
    expect(timeline).toContain("Knowledge Seekers");
    expect(source).toContain('const YOUTUBE_CHANNEL_ID = "UCs80pAtj0eXIqgAKqdamFwA"');
  });

  it("uses only shared language context and stable tab/card identities without external translation", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source.match(/const \{ language \} = useLanguage\(\)/g)).toHaveLength(2);
    expect(source).toContain('const [activeTab, setActiveTab] = useState<"videos" | "social" | "timeline">("videos")');
    for (const key of ["stat.label", "tab.id", "playlist.title", "platform.name", "item.year", "highlight.src"]) expect(source).toContain(`key={${key}}`);
    expect(source).not.toMatch(/setLanguage|switchLanguage|localStorage|sessionStorage|window\.location|document\.|fetch\(|useEffect|key=\{(?:language|isSpanish)\}/);
    const file = ts.createSourceFile("MediaHub.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const staticText: string[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node)) {
        const text = node.getText(file).trim();
        if (text) staticText.push(text);
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
    // Only account/brand text and the original decorative marker remain literal.
    expect(staticText).toEqual(["@universalonemerida", "Universal One International Academy", "🌱"]);
  });
});
