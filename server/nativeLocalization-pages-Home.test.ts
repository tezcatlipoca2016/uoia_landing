import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const locale = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: locale.language }),
}));
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
// Isolate Home's owned copy from independent carousels, API hooks, and shared UI.
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/CommunitySlideshow", () => ({
  default: ({ isSpanish }: { isSpanish: boolean }) =>
    React.createElement("div", { "data-community-language": isSpanish ? "es" : "en" }),
}));
vi.mock("@/components/FirstWeekLearningProof", () => ({
  default: ({ isSpanish, compact = false }: { isSpanish: boolean; compact?: boolean }) =>
    React.createElement("section", {
      "data-monthly-proof": compact ? "compact" : "full",
      "data-monthly-language": isSpanish ? "es" : "en",
    }),
}));
vi.mock("@/components/HomeMerchSlider", () => ({ default: () => null }));
vi.mock("@/components/MicroAcademyPathways", () => ({ default: () => null }));
vi.mock("@/components/ParentRecommendationsCarousel", () => ({ default: () => null }));
vi.mock("@/components/ParentStoriesFeature", () => ({
  default: () => React.createElement("section", { id: "parent-stories" },
    React.createElement("h2", { id: "featured-proof-title" }, "Family interviews")),
}));
vi.mock("@/components/ProgramStats", () => ({
  default: () => React.createElement("section", { "data-annual-proof": "full" }),
}));
vi.mock("@/components/SocialMediaHub", () => ({ default: () => null }));
vi.mock("@/components/StudyTravelFeature", () => ({ default: () => null }));
vi.mock("@/components/UniversalOneOrigin", () => ({ default: () => null }));
vi.mock("@/components/SkateboardAcademyFeature", () => ({ default: () => null }));
vi.mock("@/components/UniForexCourseCard", () => ({ default: () => null }));
vi.mock("@/components/EdTechToolsFeature", () => ({ default: () => null }));
vi.mock("@/components/UOIASeekerFeature", () => ({ default: () => null }));
vi.mock("@/components/UniversityToursCarousel", () => ({ default: () => null }));
vi.mock("@/components/VideoCarousel", () => ({ default: () => null }));
vi.mock("@/components/WorldschoolCommunityFeature", () => ({ default: () => null }));

import Home from "../client/src/pages/Home";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

function render(language: "en" | "es") {
  locale.language = language;
  return renderToStaticMarkup(React.createElement(Home));
}

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const anchors = (html: string) => [...html.matchAll(/<a\b[^>]*>/g)].map(match => {
  const tag = match[0];
  return {
    href: tag.match(/\bhref="([^"]*)"/)?.[1],
    target: tag.match(/\btarget="([^"]*)"/)?.[1],
    rel: tag.match(/\brel="([^"]*)"/)?.[1],
  };
});

