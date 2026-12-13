import { sanitizeRichTextHtml } from "./htmlSafety";
import { CANONICAL_ORIGIN } from "./routePolicy";
import type { RouteMetadataValue } from "./routeMetadata";
import { PUBLIC_ROBOTS } from "./routeMetadata";
import { routeStructuredData } from "./routeStructuredData";
import { clampDescription, DEFAULT_SOCIAL_IMAGE } from "./seoContent";

export type BlogSeoPost = {
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  category: string | null;
  tags: string | null;
  authorName: string | null;
  publishedAt: Date | string | null;
  updatedAt: Date | string | null;
};

const decodeBasicEntities = (value: string): string => value
  .replace(/&nbsp;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'");

export const absoluteBlogUrl = (value: string): string => value.startsWith("http://") || value.startsWith("https://")
  ? value
  : `${CANONICAL_ORIGIN}${value.startsWith("/") ? "" : "/"}${value}`;

export const blogPostPath = (slug: string): string => `/blog/${encodeURIComponent(slug)}`;

export function plainTextFromBlogHtml(html: string): string {
  const sanitized = sanitizeRichTextHtml(html || "");
  return decodeBasicEntities(sanitized.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/** Keep titles within the 30-60 character range used by the rest of the site. */
export function blogSeoTitle(title: string): string {
  const normalized = title.replace(/\s+/g, " ").trim();
  const suffix = " | UOIA";
  if (normalized.length + suffix.length <= 60) return `${normalized}${suffix}`;
  const available = 60 - suffix.length;
  const sliced = normalized.slice(0, available).trimEnd();
  const boundary = sliced.lastIndexOf(" ");
  const base = (boundary >= 30 ? sliced.slice(0, boundary) : sliced).replace(/[.,;:!?-]+$/, "");
  return `${base}${suffix}`;
}

export function blogDescription(post: BlogSeoPost): string {
  const excerpt = (post.excerpt ?? "").replace(/\s+/g, " ").trim();
  const body = plainTextFromBlogHtml(post.content);
  const candidate = excerpt.length >= 50 ? excerpt : body || excerpt;
  const withContext = candidate.length >= 50
    ? candidate
    : `${candidate} Read this academy article from Universal One International Academy in Conkal, Mérida.`.trim();
  return clampDescription(withContext);
}

function blogImageType(image: string): string {
  const path = image.split("?")[0].toLowerCase();
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.endsWith(".gif")) return "image/gif";
  if (path.endsWith(".avif")) return "image/avif";
  return "image/jpeg";
}

function isoDate(value: Date | string | null): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function effectiveModified(published: string | undefined, updated: string | undefined): string | undefined {
  if (!published) return updated;
  if (!updated) return published;
  return updated < published ? published : updated;
}

function blogKeywords(post: BlogSeoPost): string[] {
  const tags = (post.tags ?? "").split(",").map(tag => tag.trim()).filter(Boolean);
  const category = post.category?.trim();
  const values = [
    ...tags,
    ...(category ? [category] : []),
    "academia internacional Mérida",
    "escuela STEAM Yucatán",
    "Universal One International Academy",
    "Conkal Mérida",
    "international academy Yucatán",
    "Mérida families",
  ];
  return Array.from(new Set(values.map(value => value.toLowerCase() === "steam" ? "STEAM" : value))).slice(0, 8);
}

function blogPostingSchema(post: BlogSeoPost, metadata: RouteMetadataValue, canonical: string): Record<string, unknown> {
  const published = isoDate(post.publishedAt);
  const modified = effectiveModified(published, isoDate(post.updatedAt));
  const organizationId = `${CANONICAL_ORIGIN}/#organization`;
  return {
    "@type": "BlogPosting",
    "@id": `${canonical}#article`,
    headline: post.title,
    description: metadata.description,
    image: metadata.image ? [metadata.image] : undefined,
    datePublished: published,
    dateModified: modified,
    author: {
      "@type": "Person",
      name: post.authorName?.trim() || "Universal One International Academy",
    },
    publisher: { "@id": organizationId },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${canonical}#webpage` },
    isPartOf: { "@id": `${CANONICAL_ORIGIN}/#website` },
    about: { "@id": organizationId },
    articleSection: post.category ?? "Academy news",
    keywords: metadata.keywords.join(", "),
    inLanguage: "en",
  };
}

/** Per-article head values. Articles are English-language CMS content on one bilingual URL. */
export function blogPostMetadata(post: BlogSeoPost): RouteMetadataValue {
  const canonical = `${CANONICAL_ORIGIN}${blogPostPath(post.slug)}`;
  const image = absoluteBlogUrl(post.coverImage || DEFAULT_SOCIAL_IMAGE);
  const published = isoDate(post.publishedAt);
  const modified = effectiveModified(published, isoDate(post.updatedAt));
  const articleTags = (post.tags ?? "").split(",").map(tag => tag.trim()).filter(Boolean).slice(0, 6);
  const metadata: RouteMetadataValue = {
    title: blogSeoTitle(post.title),
    description: blogDescription(post),
    keywords: blogKeywords(post),
    canonical,
    robots: PUBLIC_ROBOTS,
    status: 200,
    heading: post.title,
    ogType: "article",
    image,
    imageAlt: post.coverImage ? `Cover image for ${post.title}` : "Universal One International Academy in Conkal, Mérida, Yucatán",
    imageType: blogImageType(image),
    locale: "en_US",
    structuredData: [],
    articlePublishedTime: published,
    articleModifiedTime: modified,
    articleSection: post.category ?? "Academy news",
    articleTags: articleTags.length ? articleTags : (post.category ? [post.category] : undefined),
    articleAuthor: post.authorName?.trim() || "Universal One International Academy",
  };
  const graph = routeStructuredData({
    page: "BlogPost",
    canonicalPath: blogPostPath(post.slug),
    title: metadata.title,
    heading: post.title,
    description: metadata.description,
    image: metadata.image?.replace(CANONICAL_ORIGIN, ""),
    language: "en",
  });
  const webPage = graph.find(node => node["@type"] === "WebPage");
  if (webPage) {
    const published = isoDate(post.publishedAt);
    const modified = effectiveModified(published, isoDate(post.updatedAt));
    if (published) webPage.datePublished = published;
    if (modified) webPage.dateModified = modified;
  }
  graph.push(blogPostingSchema(post, metadata, canonical));
  metadata.structuredData = graph;
  return metadata;
}

const escape = (value: string): string => value.replace(/[&<>"']/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
})[character]!);

function articleBody(post: BlogSeoPost): string {
  // Stored rich text is sanitized with the same allowlist used by the client.
  // Normalize any CMS heading level one so the page retains exactly one H1.
  return sanitizeRichTextHtml(post.content || "")
    .replace(/<h1(\s[^>]*)?>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");
}

/** Crawler-visible article body and breadcrumbs, not a fabricated client data snapshot. */
export function blogPostArticleHtml(post: BlogSeoPost): string {
  const canonical = `${CANONICAL_ORIGIN}${blogPostPath(post.slug)}`;
  const published = isoDate(post.publishedAt);
  const author = post.authorName?.trim() || "Universal One International Academy";
  const excerpt = post.excerpt?.trim();
  return `<main id="main-content"><nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/blog">Blog</a> › <span>${escape(post.title)}</span></nav><article lang="en"><h1>${escape(post.title)}</h1><p><time datetime="${escape(published ?? "")}">${escape(published?.slice(0, 10) ?? "")}</time> · ${escape(author)}${post.category ? ` · ${escape(post.category)}` : ""}</p>${excerpt ? `<p><strong>${escape(excerpt)}</strong></p>` : ""}<div class="article-body">${articleBody(post)}</div></article><nav aria-label="Academy links"><a href="/blog">All articles</a> · <a href="/apply">Apply to UOIA</a> · <a href="/schedule-visit">Request a visit</a> · <a href="/contact">Contact</a> · <a href="${escape(canonical)}">Canonical article URL</a></nav></main>`;
}

export function blogIndexPostsHtml(posts: BlogSeoPost[]): string {
  if (!posts.length) return "";
  const items = posts.map(post => `<li><a href="${escape(blogPostPath(post.slug))}">${escape(post.title)}</a>${post.excerpt ? ` — ${escape(post.excerpt)}` : ""}</li>`).join("");
  return `<section><h2>Latest academy articles</h2><p>Read published stories and educational insights from Universal One International Academy.</p><ul>${items}</ul></section>`;
}
