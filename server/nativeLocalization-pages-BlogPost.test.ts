import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import BlogPost from "../client/src/pages/BlogPost";

const mocks = vi.hoisted(() => ({
  language: "en" as "en" | "es",
  query: vi.fn(),
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: mocks.language }),
}));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/lib/trpc", () => ({
  trpc: { cms: { publicBlog: { getPublishedBySlug: { useQuery: mocks.query } } } },
}));
vi.mock("wouter", () => ({
  useParams: () => ({ slug: "original-article" }),
  Link: ({ href, children }: { href: string; children: React.ReactNode }) =>
    React.createElement("a", { href }, children),
}));

const article = {
  title: "Original English article title",
  excerpt: "An author's unmodified excerpt: tuition $1,234 MXN.",
  content: '<p>“An official report quoted verbatim.”</p><p>Source: December 5, 2026</p><a href="https://example.com/original-source">Original source</a>',
  authorName: "María Original",
  coverImage: "https://example.com/original-cover.jpg",
  category: "athletics",
  tags: "Original English tag, etiqueta original",
  publishedAt: "2026-12-05T12:00:00.000Z",
};

const source = readFileSync(resolve(process.cwd(), "client/src/pages/BlogPost.tsx"), "utf8");
const render = () => renderToStaticMarkup(React.createElement(BlogPost));

// The server test runner uses the classic JSX transform.
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => {
  mocks.language = "en";
  mocks.query.mockReset();
  mocks.query.mockReturnValue({ data: article, isLoading: false, error: null });
});

describe("BlogPost native localization", () => {
  it.each([
    { language: "en" as const, back: "Back to Blog", share: "Share", all: "All Posts", apply: "Apply to UOIA", category: "athletics", locale: "en-US" },
    { language: "es" as const, back: "Volver al blog", share: "Compartir", all: "Todos los artículos", apply: "Solicitar admisión a UOIA", category: "Deportes", locale: "es-MX" },
  ])("renders native $language controls without translating authored data", ({ language, back, share, all, apply, category, locale }) => {
    mocks.language = language;
    const html = render();
    for (const label of [back, share, all, apply, category]) expect(html).toContain(label);
    expect(html).toContain(article.title);
    expect(html).toContain("An author&#x27;s unmodified excerpt: tuition $1,234 MXN.");
    expect(html).toContain(article.content);
    expect(html).toContain(article.authorName);
    expect(html).toContain(article.coverImage);
    expect(html).toContain(`alt="${article.title}"`);
    expect(html).toContain("Original English tag");
    expect(html).toContain("etiqueta original");
    expect(html).toContain(new Date(article.publishedAt).toLocaleDateString(locale, {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    }));
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="/apply"');
    expect(mocks.query).toHaveBeenCalledWith({ slug: "original-article" }, { enabled: true });
  });

  it.each([
    { language: "en" as const, title: "Post not found", description: "This article may have been removed or the link is incorrect.", back: "Back to Blog", loading: "Loading article..." },
    { language: "es" as const, title: "Artículo no encontrado", description: "Es posible que este artículo se haya eliminado o que el enlace sea incorrecto.", back: "Volver al blog", loading: "Cargando artículo..." },
  ])("localizes missing, failed, and loading states in $language", ({ language, title, description, back, loading }) => {
    mocks.language = language;
    for (const error of [null, new Error("Private API error must not be shown")]) {
      mocks.query.mockReturnValue({ data: null, isLoading: false, error });
      const html = render();
      for (const label of [title, description, back]) expect(html).toContain(label);
      expect(html).not.toContain("Private API error");
      expect(html).toContain('href="/blog"');
    }
    mocks.query.mockReturnValue({ data: null, isLoading: true, error: null });
    const html = render();
    expect(html).toContain('role="status"');
    expect(html).toContain(`aria-label="${loading}"`);
  });

  it.each([
    ["news", "Noticias"], ["announcements", "Avisos"], ["athletics", "Deportes"],
    ["academics", "Vida académica"], ["events", "Eventos"], ["alumni", "Egresados"],
    ["solarpunk", "Solarpunk"], ["polyglot", "Políglota"], ["steam", "S.T.E.A.M."],
  ])("localizes the predefined %s category without changing its English value", (category, spanishLabel) => {
    mocks.query.mockReturnValue({ data: { ...article, category }, isLoading: false, error: null });
    expect(render()).toContain(`>${category}</span>`);
    mocks.language = "es";
    expect(render()).toContain(`>${spanishLabel}</span>`);
  });

  it("preserves custom category text and absent optional content", () => {
    mocks.language = "es";
    mocks.query.mockReturnValue({ data: { ...article, category: "Custom editorial category", excerpt: null, content: null, tags: null, coverImage: null, publishedAt: null }, isLoading: false, error: null });
    const html = render();
    expect(html).toContain("Custom editorial category");
    expect(html).toContain("Compartir");
    expect(html).not.toContain(article.coverImage);
    expect(html).not.toContain("Invalid Date");
  });

  it("sanitizes legacy stored HTML in SSR while preserving legitimate editor formatting and links", () => {
    mocks.query.mockReturnValue({ data: {
      ...article,
      content: '<h2 style="text-align:center">Artículo</h2><p><strong>Welcome</strong><u>Hola</u></p><a href="https://example.com/source">Source</a><script>alert(1)</script><img src="https://example.com/safe.jpg" onerror="alert(1)"><a href="jav&#x61;script:alert(1)">Bad</a><iframe srcdoc="bad"></iframe><svg onload="alert(1)"></svg>',
    }, isLoading: false, error: null });
    const html = render();
    expect(html).toContain('<h2 style="text-align:center">Artículo</h2>');
    expect(html).toContain('<strong>Welcome</strong><u>Hola</u>');
    expect(html).toContain('href="https://example.com/source"');
    expect(html).toContain('src="https://example.com/safe.jpg"');
    expect(html).not.toMatch(/<script|<iframe|<svg onload|\sonerror=|\sonload=|srcdoc=|javascript:/i);
  });

  it("uses only shared language state and leaves query, content, and share sources intact", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage();");
    expect(source).toContain('const isSpanish = language === "es";');
    expect(source).toContain('dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(post.content ?? "") }}');
    expect(source).toContain('src={post.coverImage} alt={post.title}');
    expect(source).toContain("navigator.share({ title: post?.title, url: window.location.href });");
    expect(source).toContain("navigator.clipboard.writeText(window.location.href);");
    expect(source).not.toMatch(/useState|useEffect|localStorage|sessionStorage|location\.reload|fetch\(|googleTranslate|translate\.google|key=\{language\}/);
  });
});
