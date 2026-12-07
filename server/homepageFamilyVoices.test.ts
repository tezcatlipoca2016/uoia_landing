import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const locale = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => locale }));
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
// Keep Home, both family features and the academic evidence real. SSR needs no
// browser, jsdom, network, database, or query provider for this public content.
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/CommunitySlideshow", () => ({
  default: ({ isSpanish }: { isSpanish: boolean }) =>
    React.createElement("div", { "data-community-language": isSpanish ? "es" : "en" }),
}));
vi.mock("@/components/HomeMerchSlider", () => ({ default: () => null }));
vi.mock("@/components/MicroAcademyPathways", () => ({ default: () => null }));
vi.mock("@/components/SocialMediaHub", () => ({ default: () => null }));
vi.mock("@/components/StudyTravelFeature", () => ({ default: () => null }));
vi.mock("@/components/UniversalOneOrigin", () => ({ default: () => null }));
vi.mock("@/components/SkateboardAcademyFeature", () => ({ default: () => null }));
vi.mock("@/components/UniForexCourseCard", () => ({ default: () => null }));
vi.mock("@/components/UOIASeekerFeature", () => ({ default: () => null }));
vi.mock("@/components/UniversityToursCarousel", () => ({ default: () => null }));
vi.mock("@/components/VideoCarousel", () => ({
  default: () => React.createElement("div", { "data-community-videos": "retained" }),
}));
vi.mock("@/components/WorldschoolCommunityFeature", () => ({ default: () => null }));

import Home from "../client/src/pages/Home";
import ParentStoriesFeature from "../client/src/components/ParentStoriesFeature";

const noNetwork = vi.fn(() => { throw new Error("Public homepage SSR must not request a network resource"); });
beforeAll(() => {
  vi.stubGlobal("React", React);
  vi.stubGlobal("fetch", noNetwork);
});
afterAll(() => vi.unstubAllGlobals());

