import { readFileSync } from "node:fs";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";

const state = vi.hoisted(() => ({
  language: "en",
  query: {
    data: [] as Array<Record<string, unknown>>,
    isLoading: false,
    error: null as Error | null,
  },
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));
vi.mock("@/lib/trpc", () => ({
  trpc: { cms: { publicBlog: { listPublished: { useQuery: () => state.query } } } },
}));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

import Blog from "../client/src/pages/Blog";

const source = readFileSync(
  new URL("../client/src/pages/Blog.tsx", import.meta.url),
  "utf8",
);
const render = () => renderToStaticMarkup(
  createElement(Router, { ssrPath: "/blog" }, createElement(Blog)),
);
const makePost = (category: string, id: number) => ({
  id,
  category,
  slug: `source-${id}`,
  title: `Original English title ${id}`,
  excerpt: `Original excerpt ${id}: “A verbatim report.”`,
  authorName: `Author Name ${id}`,
  coverImage: `https://example.com/original-image-${id}.jpg`,
  publishedAt: "2026-01-15T12:00:00Z",
});

describe("Blog native EN/ES localization", () => {
  beforeEach(() => {
    // The test config uses classic JSX; production Vite supplies automatic JSX.
    vi.stubGlobal("React", React);
    state.language = "en";
    state.query = { data: [], isLoading: false, error: null };
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["en", "UOIA News &amp; Updates", "Academy Blog", "No posts yet", "Apply Now"],
    ["es", "Noticias y novedades de UOIA", "Blog de la academia", "Aún no hay publicaciones", "Solicitar admisión"],
  ])("renders %s hero, empty state and enrollment CTA from shared language", (language, badge, heading, empty, cta) => {
    state.language = language;
    const html = render();
    for (const text of [badge, heading, empty, cta]) expect(html).toContain(text);
    expect(html).toContain("Universal One International Academy");
    expect(html).toContain('href="/apply"');
    expect(html).toContain(language === "es"
      ? "¡Vuelve pronto para conocer las noticias y novedades de UOIA!"
      : "Check back soon for news and updates from UOIA!");
  });

  it.each([
    ["en", "Could not load posts", "There was a problem fetching the blog posts. Please try again.", "Retry"],
    ["es", "No se pudieron cargar las publicaciones", "Ocurrió un problema al cargar las publicaciones del blog. Inténtalo de nuevo.", "Reintentar"],
  ])("renders %s error and retry labels", (language, heading, body, retry) => {
    state.language = language;
    state.query.error = new Error("Private server error must not be displayed");
    const html = render();
    for (const text of [heading, body, retry]) expect(html).toContain(text);
    expect(html).not.toContain(state.query.error.message);
  });

  it("localizes built-in category labels without translating custom categories or article records", () => {
    state.language = "es";
    state.query.data = ["athletics", "news", "announcements", "academics", "events", "alumni", "solarpunk", "polyglot", "steam", "Custom Editorial Category"].map(makePost);
    const html = render();
    for (const label of ["Todas las publicaciones", "Deportes", "Noticias", "Anuncios", "Vida académica", "Eventos", "Egresados", "Solarpunk", "Políglota", "STEAM", "Custom Editorial Category", "Destacado", "Leer artículo"])
      expect(html).toContain(label);
    expect(html).not.toContain("Atletismo");
    for (const post of state.query.data) {
      expect(html).toContain(post.title);
      expect(html).toContain(post.excerpt);
      expect(html).toContain(post.authorName);
      expect(html).toContain(`src="${post.coverImage}"`);
      expect(html).toContain(`alt="${post.title}"`);
      expect(html).toContain(`href="/blog/${post.slug}"`);
    }
    // Publication/source dates retain the original display and timestamp semantics.
    expect(html).toContain(new Date("2026-01-15T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }));
    expect(html).toContain(new Date("2026-01-15T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  });

  it("keeps the existing English labels and original hero facts", () => {
    state.query.data = [makePost("athletics", 1), makePost("Custom Editorial Category", 2)];
    const html = render();
    for (const text of ["All Posts", "athletics", "Custom Editorial Category", "Featured", "Read article", "Ready to Join UOIA?", "Apply for enrollment and begin your journey at Universal One International Academy."])
      expect(html).toContain(text);
    expect(source).toContain("Stories, announcements, and insights from Universal One International Academy — Mérida's premier STEAM, Polyglot, and Athletic institution.");
    expect(html).not.toContain("Deportes");
  });

  it("renders the loading branch in either language without exposing error or empty labels", () => {
    state.query.isLoading = true;
    for (const language of ["en", "es"]) {
      state.language = language;
      const html = render();
      expect(html).toContain("animate-pulse");
      expect(html).not.toContain("No posts yet");
      expect(html).not.toContain("Aún no hay publicaciones");
    }
  });

  it("retains category filtering identifiers and localizes both category-empty actions", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain('const { language } = useLanguage()');
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).toContain('trpc.cms.publicBlog.listPublished.useQuery()');
    expect(source).toContain('(posts ?? []).filter(p => p.category === selectedCategory)');
    expect(source).toContain('setSelectedCategory(cat === selectedCategory ? null : cat)');
    expect(source).toContain('Aún no hay publicaciones en la categoría "${categoryLabel(selectedCategory)}".');
    expect(source).toContain('No posts in the "${selectedCategory}" category yet.');
    expect(source).toContain('isSpanish ? "Ver todas las publicaciones" : "View all posts"');
    // Retry remains an explicit existing user action, never part of a language switch.
    expect(source).toContain('onClick={() => window.location.reload()}');
    expect(source).not.toMatch(/useEffect|setLanguage|switchLanguage|localStorage|sessionStorage|googtrans|translate\.google|fetch\(/);
  });
});
