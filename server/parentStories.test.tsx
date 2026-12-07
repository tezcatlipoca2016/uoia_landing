import { expectCentralOverlayWiring, expectNoOverlays } from "./frontendContractTestUtils";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "wouter";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  PARENT_STORIES, PARENT_STORY_ORIGIN, findParentStory, isParentTestimonialQuestion,
  normalizeStoryStart, parentStoryLinkCopy, parentStoryUrl, storyPath, suggestedParentStory,
} from "../shared/parentStories";
import ParentStoriesFeature from "../client/src/components/ParentStoriesFeature";
import ParentStoryShare from "../client/src/components/ParentStoryShare";
import ParentStoryQuestions from "../client/src/components/ParentStoryQuestions";
import ParentStories from "../client/src/pages/ParentStories";
import { navigationDescription, navigationLabel } from "../client/src/lib/navigationLocalization";

const languageState = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => languageState }));
vi.mock("@/components/NavBar", () => ({ default: () => React.createElement("nav", { "aria-label": "Test navigation" }) }));
vi.mock("@/components/Footer", () => ({ default: () => React.createElement("footer", null, "Test footer") }));
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

// These are approved pairings, not conclusions inferred from filename topics.
// Tests read source strings only: no poster or video files are opened or fetched.
const approved = [
  { parent: "Mafer", slug: "english-and-happiness", poster: "/manus-storage/public/choice-poster_c8c24994.webp", video: "/manus-storage/public/choice_5a161ab3.mp4" },
  { parent: "Eduardo", slug: "a-different-way-to-learn", poster: "/manus-storage/public/father-poster_e7268e0a.webp", video: "/manus-storage/public/father_f7dd6b91.mp4" },
  { parent: "Ale", slug: "why-our-family-chose-uoia", poster: "/manus-storage/public/belonging-poster_73ee0971.webp", video: "/manus-storage/public/belonging_574159d9.mp4" },
  { parent: "Andrea", slug: "confidence-and-learning-at-their-pace", poster: "/manus-storage/public/english-poster_88ed4c0d.webp", video: "/manus-storage/public/english_ccfb7aa7.mp4" },
];
const decodeHtml = (html: string) => html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const text = (html: string) => decodeHtml(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ");
const render = (element: React.ReactElement, language: "en" | "es") => {
  languageState.language = language;
  return renderToStaticMarkup(element);
};
const renderPage = (path: string, language: "en" | "es", search = "") => render(
  React.createElement(Router, { ssrPath: path, ssrSearch: search, children: React.createElement(ParentStories) }), language,
);
const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1];
const whatsappUrls = (html: string) => Array.from(html.matchAll(/href="(https:\/\/wa\.me\/[^\"]*)"/g), match => new URL(decodeHtml(match[1])).searchParams.get("text"));

// Small AST helpers avoid asserting an entire formatting-sensitive source line.
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const ast = (path: string) => ts.createSourceFile(path, source(path), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function jsxNodes(file: ts.SourceFile, tag: string): Array<ts.JsxElement | ts.JsxSelfClosingElement> {
  const matches: Array<ts.JsxElement | ts.JsxSelfClosingElement> = [];
  function visit(node: ts.Node) {
    if ((ts.isJsxElement(node) && node.openingElement.tagName.getText(file) === tag) ||
      (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === tag)) matches.push(node);
    ts.forEachChild(node, visit);
  }
  visit(file);
  return matches;
}
function insideForm(node: ts.Node, file: ts.SourceFile) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isJsxElement(parent) && /^(?:motion\.)?form$/.test(parent.openingElement.tagName.getText(file))) return true;
  }
  return false;
}