describe("Home native localization", () => {
  it.each(["en", "es"] as const)("renders academic highlights then visible family voices before programs, campuses, admissions and FAQ in %s", language => {
    const html = render(language);
    const ordered = ['id="homepage-hero-title"', 'id="academic-highlights"', 'id="family-voices"', 'id="parent-stories"', 'id="featured-proof-title"', 'id="programs"', 'id="campuses"', 'id="admissions-steps"', 'id="home-faq-title"', 'id="academic-evidence"'];
    for (const marker of ordered) expect(html).toContain(marker);
    for (let index = 1; index < ordered.length; index++) expect(html.indexOf(ordered[index])).toBeGreaterThan(html.indexOf(ordered[index - 1]));
    expect(html.match(/data-annual-proof="full"/g)).toHaveLength(1);
    expect(html.match(/data-monthly-proof="compact"/g)).toHaveLength(1);
    expect(html.match(/data-monthly-proof="full"/g)).toHaveLength(1);
    expect(html.indexOf('data-annual-proof="full"')).toBeGreaterThan(html.indexOf('id="academic-highlights"'));
    expect(html.indexOf('data-monthly-proof="compact"')).toBeGreaterThan(html.indexOf('data-annual-proof="full"'));
    expect(html.indexOf('data-monthly-proof="compact"')).toBeLessThan(html.indexOf('id="family-voices"'));
    expect(html.indexOf('data-monthly-proof="full"')).toBeGreaterThan(html.indexOf('id="academic-evidence"'));
    expect(html.match(new RegExp(`data-monthly-language="${language}"`, "g"))).toHaveLength(2);
    for (const id of ["academic-evidence", "learning-details", "community-stories", "campus-experiences", "our-approach"]) {
      const tag = html.match(new RegExp(`<details[^>]*id="${id}"[^>]*>`))?.[0];
      expect(tag).toBeTruthy(); expect(tag).not.toContain("open=");
    }
    // Actual interview/poster/link coverage lives in homepageFamilyVoices.test.ts.
    expect(html.match(/id="parent-stories"/g)).toHaveLength(1);
    expect(html.match(/id="featured-proof-title"/g)).toHaveLength(1);
    expect(html).toContain('href="/media"');
    expect(html).toContain(language === "es" ? "Una solicitud de visita no es una cita confirmada" : "A visit request is not a confirmed appointment");
  });

  it("opens retained details and containing details before following an in-page discovery link", () => {
    class DetailsFixture { open = false; parentElement: DetailsFixture | null = null; }
    const parent = new DetailsFixture(); const target = new DetailsFixture(); target.parentElement = parent;
    vi.stubGlobal("HTMLDetailsElement", DetailsFixture);
    vi.stubGlobal("document", { getElementById: vi.fn().mockReturnValue(target) });
    const findMain = (node: React.ReactNode): React.ReactElement<Record<string, any>> | undefined => {
      if (!React.isValidElement(node)) return;
      const item = node as React.ReactElement<Record<string, any>>;
      if (item.type === "main") return item;
      for (const child of React.Children.toArray(item.props.children)) { const found = findMain(child); if (found) return found; }
    };
    let tree: React.ReactNode;
    function CaptureHome() { tree = Home(); return tree; }
    renderToStaticMarkup(React.createElement(CaptureHome));
    findMain(tree)!.props.onClick({ target: { closest: () => ({ hash: "#learning-details" }) } });
    expect(target.open).toBe(true); expect(parent.open).toBe(true);
    vi.unstubAllGlobals(); vi.stubGlobal("React", React);
  });

  it("renders English static labels without a translation dictionary or browser environment", () => {
    const html = render("en");
    for (const text of [
      "School should move", "Explore admissions", "Explore programs",
      "A MICRO ACADEMY. A WORLD OF POSSIBILITY.", "Adaptive support", "Our Philosophy",
      "Where Nature Meets Technology", "Critical Thinking: Solving real-world problems.",
      "Read Our Mission", "Global Community", "See UOIA in Motion",
      "Enrolment Open for 2026", "Begin Your Journey", "Apply Now", "Contact Us",
      "Athletics &amp; Leadership", "Our Programs", "See Full Schedule",
    ]) expect(html).toContain(text);
    expect(html).toContain('data-community-language="en"');
    expect(html).not.toContain("Inscripciones abiertas para 2026");
    expect(html).not.toContain("home.philosophy.");
  });

  it("renders complete native Spanish labels, program cards, and accessible image descriptions", () => {
    const html = render("es");
    for (const text of [
      "La escuela debe avanzar", "Conoce Admisiones", "Conoce nuestros programas",
      "UNA MICROACADEMIA. UN MUNDO DE POSIBILIDADES.", "Apoyo adaptativo", "Nuestra filosofía",
      "Donde la naturaleza se encuentra con la tecnología",
      "Pensamiento crítico: resolver problemas del mundo real.",
      "Expresión creativa: el arte como catalizador de la innovación.",
      "Ciudadanía global: comprender nuestro mundo interconectado.",
      "Conoce nuestra misión", "Comunidad global", "Descubre UOIA en acción",
      "Inscripciones abiertas para 2026", "Comienza tu camino",
      "Solicita admisión ahora", "Contáctanos", "Deportes y liderazgo",
      "Nuestros programas", "Ver el horario completo", "Academia de IA",
      "Solicita admisión a cualquier programa", "Explorar admisiones",
      "Estudiantes aprendiendo al aire libre en el jardín del campus",
      "Estudiantes de UOIA pintando juntos un mural lleno de color",
    ]) expect(html).toContain(text);
    for (const text of [
      "Enrolment Open for 2026", "Our Philosophy", "Powered", "Apply Now",
      "Students learning outdoors in the campus garden", "Atletismo y liderazgo",
    ]) expect(html).not.toContain(text);
    expect(html).toContain('data-community-language="es"');
  });

  it("preserves schedule times, quantitative claims, and named curricula in both languages", () => {
    for (const language of ["en", "es"] as const) {
      const html = render(language);
      for (const text of [
        "8:00 – 8:20", "8:25 – 8:45", "8:50 – 9:10", "9:15 – 9:35", "9:40 – 10:00",
        "10:00 AM – 1:00 PM", "20 WPM", "60+ WPM", "Lexile",
        "50+", "2026", "S.T.E.A.M.", "STEAM", "STEM", "Pomodoro",
        "LIOTA Institute", "Polyglot Magic", "Magic Languages Key",
        "FTI Football Bowl", "Liota Camps", "Solarpunk", "Conkal / Mérida",
      ]) expect(html).toContain(text);
      expect(html.match(/8:50 – 9:10/g)).toHaveLength(1);
      expect(html.match(/9:15 – 9:35/g)).toHaveLength(1);
      expect(html).toContain(language === "es" ? "de 5 horas" : "5-hour");
      expect(html).toContain(language === "es" ? "12 meses" : "12 months");
      expect(html).toContain(language === "es" ? "10 años" : "10 years");
      expect(html).toContain(language === "es" ? "4 a 18 años" : "4–18");
      expect(html).toContain("Universal One International Academy");
    }
  });

  it("keeps all destinations and external-link protections identical while language changes", () => {
    const english = render("en");
    const spanish = render("es");
    expect(anchors(spanish)).toEqual(anchors(english));
    for (const href of [
      "/apply", "/schedule-visit", "/ai-academy", "/polyglot", "/athletics",
      "/skateboard-academy", "/contact", "#existing-families",
      "/portal", "https://liotacamps.com",
      "https://universaloneacademy.com/about",
      "https://www.facebook.com/universaloneacademy/reviews",
      "https://www.youtube.com/@universalonemerida",
    ]) expect(anchors(spanish).map(anchor => anchor.href)).toContain(href);
    for (const anchor of anchors(spanish).filter(anchor => anchor.href?.startsWith("https:"))) {
      expect(anchor.target).toBe("_blank");
      expect(anchor.rel).toBe("noopener noreferrer");
    }
    for (const src of [
      "/manus-storage/uoia_playground_nature_b2a3c2ae.webp",
      "/manus-storage/uoia_mural_art_7cebb486.jpg",
    ]) {
      expect(english).toContain(`src="${src}"`);
      expect(spanish).toContain(`src="${src}"`);
    }
  });

  it("uses the shared language hook with no reload, local locale state, or external translation machinery", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage()");
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).not.toMatch(/\bt\(|useState\(|localStorage|sessionStorage|location\.reload|window\.location|fetch\(|translate\.google|googtrans|createElement\(["']script|innerHTML/);
    expect(source).not.toMatch(/key=\{(?:language|isSpanish)\}/);
    expect(source).not.toMatch(/Gap Year|Dallas/i);
  });
});