// Independent owner-approved identities, quotes and poster pairings: importing
// the same story array as the component would not catch an accidental rewrite.
const originalStories = [
  {
    slug: "english-and-happiness", parent: "Mafer",
    poster: "/manus-storage/public/choice-poster_c8c24994.webp", width: "957", height: "1644",
    alt: {
      en: "Original testimonial portrait of Mafer, a UOIA mother wearing pink glasses",
      es: "Retrato original del testimonio de Mafer, madre de UOIA con lentes rosas",
    },
    title: { en: "Hearing her daughter speak English", es: "Escuchar a su hija hablar inglés" },
    role: { en: "Mother of two UOIA students", es: "Madre de dos estudiantes de UOIA" },
    quoteEs: "Escuchar a mi hija hablar inglés. Es maravilloso.",
    quoteEn: "Hearing my daughter speak English. It’s wonderful.",
    summary: {
      en: "Mafer shares why her daughter’s trial day mattered, the joy she sees in school, and the English conversations she now hears at home.",
      es: "Mafer comparte por qué fue importante el día de prueba de su hija, la alegría que ve al ir a la escuela y las conversaciones en inglés que ahora escucha en casa.",
    },
  },
  {
    slug: "a-different-way-to-learn", parent: "Eduardo",
    poster: "/manus-storage/public/father-poster_e7268e0a.webp", width: "951", height: "1654",
    alt: {
      en: "Original testimonial portrait of Eduardo, a UOIA father in a light shirt",
      es: "Retrato original del testimonio de Eduardo, padre de UOIA con camisa clara",
    },
    title: { en: "We all learn in different ways", es: "Todos aprendemos de diferentes formas" },
    role: { en: "Father of three UOIA students", es: "Padre de tres estudiantes de UOIA" },
    quoteEs: "Todos aprendemos de diferentes formas.", quoteEn: "We all learn in different ways.",
    summary: {
      en: "Eduardo reflects on the academy’s flexible approach, his children’s enthusiasm for school, and the English progress he has noticed in his family.",
      es: "Eduardo habla del enfoque flexible de la academia, el entusiasmo de sus hijos por ir a la escuela y los avances en inglés que ha observado en su familia.",
    },
  },
  {
    slug: "why-our-family-chose-uoia", parent: "Ale",
    poster: "/manus-storage/public/belonging-poster_73ee0971.webp", width: "1040", height: "1512",
    alt: {
      en: "Original testimonial portrait of Ale, a UOIA mother wearing a dark blazer",
      es: "Retrato original del testimonio de Ale, madre de UOIA con saco oscuro",
    },
    title: { en: "Why our family chose Universal One", es: "Por qué nuestra familia eligió Universal One" },
    role: { en: "Mother of three UOIA students", es: "Madre de tres estudiantes de UOIA" },
    quoteEs: "Pues que son independientes.", quoteEn: "That they’re independent.",
    summary: {
      en: "Ale explains what drew her family to the academy and the independence, creativity, music, sport, and English learning she sees in her three children.",
      es: "Ale explica qué llevó a su familia a elegir la academia y la independencia, creatividad, música, deporte y aprendizaje del inglés que ve en sus tres hijos.",
    },
  },
  {
    slug: "confidence-and-learning-at-their-pace", parent: "Andrea",
    poster: "/manus-storage/public/english-poster_88ed4c0d.webp", width: "938", height: "1677",
    alt: {
      en: "Original testimonial portrait of Andrea, a UOIA mother in an embroidered blouse",
      es: "Retrato original del testimonio de Andrea, madre de UOIA con blusa bordada",
    },
    title: { en: "Learning at their own pace", es: "Aprender a su propio ritmo" },
    role: { en: "Mother of two UOIA students", es: "Madre de dos estudiantes de UOIA" },
    quoteEs: "La libertad que tienen para precisamente aprender por lo que a ellas les gusta y que van a su ritmo.",
    quoteEn: "The freedom they have to learn through what they enjoy, and at their own pace.",
    summary: {
      en: "Andrea describes finding a nontraditional learning environment, the confidence she sees in her daughters, and learning guided by their interests and pace.",
      es: "Andrea describe cómo encontró un entorno de aprendizaje no tradicional, la confianza que ve en sus hijas y una educación que respeta sus intereses y su ritmo.",
    },
  },
] as const;

interface HtmlNode {
  tag: string;
  attributes: Record<string, string>;
  children: HtmlNode[];
  parent?: HtmlNode;
  text: string;
  position: number;
}
const decode = (text: string) => text
  .replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

// Track rendered ancestry, not source-string order: family features must be
// genuinely outside closed details even though their own excerpts may disclose
// an original-language source in a small nested details element.
function parseMarkup(html: string) {
  const root: HtmlNode = { tag: "root", attributes: {}, children: [], text: "", position: -1 };
  const stack = [root];
  const nodes: HtmlNode[] = [];
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  for (const match of html.matchAll(/<!--[\s\S]*?-->|<\/?[a-z][^>]*>|[^<]+/gi)) {
    const token = match[0];
    if (token.startsWith("<!--")) continue;
    if (token.startsWith("</")) {
      const index = stack.findLastIndex(node => node.tag === token.match(/^<\/([\w-]+)/)![1].toLowerCase());
      if (index > 0) stack.length = index;
    } else if (token.startsWith("<")) {
      const tag = token.match(/^<([\w-]+)/)![1].toLowerCase();
      const attributes: Record<string, string> = {};
      for (const attribute of token.matchAll(/\s([\w:-]+)(?:="([^"]*)")?/g)) attributes[attribute[1].toLowerCase()] = attribute[2] ?? "";
      const parent = stack[stack.length - 1];
      const node: HtmlNode = { tag, attributes, children: [], parent, text: "", position: match.index! };
      parent.children.push(node);
      nodes.push(node);
      if (!voidTags.has(tag) && !token.endsWith("/>")) stack.push(node);
    } else {
      for (const node of stack) node.text += token;
    }
  }
  return {
    html, nodes,
    byId(id: string) {
      const matches = nodes.filter(node => node.attributes.id === id);
      expect(matches, `one rendered #${id}`).toHaveLength(1);
      return matches[0];
    },
  };
}
function ancestors(node: HtmlNode) {
  const parents: HtmlNode[] = [];
  for (let parent = node.parent; parent; parent = parent.parent) parents.push(parent);
  return parents;
}
function within(nodes: HtmlNode[], parent: HtmlNode) {
  return nodes.filter(node => ancestors(node).includes(parent));
}
function expectVisible(node: HtmlNode) {
  for (const ancestor of [node, ...ancestors(node)]) {
    expect(ancestor.tag).not.toBe("details");
    expect(ancestor.attributes).not.toHaveProperty("hidden");
    expect(ancestor.attributes["aria-hidden"]).not.toBe("true");
  }
}
function render(language: "en" | "es") {
  locale.language = language;
  return parseMarkup(renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, React.createElement(Home))));
}
const languages = ["en", "es"] as const;