describe("approved original parent interviews", () => {
  it("keeps exactly four unique first-name identities and approved managed video/poster pairings", () => {
    expect(PARENT_STORIES).toHaveLength(4);
    expect(new Set(PARENT_STORIES.map(story => story.parent)).size).toBe(4);
    expect(new Set(PARENT_STORIES.map(story => story.slug)).size).toBe(4);
    expect(new Set(PARENT_STORIES.map(story => story.poster)).size).toBe(4);
    expect(new Set(PARENT_STORIES.map(story => story.video)).size).toBe(4);
    for (const pairing of approved) {
      const story = findParentStory(pairing.slug);
      expect(story).toMatchObject(pairing);
      expect(story!.parent).toMatch(/^[A-Za-z]+$/);
      expect(story!.posterWidth).toBeGreaterThan(0);
      expect(story!.posterHeight).toBeGreaterThan(story!.posterWidth);
    }
  });

  it("provides distinct native EN/ES copy and valid chapter times for every original", () => {
    for (const story of PARENT_STORIES) {
      expect(Number.isFinite(story.duration)).toBe(true);
      expect(story.duration).toBeGreaterThan(0);
      for (const copy of [story.role, story.topic, story.question, story.title, story.summary, story.posterAlt]) {
        expect(copy.en.trim()).not.toBe("");
        expect(copy.es.trim()).not.toBe("");
        expect(copy.en).not.toBe(copy.es);
      }
      expect(story.quoteEs.trim()).not.toBe("");
      expect(story.quoteEn).not.toBe(story.quoteEs);
      expect(story.quoteTime).toMatch(/^\d+:\d{2}$/);
      expect(story.chapters).toHaveLength(3);
      const starts = story.chapters.map(chapter => chapter.start);
      expect(starts).toEqual([...starts].sort((a, b) => a - b));
      for (const chapter of story.chapters) {
        expect(chapter.start).toBeGreaterThanOrEqual(0);
        expect(chapter.start).toBeLessThan(story.duration);
        const seconds = Math.floor(chapter.start);
        expect(chapter.time).toBe(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`);
        expect(chapter.label.en).not.toBe(chapter.label.es);
      }
    }
  });
});

describe("safe canonical story links and timestamps", () => {
  it.each([
    { value: 0, duration: 142.366667, expected: 0 },
    { value: 66.96, duration: 142.366667, expected: 66 },
    { value: 142.366667, duration: 142.366667, expected: 141 },
    { value: 999999, duration: 142.366667, expected: 141 },
    { value: -1, duration: 142.366667, expected: 0 },
    { value: Number.NaN, duration: 142.366667, expected: 0 },
    { value: Number.POSITIVE_INFINITY, duration: 142.366667, expected: 0 },
    { value: Number.NEGATIVE_INFINITY, duration: 142.366667, expected: 0 },
    { value: 12, duration: 0, expected: 0 },
    { value: 12, duration: -1, expected: 0 },
    { value: 12, duration: 0.5, expected: 0 },
  ])("normalizes $value seconds against $duration to $expected", ({ value, duration, expected }) => {
    expect(normalizeStoryStart(value, duration)).toBe(expected);
  });

  it("uses the production origin and normalizes timestamp links for every recognized story", () => {
    expect(PARENT_STORY_ORIGIN).toBe("https://universaloneacademy.com");
    expect(parentStoryUrl()).toBe(`${PARENT_STORY_ORIGIN}/parent-stories`);
    for (const story of PARENT_STORIES) {
      const canonical = `${PARENT_STORY_ORIGIN}/parent-stories/${story.slug}`;
      expect(storyPath(story.slug)).toBe(`/parent-stories/${story.slug}`);
      expect(parentStoryUrl(story.slug)).toBe(canonical);
      expect(parentStoryUrl(story.slug, 0)).toBe(canonical);
      expect(parentStoryUrl(story.slug, -50)).toBe(canonical);
      expect(parentStoryUrl(story.slug, Number.NaN)).toBe(canonical);
      expect(parentStoryUrl(story.slug, 9.99)).toBe(`${canonical}?t=9`);
      expect(parentStoryUrl(story.slug, 1e6)).toBe(`${canonical}?t=${Math.floor(story.duration) - 1}`);
    }
  });

  it.each(["not-a-story", "https://attacker.example/story", "//attacker.example", "../contact", "english-and-happiness?t=50", '<script>alert("x")</script>'])("does not turn unknown slug %s into a host or path injection", slug => {
    expect(findParentStory(slug)).toBeUndefined();
    expect(parentStoryUrl(slug, 90)).toBe(`${PARENT_STORY_ORIGIN}/parent-stories`);
    const html = render(React.createElement(ParentStoryShare, { slug, title: "Share safely", start: 90 }), "en");
    expect(whatsappUrls(html)).toEqual([`Share safely\n${PARENT_STORY_ORIGIN}/parent-stories`]);
  });
});

for (const language of ["en", "es"] as const) {
  const opposite = language === "en" ? "es" : "en";
  describe(`parent stories native ${language} rendering`, () => {
    it("renders four accessible native cards with original full-frame lazy posters, not embedded players", () => {
      const html = render(React.createElement(ParentStoriesFeature), language);
      expect(html).toContain('translate="no"');
      expect(html).toContain("notranslate");
      expect(html).toContain('role="list"');
      expect(html).toContain(`aria-label="${language === "es" ? "Entrevistas con familias" : "Family interviews"}"`);
      expect(html).toContain('href="/parent-stories"');
      const cards = html.match(/<article\b[\s\S]*?<\/article>/g) ?? [];
      expect(cards).toHaveLength(4);
      for (const story of PARENT_STORIES) {
        const card = cards.find(item => item.includes(`data-parent-story="${story.slug}"`));
        expect(card).toBeDefined();
        expect(card).toContain('role="listitem"');
        for (const copy of [story.title, story.topic, story.summary]) {
          expect(text(card!)).toContain(copy[language]);
          expect(text(card!)).not.toContain(copy[opposite]);
        }
        expect(card).toContain(`href="${storyPath(story.slug)}"`);
        expect(decodeHtml(card!)).toContain(`${language === "es" ? "Ver entrevista:" : "Watch interview:"} ${story.title[language]}`);
        const poster = card!.match(/<img\b[^>]*>/)?.[0] ?? "";
        expect(attribute(poster, "src")).toBe(story.poster);
        expect(decodeHtml(attribute(poster, "alt") ?? "")).toBe(story.posterAlt[language]);
        expect(attribute(poster, "width")).toBe(String(story.posterWidth));
        expect(attribute(poster, "height")).toBe(String(story.posterHeight));
        expect(attribute(poster, "loading")).toBe("lazy");
        expect(attribute(poster, "class")?.split(/\s+/)).toContain("object-contain");
        expect(whatsappUrls(card!)).toEqual([`${story.title[language]}\n${parentStoryUrl(story.slug)}`]);
      }
      expect(html).not.toMatch(/<video\b|<iframe\b|autoplay|object-cover/i);
      expect(text(html)).toContain(language === "es" ? "Experiencias personales, no garantías de resultados." : "Personal experiences, not guarantees of results.");
    });

    it("renders the library with one h1, all four stories and an all-stories share destination", () => {
      const html = renderPage("/parent-stories", language);
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html.match(/data-parent-story="/g)).toHaveLength(4);
      expect(html).toContain('data-parent-story-share="all"');
      expect(whatsappUrls(html)).toContain(`${language === "es" ? "Historias de familias — Universal One" : "Parent stories — Universal One"}\n${parentStoryUrl()}`);
      expect(html).not.toMatch(/<video\b|<form\b/i);
    });

    it.each(approved)("renders $parent with one native no-autoplay, preload-none, full-frame original player", pairing => {
      const story = findParentStory(pairing.slug)!;
      const html = renderPage(storyPath(story.slug), language);
      expect(html).toContain(`data-parent-story-detail="${story.slug}"`);
      expect(html.match(/<video\b/g)).toHaveLength(1);
      const player = html.match(/<video\b[^>]*>/)?.[0] ?? "";
      expect(attribute(player, "src")).toBe(pairing.video);
      expect(attribute(player, "poster")).toBe(pairing.poster);
      expect(player).toMatch(/\bcontrols(?:="")?(?:\s|>)/i);
      expect(player).toMatch(/\bplaysinline(?:="")?(?:\s|>)/i);
      expect(attribute(player, "preload")).toBe("none");
      expect(attribute(player, "class")?.split(/\s+/)).toContain("object-contain");
      expect(attribute(player, "class")?.split(/\s+/)).toContain("aspect-[9/16]");
      expect(decodeHtml(attribute(player, "aria-label") ?? "")).toBe(`${story.parent} — ${story.title[language]}`);
      expect(html).not.toMatch(/autoplay|object-cover|<iframe\b|<form\b/i);
      expect(text(html)).toContain(story.title[language]);
      expect(text(html)).toContain(story.role[language]);
      expect(text(html)).toContain(story.summary[language]);
      expect(text(html)).not.toContain(story.summary[opposite]);
      expect(html).toMatch(/<blockquote\b[^>]*lang="es"/);
      expect(text(html)).toContain(story.quoteEs);
      if (language === "en") {
        expect(text(html)).toContain(story.quoteEn);
        expect(text(html)).toContain("English translation of the Spanish excerpt.");
      } else {
        expect(text(html)).not.toContain(story.quoteEn);
        expect(text(html)).not.toContain("English translation of the Spanish excerpt.");
      }
      for (const chapter of story.chapters) {
        expect(text(html)).toContain(chapter.label[language]);
        expect(text(html)).not.toContain(chapter.label[opposite]);
        expect(text(html)).toContain(chapter.time);
      }
      for (const href of ["/parent-stories", "/schedule-visit", "/contact", ...PARENT_STORIES.filter(item => item.slug !== story.slug).map(item => storyPath(item.slug))]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(whatsappUrls(html)).toEqual([`${story.title[language]}\n${parentStoryUrl(story.slug)}`]);
      expect(text(html)).toContain(language === "es" ? "no garantizan resultados académicos ni de idiomas" : "not guarantees of academic or language outcomes");
    });

    it("offers normalized moment sharing without autoplay when loaded with a timestamp", () => {
      const story = PARENT_STORIES[3];
      const html = renderPage(storyPath(story.slug), language, "?t=66.96&utm_source=family");
      expect(whatsappUrls(html)).toEqual([
        `${story.title[language]}\n${parentStoryUrl(story.slug)}`,
        `${story.title[language]}\n${parentStoryUrl(story.slug, 66)}`,
      ]);
      expect(html).not.toMatch(/autoplay/i);
      const invalid = renderPage(storyPath(story.slug), language, "?t=not-a-time");
      expect(whatsappUrls(invalid)).toHaveLength(1);
    });

    it("renders an unknown-story recovery link without substituting another parent's video", () => {
      const html = renderPage("/parent-stories/unknown-parent", language);
      expect(text(html)).toContain(language === "es" ? "No encontramos esta historia" : "We could not find this story");
      expect(html).toContain('href="/parent-stories"');
      expect(html).not.toMatch(/<video\b|data-parent-story-detail|data-parent-story="/);
    });

    it("links native admissions questions to the correct stories without adding a form or media request", () => {
      for (const dark of [false, true]) {
        const html = render(React.createElement(ParentStoryQuestions, { dark }), language);
        expect(html).toContain("data-parent-story-questions");
        expect(html).toContain('translate="no"');
        expect(html.match(/<a\b/g)).toHaveLength(4);
        for (const story of PARENT_STORIES) {
          expect(html).toContain(`href="${storyPath(story.slug)}"`);
          expect(text(html)).toContain(story.question[language]);
          expect(text(html)).not.toContain(story.question[opposite]);
        }
        expect(html).not.toMatch(/<form\b|<input\b|<img\b|<video\b|<iframe\b/);
      }
    });

    it("renders local copy and safely encoded WhatsApp links for a timestamped share", () => {
      const title = 'Family & friends <together> "yes"';
      const html = render(React.createElement(ParentStoryShare, { slug: PARENT_STORIES[0].slug, title, start: 98.32 }), language);
      expect(text(html)).toContain(language === "es" ? "Copiar enlace" : "Copy link");
      expect(html).toContain('type="button"');
      const wrapper = html.match(/<div\b[^>]*data-parent-story-share="[^"]*"[^>]*>/)?.[0] ?? "";
      expect(attribute(wrapper, "class")?.split(/\s+/)).toContain("relative");
      expect(html).toMatch(/<span\b[^>]*role="status"[^>]*class="sr-only"/);
      expect(html).toContain('target="_blank" rel="noopener noreferrer"');
      expect(whatsappUrls(html)).toEqual([`${title}\n${parentStoryUrl(PARENT_STORIES[0].slug, 98)}`]);
      expect(html).not.toMatch(/<together>|<script\b|<form\b/);
    });
  });
}

describe("parent question suggestions", () => {
  it.each([
    ["Will my child learn English?", "Mafer"], ["¿Cómo avanzan en inglés?", "Mafer"],
    ["Are the children happy at school?", "Mafer"], ["¿Van con alegría?", "Mafer"],
    ["How does this build confidence?", "Andrea"], ["Aprender a su propio ritmo", "Andrea"],
    ["Can this help self-esteem?", "Andrea"], ["¿Cómo crece la confianza?", "Andrea"],
    ["Why did you choose this academy?", "Ale"], ["¿Por qué elegir UOIA?", "Ale"],
    ["How do children develop independence?", "Ale"], ["¿Desarrollan independencia?", "Ale"],
    ["Is this a traditional school?", "Eduardo"], ["¿Otra forma de aprender?", "Eduardo"],
    ["What do parents say?", "Eduardo"], ["¿Qué opinan las familias?", "Eduardo"],
    ["Show me parent testimonials.", "Eduardo"], ["Muéstrame testimonios de familias.", "Eduardo"],
  ])("matches %s to %s", (question, parent) => {
    expect(suggestedParentStory(question)?.parent).toBe(parent);
  });

  it.each(PARENT_STORIES)("routes both displayed EN/ES question labels back to $parent", story => {
    for (const language of ["en", "es"] as const) {
      expect(suggestedParentStory(story.question[language])?.slug, `${language}: ${story.question[language]}`).toBe(story.slug);
    }
  });

  it("does not invent a story for unrelated admissions, payment, or medical questions", () => {
    for (const question of ["", "Tuition and enrollment documents?", "Where is the campus?", "My payment status", "Can I see medical records?"]) {
      expect(suggestedParentStory(question)).toBeUndefined();
      expect(isParentTestimonialQuestion(question)).toBe(false);
    }
  });

  it("distinguishes testimonial requests from topic questions and emits exact native Markdown links", () => {
    for (const question of ["Show me reviews", "What do parents say?", "¿Qué dicen los papás?", "¿Qué opinan las familias?", "Muéstrame recomendaciones"]) expect(isParentTestimonialQuestion(question), question).toBe(true);
    expect(isParentTestimonialQuestion("How do they learn English?")).toBe(false);
    for (const story of PARENT_STORIES) {
      expect(parentStoryLinkCopy(story, "en")).toBe(`A parent shares their experience: [${story.title.en}](${parentStoryUrl(story.slug)}).`);
      expect(parentStoryLinkCopy(story, "es")).toBe(`Una familia comparte su experiencia: [${story.title.es}](${parentStoryUrl(story.slug)}).`);
    }
  });
});

describe("parent-story placement and source integration contracts", () => {
  it("places the homepage stories after academic highlights and before programs, the Facebook carousel and travel content", () => {
    const homePath = "client/src/pages/Home.tsx";
    const home = ast(homePath);
    const feature = jsxNodes(home, "ParentStoriesFeature");
    const carousel = jsxNodes(home, "ParentRecommendationsCarousel");
    expect(feature).toHaveLength(1);
    expect(carousel).toHaveLength(1);
    expect(feature[0].getStart()).toBeGreaterThan(source(homePath).indexOf('id="academic-highlights"'));
    expect(feature[0].getStart()).toBeLessThan(source(homePath).indexOf('<section id="programs"'));
    expect(feature[0].getText()).toContain("homepage");
    expect(feature[0].getStart()).toBeLessThan(carousel[0].getStart());
    expect(carousel[0].getStart()).toBeLessThan(jsxNodes(home, "StudyTravelFeature")[0].getStart());
    for (const tag of ["CommunitySlideshow", "SocialMediaHub", "VideoCarousel"]) expect(jsxNodes(home, tag)).toHaveLength(1);
    const authentic = source("client/src/components/ParentRecommendationsCarousel.tsx");
    expect(authentic).toContain("https://www.facebook.com/universaloneacademy/reviews");
    expect(authentic).toContain("Public Facebook recommendation");
  });

  it("connects public list/detail routes, native navigation and footer links, and suppresses story-page marketing overlays", () => {
    const app = source("client/src/App.tsx");
    for (const path of ["/parent-stories/:slug", "/parent-stories"]) {
      const routes = jsxNodes(ast("client/src/App.tsx"), "Route").map(node => node.getText());
      expect(routes.some(route => route.includes(`"${path}"`) && route.includes("component={ParentStories}"))).toBe(true);
    }
    expectCentralOverlayWiring();
    for (const path of ["/parent-stories", ...PARENT_STORIES.map(story => storyPath(story.slug))]) expectNoOverlays(path);
    expect(source("client/src/components/NavBar.tsx")).toContain('href: "/parent-stories"');
    const footer = source("client/src/components/Footer.tsx");
    expect(footer).toContain("NAV_LINKS");
    expect(footer).toContain("{groupLinks(group)}");
    const item = { label: "Parent Stories", desc: "Real parent interviews about learning, English, and school life" };
    expect(navigationLabel(item, "en")).toBe("Parent Stories");
    expect(navigationLabel(item, "es")).toBe("Testimonios de familias");
    expect(navigationDescription(item, "es")).toBe("Entrevistas reales sobre aprendizaje, inglés y vida en la academia");
  });

  it("adds question links outside existing admissions forms while preserving their submit handlers", () => {
    for (const path of ["client/src/pages/ScheduleVisit.tsx", "client/src/pages/Contact.tsx"]) {
      const file = ast(path);
      const questions = jsxNodes(file, "ParentStoryQuestions");
      expect(questions).toHaveLength(1);
      expect(insideForm(questions[0], file)).toBe(false);
      const forms = [...jsxNodes(file, "form"), ...jsxNodes(file, "motion.form")];
      expect(forms).toHaveLength(1);
      expect(forms[0].getText()).toMatch(/onSubmit=\{handleSubmit\}/);
      if (path.includes("ScheduleVisit")) {
        expect(questions[0].getStart()).toBeLessThan(forms[0].getStart());
        expect(file.text).toContain("trpc.admissions.scheduleVisit.useMutation");
        expect(file.text).toContain("preferredLanguage: language");
      } else {
        expect(questions[0].getStart()).toBeGreaterThan(forms[0].getEnd());
        expect(file.text).toContain("trpc.admissions.submit.useMutation");
        expect(file.text).toContain('inquiryType: "contact_form"');
      }
    }
  });

  it("normalizes metadata seeks and makes chapter playback an explicit button action with a direct-video error fallback", () => {
    const page = source("client/src/pages/ParentStories.tsx");
    expect(page).toMatch(/onLoadedMetadata=\{[\s\S]*?currentTime\s*=\s*normalizeStoryStart\(pendingSeek\.current,\s*story\.duration\)/);
    expect(page).toMatch(/onClick=\{\(\)\s*=>\s*jump\(chapter\.start\)\}/);
    expect(page).toMatch(/video\.current\.play\(\)\.catch\(/);
    expect(page).toMatch(/onError=\{\(\)\s*=>\s*setPlayError\(true\)\}/);
    expect(page).toContain("href={story.video}");
    const share = source("client/src/components/ParentStoryShare.tsx");
    expect(share).toContain("navigator.clipboard?.writeText");
    expect(share).toContain("navigator.clipboard.writeText(url)");
    expect(share).toMatch(/catch\s*\{\s*setManual\(true\)/);
    expect(share).toMatch(/<input\s+readOnly\s+value=\{url\}/);
    expect(share).not.toMatch(/window\.location|location\.origin/);
  });

  it("keeps private-data rejection ahead of deterministic testimonial replies and provides exact approved chat links", () => {
    const router = source("server/routers.ts");
    const chatStart = router.indexOf("const latestQuestion");
    const chat = router.slice(chatStart);
    expect(chatStart).toBeGreaterThan(-1);
    expect(chat.indexOf("if (privateDataRequest)")).toBeGreaterThan(-1);
    expect(chat.indexOf("if (privateDataRequest)")).toBeLessThan(chat.indexOf("suggestedParentStory(latestQuestion)"));
    expect(chat.indexOf("isParentTestimonialQuestion(latestQuestion)")).toBeLessThan(chat.indexOf("await seedPrograms()"));
    expect(chat).toContain("parentStoryLinkCopy(parentStory, input.language)");
    const knowledge = source("server/companyKnowledge.ts");
    for (const story of PARENT_STORIES) expect(knowledge).toContain(storyPath(story.slug));
    expect(knowledge).toContain("not guarantees");
    const companyChat = source("client/src/components/CompanyChat.tsx");
    expect(companyChat).toContain("Show me parent testimonials.");
    expect(companyChat).toContain("Muéstrame testimonios de familias.");
  });
});
