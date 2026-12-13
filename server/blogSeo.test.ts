import { describe, expect, it } from "vitest";
import { blogDescription, blogPostArticleHtml, blogPostMetadata, blogSeoTitle, type BlogSeoPost } from "../shared/blogSeo";
import { routeHeadHtml } from "../shared/routeMetadata";
import { composeBlogPostHtml, composeRouteHtmlAsync, sitemapXml } from "./routeDelivery";

const shell = '<!doctype html><html><head><!--app-head--></head><body><div id="root"><!--app-html--></div><script src="/__manus__/debug-collector.js" defer></script><script id="platform-runtime">/* retained */</script></body></html>';

const post: BlogSeoPost = {
  slug: "a-practical-steam-lesson",
  title: "A Practical STEAM Lesson That Connects Engineering, Art and Family Learning",
  excerpt: "A detailed look at how hands-on engineering projects connect technical thinking with creative expression for academy families in Conkal and Mérida.",
  content: "<h1>Inside the project</h1><p>Learners test a simple bridge design, revise it, and explain their choices.</p><h2>What families notice</h2><p>Children practice persistence, communication, and the confidence to try again.</p>",
  coverImage: "/manus-storage/cms-images/example.png",
  category: "academics",
  tags: "STEAM, engineering, project-based learning",
  authorName: "UOIA Learning Team",
  publishedAt: "2026-09-01T12:00:00.000Z",
  updatedAt: "2026-09-02T12:00:00.000Z",
};

describe("published blog article SEO", () => {
  it("builds concise unique metadata and a canonical article URL", () => {
    const metadata = blogPostMetadata(post);
    expect(metadata.title.length).toBeGreaterThanOrEqual(30);
    expect(metadata.title.length).toBeLessThanOrEqual(60);
    expect(metadata.title).toContain("| UOIA");
    expect(metadata.description.length).toBeGreaterThanOrEqual(50);
    expect(metadata.description.length).toBeLessThanOrEqual(160);
    expect(metadata.canonical).toBe("https://universaloneacademy.com/blog/a-practical-steam-lesson");
    expect(metadata.robots).toContain("max-image-preview:large");
    expect(metadata.ogType).toBe("article");
    expect(metadata.image).toBe("https://universaloneacademy.com/manus-storage/cms-images/example.png");
    expect(metadata.articlePublishedTime).toBe("2026-09-01T12:00:00.000Z");
    expect(metadata.articleModifiedTime).toBe("2026-09-02T12:00:00.000Z");
  });

  it("never lets a modified date precede the publication date", () => {
    const metadata = blogPostMetadata({ ...post, updatedAt: "2026-08-01T12:00:00.000Z" });
    expect(metadata.articleModifiedTime).toBe("2026-09-01T12:00:00.000Z");
  });

  it("keeps a fallback description usable when the CMS excerpt is empty", () => {
    const description = blogDescription({ ...post, excerpt: "" });
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it("truncates long titles at a word boundary while preserving a brand suffix", () => {
    const title = blogSeoTitle("An Extremely Long Academy Article Title That Would Otherwise Exceed the Search Result Limit and Lose Its Brand");
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title.endsWith("| UOIA")).toBe(true);
  });

  it("renders one H1, a crawlable article body, breadcrumbs, and article social tags", () => {
    const html = composeBlogPostHtml(shell, post).html;
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain("Inside the project");
    expect(html).toContain("What families notice");
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('property="article:published_time"');
    expect(html).toContain('property="article:section" content="academics"');
    expect(html).not.toContain("debug-collector.js");
  });

  it("emits BlogPosting schema linked to the organization, website, page and breadcrumb", () => {
    const metadata = blogPostMetadata(post);
    expect(metadata.structuredData.map(node => node["@type"])).toEqual(expect.arrayContaining([
      "EducationalOrganization",
      "WebSite",
      "WebPage",
      "BreadcrumbList",
      "BlogPosting",
    ]));
    const article = metadata.structuredData.find(node => node["@type"] === "BlogPosting");
    expect(article).toMatchObject({
      headline: post.title,
      datePublished: "2026-09-01T12:00:00.000Z",
      dateModified: "2026-09-02T12:00:00.000Z",
      inLanguage: "en",
    });
    const breadcrumb = metadata.structuredData.find(node => node["@type"] === "BreadcrumbList");
    expect(JSON.stringify(breadcrumb)).toContain("https://universaloneacademy.com/blog");
  });

  it("adds published articles and cover images to the sitemap", () => {
    const xml = sitemapXml([{
      path: "/blog/a-practical-steam-lesson",
      lastmod: "2026-09-02",
      image: "https://universaloneacademy.com/manus-storage/cms-images/example.png",
      imageTitle: post.title,
    }]);
    expect(xml).toContain("<loc>https://universaloneacademy.com/blog/a-practical-steam-lesson</loc>");
    expect(xml).toContain("<lastmod>2026-09-02</lastmod>");
    expect(xml).toContain("<image:loc>https://universaloneacademy.com/manus-storage/cms-images/example.png</image:loc>");
  });

  it("keeps the article head escaped and free of language URL variants", () => {
    const html = routeHeadHtml(blogPostMetadata({ ...post, title: '<script>"&$&</script>' }));
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("hreflang");
  });

  it("returns a real 404 for a missing or unpublished slug", async () => {
    const rendered = await composeRouteHtmlAsync(shell, "/blog/definitely-not-a-published-article");
    expect(rendered.status).toBe(404);
    expect(rendered.robots).toBe("noindex, nofollow");
    expect(rendered.html).not.toContain('rel="canonical"');
  });
});