describe("homepage family voices visible beside authentic academic evidence", () => {
  it.each(languages)("places both real family features immediately below results and before programs in %s", language => {
    const page = render(language);
    const main = page.byId("main-content");
    const heroTitle = page.byId("homepage-hero-title");
    const hero = ancestors(heroTitle).find(node => node.tag === "section")!;
    const highlights = page.byId("academic-highlights");
    const voices = page.byId("family-voices");
    const stories = page.byId("parent-stories");
    const recommendations = page.byId("family-recommendations");
    const programs = page.byId("programs");
    expect(main.children.slice(0, 4)).toEqual([hero, highlights, voices, programs]);
    expect(voices.tag).toBe("div");
    expect(voices.attributes.lang).toBe(language);
    expect(voices.attributes.translate).toBe("no");
    expect(voices.attributes.class.split(/\s+/)).toContain("notranslate");
    expect(voices.children).toEqual([stories, recommendations]);
    expect(stories.tag).toBe("section");
    expect(recommendations.tag).toBe("section");
    for (const node of [highlights, voices, stories, recommendations]) expectVisible(node);
    const heading = page.byId("featured-proof-title");
    expect(heading.tag).toBe("h2");
    expect(ancestors(heading)).toContain(stories);
    expect(decode(heading.text)).toBe(language === "es"
      ? "Los datos cuentan una parte. Las familias cuentan su experiencia."
      : "The data tells one part. Families tell you how it feels.");
    expect(page.nodes.filter(node => node.attributes.class?.split(/\s+/).includes("public-featured-proof"))).toHaveLength(0);
    const ordered = [programs, page.byId("campuses"), page.byId("admissions-steps"), page.byId("home-faq-title"), page.byId("academic-evidence")];
    ordered.slice(1).forEach((node, index) => expect(node.position).toBeGreaterThan(ordered[index].position));
    const community = page.byId("community-stories");
    expect(community.tag).toBe("details");
    expect(community.attributes).not.toHaveProperty("open");
    const summary = community.children.find(node => node.tag === "summary")!;
    expect(decode(summary.text)).toMatch(language === "es" ? /videos.*(?:estudiant|comunidad)/i : /(?:student|community).*videos|videos.*(?:student|community)/i);
    expect(decode(summary.text)).not.toMatch(/parent|recomenda|familias|entrevistas/i);
    const communityNodes = within(page.nodes, community);
    expect(communityNodes.filter(node => node.attributes["data-community-videos"] === "retained")).toHaveLength(1);
    expect(communityNodes.some(node => ["family-voices", "parent-stories", "family-recommendations"].includes(node.attributes.id))).toBe(false);
    expect(communityNodes.some(node => "data-parent-story" in node.attributes)).toBe(false);
  });

  it.each(languages)("keeps all four approved posters, interview links, original excerpts and truthful family roles in %s", language => {
    const page = render(language);
    const stories = page.byId("parent-stories");
    const cards = page.nodes.filter(node => "data-parent-story" in node.attributes);
    expect(cards.map(node => node.attributes["data-parent-story"])).toEqual(originalStories.map(story => story.slug));
    const carousels = within(page.nodes, stories).filter(node => "data-family-carousel" in node.attributes);
    expect(carousels).toHaveLength(1);
    expect(carousels[0].attributes).toMatchObject({ role: "region", "aria-roledescription": language === "es" ? "carrusel" : "carousel", tabindex: "0" });
    expectVisible(carousels[0]);
    const selectors = within(page.nodes, stories).filter(node => "data-family-select" in node.attributes);
    expect(selectors.map(node => node.attributes["data-family-select"])).toEqual(originalStories.map(story => story.slug));
    expect(selectors.filter(node => node.attributes["aria-current"] === "true")).toHaveLength(1);
    expect(within(page.nodes, stories).filter(node => node.tag === "button" && /previous family|familia anterior|next family|siguiente familia/i.test(node.attributes["aria-label"] ?? ""))).toHaveLength(2);
    for (const [index, story] of originalStories.entries()) {
      const card = cards[index];
      expect(ancestors(card)).toContain(stories);
      expect(ancestors(card).some(node => node.tag === "details")).toBe(false);
      expect(card.attributes["aria-hidden"]).toBe(index === 0 ? "false" : "true");
      if (index === 0) {
        expectVisible(card);
        expect(card.attributes).not.toHaveProperty("inert");
      } else expect(card.attributes).toHaveProperty("inert");
      const nodes = within(page.nodes, card);
      const posters = nodes.filter(node => node.tag === "img");
      expect(posters).toHaveLength(1);
      expect(posters[0].attributes).toMatchObject({
        src: story.poster, width: story.width, height: story.height, loading: "lazy",
      });
      expect(decode(posters[0].attributes.alt)).toBe(story.alt[language]);
      expect(posters[0].attributes.class.split(/\s+/)).toContain("object-contain");
      expect(page.nodes.filter(node => node.tag === "img" && node.attributes.src === story.poster)).toHaveLength(1);
      const links = nodes.filter(node => node.tag === "a" && node.attributes.href === `/parent-stories/${story.slug}`);
      expect(links.length).toBeGreaterThanOrEqual(1);
      expect(links.some(node => /interview|entrevista/i.test(decode(node.text) + " " + decode(node.attributes["aria-label"] ?? "")))).toBe(true);
      expect(nodes.filter(node => /^h[2-6]$/.test(node.tag)).map(node => decode(node.text))).toContain(story.title[language]);
      expect(decode(card.text)).toContain(story.parent);
      expect(decode(card.text)).toContain(story.role[language]);
      const quotes = nodes.filter(node => node.tag === "blockquote");
      const quote = language === "es" ? story.quoteEs : story.quoteEn;
      expect(quotes).toHaveLength(1);
      expect(quotes[0].attributes.lang).toBe(language);
      expect(decode(quotes[0].text)).toBe(`“${quote}”`);
      expect(page.nodes.filter(node => node.tag === "blockquote" && decode(node.text).includes(quote))).toHaveLength(1);
      if (language === "en") {
        expect(decode(card.text)).toContain(story.quoteEn);
        expect(decode(card.text)).toMatch(/English translation|translation (?:of|from).*Spanish/i);
      } else {
        expect(decode(card.text)).not.toContain(story.quoteEn);
        expect(decode(card.text)).not.toMatch(/English translation/i);
      }
    }
    const interviewDestinations = within(page.nodes, stories)
      .filter(node => node.tag === "a" && /^\/parent-stories\//.test(node.attributes.href ?? ""))
      .map(node => node.attributes.href);
    expect([...new Set(interviewDestinations)]).toEqual(originalStories.map(story => `/parent-stories/${story.slug}`));
    expect(within(page.nodes, stories).some(node => node.tag === "a" && node.attributes.href === "/parent-stories")).toBe(true);
    expect(decode(stories.text)).toContain(language === "es" ? "Entrevista original en español" : "Original interview in Spanish");
    expect(decode(stories.text)).toContain(language === "es" ? "Experiencias personales, no garantías de resultados." : "Personal experiences, not guarantees of results.");
    expect(within(page.nodes, page.byId("family-voices")).some(node => ["video", "iframe", "audio"].includes(node.tag))).toBe(false);
    for (const link of within(page.nodes, page.byId("family-voices")).filter(node => node.tag === "a" && node.attributes.href?.startsWith("https:"))) {
      expect(link.attributes).toMatchObject({ target: "_blank", rel: "noopener noreferrer" });
    }
  });

  it.each(languages)("preserves the Facebook source, saved-selection context and honest recommendation attribution in %s", language => {
    const page = render(language);
    const recommendations = page.byId("family-recommendations");
    const nodes = within(page.nodes, recommendations);
    const source = nodes.filter(node => node.tag === "a" && node.attributes.href === "https://www.facebook.com/universaloneacademy/reviews");
    expect(source).toHaveLength(1);
    expect(source[0].attributes).toMatchObject({ target: "_blank", rel: "noopener noreferrer" });
    const copy = decode(recommendations.text);
    expect(copy).toContain(language === "es" ? "Recomendaciones seleccionadas de Facebook" : "Selected Facebook recommendations");
    expect(copy).toContain(language === "es" ? "No es un feed de Facebook en tiempo real." : "Not a live Facebook feed.");
    expect(copy).toContain(language === "es" ? "familias, un educador y un exalumno" : "families, an educator, and a former student");
    expect(copy).toContain("Lindseigh S.");
    expect(copy).toContain(language === "es" ? "Mamá de UOIA" : "UOIA parent");
    expect(copy).toContain(language === "es" ? "Recomendación pública en Facebook" : "Public Facebook recommendation");
    expect(copy).toContain(language === "es" ? "Traducción al español · original en inglés" : "Original in English");
    expect(copy).toContain("Amazing experience for my son. The school feels more like a family than a school. Perfect environment for kids in a new country, or learning a second language.");
    expect(nodes.filter(node => node.tag === "time").map(node => node.attributes.datetime)).toContain("2022-02");
    expect(copy).not.toMatch(/(?:5|five|cinco)[ -]stars?|cinco estrellas|aggregate|rating|puntuación|calificación|[45](?:\.\d)?\s*\/\s*5|[★☆]/i);
    expect(nodes.some(node => /AggregateRating|Rating/i.test(node.attributes.itemtype ?? ""))).toBe(false);
    expect(nodes.some(node => node.tag === "svg" && /lucide-star/.test(node.attributes.class ?? ""))).toBe(false);
    expect(nodes.some(node => node.attributes.role === "region" && /carousel|carrusel/.test(node.attributes["aria-roledescription"] ?? ""))).toBe(true);
    expect(nodes.filter(node => node.tag === "button" && /previous recommendation|recomendación anterior|next recommendation|siguiente recomendación/i.test(node.attributes["aria-label"] ?? ""))).toHaveLength(2);
  });

  it.each(languages)("preserves the original hero and one annual/compact September academic block in %s", language => {
    const page = render(language);
    const heroTitle = page.byId("homepage-hero-title");
    const hero = ancestors(heroTitle).find(node => node.tag === "section")!;
    expect(heroTitle.tag).toBe("h1");
    expect(page.nodes.filter(node => node.tag === "h1")).toHaveLength(1);
    expect(hero.attributes["aria-labelledby"]).toBe("homepage-hero-title");
    for (const text of language === "es" ? [
      "UNA MICROACADEMIA. UN MUNDO DE POSIBILIDADES.", "La escuela debe avanzar al ritmo de tu hijo.No al ritmo de una multitud.",
      "Núcleo académico de 2 horas", "Idiomas todos los días", "Comunidad internacional", "Apoyo adaptativo", "Enfoque bilingüe", "Aprendizaje práctico", "Revisión individual",
      "Dos horas de práctica académica con apoyo de IA y acompañamiento docente. Más espacio durante el día para idiomas, proyectos STEAM, creatividad y movimiento. En Universal One, el aprendizaje parte del nivel de tu hijo y se conecta con una comunidad internacional.",
    ] : [
      "A MICRO ACADEMY. A WORLD OF POSSIBILITY.", "School should move at your child’s pace.Not at the pace of a crowd.",
      "2-hour academic core", "Daily languages", "International community", "Adaptive support", "Bilingual focus", "Hands-on learning", "Individual review",
      "Two hours of AI-supported academic practice, guided by teachers. More room across the day for languages, STEAM projects, creativity, and movement. At Universal One, learning starts at your child’s level and connects them with an international community.",
    ]) expect(decode(hero.text)).toContain(text);
    const heroNodes = within(page.nodes, hero);
    expect(heroNodes.filter(node => node.attributes["data-community-language"] === language)).toHaveLength(1);
    for (const href of ["/apply", "#programs", "#academic-highlights", "/media"]) expect(heroNodes.some(node => node.tag === "a" && node.attributes.href === href)).toBe(true);
    const highlights = page.byId("academic-highlights");
    const annual = page.byId("annual-academic-evidence");
    const september = page.byId("september-learning-highlights");
    expect(highlights.children).toEqual([annual, september]);
    const annualMetrics = within(page.nodes, annual).find(node => "data-annual-metrics" in node.attributes)!;
    expect(annualMetrics.children).toHaveLength(6);
    ["40", "73,496", "75.54%", "40,538", "3,843", language === "es" ? "Hasta 110" : "Up to 110"].forEach((value, index) => {
      expect(annualMetrics.children[index].children.some(node => node.tag === "p" && decode(node.text) === value)).toBe(true);
    });
    for (const value of ["29", "6,506", "82.3%", "77"]) expect(within(page.nodes, september).filter(node => node.tag === "p" && decode(node.text) === value)).toHaveLength(1);
    const method = page.byId("two-hour-method");
    expect(ancestors(method)).toContain(annual);
    const fullMonthly = page.byId("monthly-learning-evidence");
    expect(ancestors(fullMonthly)).toContain(page.byId("academic-evidence"));
    expect(fullMonthly.position).toBeGreaterThan(page.byId("home-faq-title").position);
    const familyNodes = within(page.nodes, page.byId("family-voices"));
    expect(familyNodes.some(node => ["annual-academic-evidence", "september-learning-highlights", "monthly-learning-evidence", "two-hour-method"].includes(node.attributes.id))).toBe(false);
    expect(noNetwork).not.toHaveBeenCalled();
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it.each(languages)("leaves the asPage variant as the original full four-story library in %s", language => {
    locale.language = language;
    const library = parseMarkup(renderToStaticMarkup(React.createElement(ParentStoriesFeature, { asPage: true })));
    const cards = library.nodes.filter(node => "data-parent-story" in node.attributes);
    expect(cards.map(node => node.attributes["data-parent-story"])).toEqual(originalStories.map(story => story.slug));
    expect(library.nodes.filter(node => node.tag === "h1")).toHaveLength(1);
    expect(library.nodes.some(node => node.attributes.id === "featured-proof-title")).toBe(false);
    expect(library.nodes.filter(node => node.attributes["data-parent-story-share"] === "all")).toHaveLength(1);
    expect(library.nodes.some(node => node.attributes["aria-roledescription"] === "carousel")).toBe(false);
    originalStories.forEach((story, index) => {
      const nodes = within(library.nodes, cards[index]);
      expect(decode(cards[index].text)).toContain(story.summary[language]);
      expect(decode(cards[index].text)).toContain(story.title[language]);
      expect(nodes.some(node => node.tag === "img" && node.attributes.src === story.poster && decode(node.attributes.alt) === story.alt[language])).toBe(true);
      expect(nodes.filter(node => node.attributes["data-parent-story-share"] === story.slug)).toHaveLength(1);
      expect(nodes.some(node => node.tag === "a" && node.attributes.href === `/parent-stories/${story.slug}`)).toBe(true);
    });
    expect(library.nodes.some(node => ["video", "iframe"].includes(node.tag))).toBe(false);
    expect(noNetwork).not.toHaveBeenCalled();
  });
});
