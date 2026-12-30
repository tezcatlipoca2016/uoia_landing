import type { Express } from "express";
import { CANONICAL_ORIGIN, publicSitemapPaths, resolveRoute } from "../shared/routePolicy";
import { escapeRouteHtml, routeHeadHtml, routeMetadata } from "../shared/routeMetadata";
import { cleanLegacyBookingUrl } from "../shared/chatTour";
import { seoPageContent, type SeoFaq, type SeoImage, type SeoLink, type SeoPage, type SeoParagraph, type SeoSection } from "../shared/seoContent";
import { blogIndexPostsHtml, blogPostArticleHtml, blogPostMetadata, type BlogSeoPost } from "../shared/blogSeo";
import { findPublishedBlogPost, listPublishedBlogPosts, publishedBlogSitemapEntries, type BlogSitemapEntry } from "./blogDelivery";
import { parentStoryPreviewHtml } from "./parentStoryPreviews";
import { CONKAL_GUIDE_PATH, CONKAL_GUIDE_URL } from "../shared/conkalGuide";

export function robotsText(): string {
  // Crawling is not an authorization boundary. Private HTML also carries noindex.
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /__manus__/\nDisallow: /admin\nDisallow: /cms\nDisallow: /portal\nDisallow: /track\nDisallow: /student\nDisallow: /journal\nDisallow: /enrollment\nDisallow: /payment-\nDisallow: /gap-year\nDisallow: /software-license-confirmation\nDisallow: /new-family\nDisallow: /beca2026\nDisallow: /track-selection\nDisallow: /english-placement\nSitemap: ${CANONICAL_ORIGIN}/sitemap.xml\n`;
}

export function sitemapXml(extraEntries: BlogSitemapEntry[] = []): string {
  const lastmod = "2026-12-13";
  const staticEntries: BlogSitemapEntry[] = publicSitemapPaths().map(path => {
    const metadata = routeMetadata(path);
    return {
      path,
      lastmod,
      image: metadata.image,
      imageTitle: metadata.imageAlt ?? metadata.title,
    };
  });
  const entries = [...staticEntries, ...extraEntries].map(entry => {
    const image = entry.image
      ? `<image:image><image:loc>${escapeRouteHtml(entry.image)}</image:loc><image:title>${escapeRouteHtml(entry.imageTitle ?? "")}</image:title></image:image>`
      : "";
    return `<url><loc>${escapeRouteHtml(`${CANONICAL_ORIGIN}${entry.path}`)}</loc><lastmod>${escapeRouteHtml(entry.lastmod)}</lastmod>${image}</url>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${entries}</urlset>\n`;
}

export function registerRouteResources(app: Express): void {
  app.get("/robots.txt", (_req, res) => res.type("text/plain").set("Cache-Control", "no-cache").send(robotsText()));
  app.get(CONKAL_GUIDE_PATH, (_req, res) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow" }).redirect(302, CONKAL_GUIDE_URL);
  });
  app.get("/sitemap.xml", async (_req, res, next) => {
    try {
      const entries = await publishedBlogSitemapEntries();
      res.type("application/xml").set("Cache-Control", "no-cache").send(sitemapXml(entries));
    } catch (error) {
      next(error);
    }
  });
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const clean = cleanLegacyBookingUrl(req.originalUrl);
    if (clean) {
      res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }).redirect(303, clean);
      return;
    }
    if (req.path === "/index.html") {
      res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }).redirect(301, "/");
      return;
    }
    next();
  });
}

const renderLinks = (links: SeoLink[] | undefined): string => links?.length
  ? `<p>${links.map(link => `<a href="${escapeRouteHtml(link.href)}">${escapeRouteHtml(link.label)}</a>`).join(" · ")}</p>`
  : "";

const renderImage = (image: SeoImage | undefined, eager = false): string => image
  ? `<img src="${escapeRouteHtml(image.src)}" alt="${escapeRouteHtml(image.alt)}" width="${image.width}" height="${image.height}" loading="${eager ? "eager" : "lazy"}" decoding="async"${eager ? ' fetchpriority="high"' : ""} style="max-width:100%;height:auto">`
  : "";

const renderParagraph = (paragraph: SeoParagraph): string => typeof paragraph === "string"
  ? escapeRouteHtml(paragraph)
  : paragraph.map(part => typeof part === "string"
    ? escapeRouteHtml(part)
    : `<a href="${escapeRouteHtml(part.href)}">${escapeRouteHtml(part.label)}</a>`).join("");

const renderSection = (section: SeoSection): string => `<section><h2>${escapeRouteHtml(section.heading)}</h2>${section.body.map(paragraph => `<p>${renderParagraph(paragraph)}</p>`).join("")}${section.bullets?.length ? `<ul>${section.bullets.map(item => `<li>${escapeRouteHtml(item)}</li>`).join("")}</ul>` : ""}${renderImage(section.image)}${renderLinks(section.links)}</section>`;

const renderFaq = (faq: SeoFaq[] | undefined, heading: string): string => faq?.length
  ? `<section><h2>${escapeRouteHtml(heading)}</h2>${faq.map(item => `<section><h3>${escapeRouteHtml(item.question)}</h3><p>${escapeRouteHtml(item.answer)}</p>${item.href && item.linkLabel ? `<p><a href="${escapeRouteHtml(item.href)}">${escapeRouteHtml(item.linkLabel)}</a></p>` : ""}</section>`).join("")}</section>`
  : "";

function richPageHtml(input: string, content: SeoPage, spanish: SeoPage): string {
  const en = routeMetadata(input, "en");
  const es = routeMetadata(input, "es");
  const escape = escapeRouteHtml;
  return `<main id="main-content"><p><a href="/">Universal One International Academy</a> · ${escape(content.title)}</p><article lang="en"><h1>${escape(en.heading)}</h1><p>${escape(content.intro)}</p>${renderImage(content.image, true)}${content.sections.map(renderSection).join("")}${renderFaq(content.faq, "Frequently asked questions")}</article><section lang="es-MX"><h2>${escape(es.heading)}</h2><p>${escape(spanish.intro)}</p>${spanish.sections.map(renderSection).join("")}${renderFaq(spanish.faq, "Preguntas frecuentes")}</section><nav aria-label="Academy links"><a href="/">Home / Inicio</a> · <a href="/apply">Admissions / Admisiones</a> · <a href="/schedule-visit">Request a visit / Solicitar una visita</a> · <a href="/contact">Contact / Contacto</a> · <a href="/parent-stories">Parent stories / Historias de familias</a> · <a href="/blog">Blog</a></nav></main>`;
}

/** Crawler-visible introductory HTML, not a fabricated full SSR/data snapshot.
 * No private procedure, user data or document bytes are fetched here.
 * createRoot replaces this static introduction with the unchanged interactive UI.
 */
export function routeIntroHtml(input: string): string {
  const resolved = resolveRoute(input);
  if (resolved?.route.page === "ParentStories") {
    const slug = resolved.canonicalPath.split("/")[2];
    const original = parentStoryPreviewHtml(slug);
    if (original) return original.match(/<body>([\s\S]*)<\/body>/)?.[1] ?? "";
  }
  const en = routeMetadata(input, "en");
  const es = routeMetadata(input, "es");
  const escape = escapeRouteHtml;
  const content = resolved ? seoPageContent(resolved.route.page, "en") : undefined;
  const spanish = resolved ? seoPageContent(resolved.route.page, "es") : undefined;
  if (resolved && resolved.status === 200 && resolved.route.privacy === "marketing" && resolved.route.indexable && content && spanish) {
    return richPageHtml(input, content, spanish);
  }
  const links = resolved?.route.privacy === "marketing"
    ? '<a href="/ai-academy">AI Academy / Academia de IA</a> · <a href="/steam-curriculum">STEAM</a> · <a href="/polyglot">LIOTA Polyglot</a> · <a href="/athletics">Athletics / Atletismo</a> · <a href="/parent-stories">Parent stories / Historias de familias</a>'
    : "";
  return `<main><p>Universal One International Academy</p><h1>${escape(en.heading)}</h1><p>${escape(en.description)}</p><section lang="es-MX"><h2>${escape(es.heading)}</h2><p>${escape(es.description)}</p></section><nav aria-label="Academy links"><a href="/">Home / Inicio</a> · <a href="/apply">Admissions / Admisiones</a> · <a href="/schedule-visit">Request a visit / Solicitar una visita</a> · <a href="/contact">Contact / Contacto</a>${links ? `<p>${links}</p>` : ""}</nav></main>`;
}

export function composeRouteHtml(template: string, input: string): { html: string; status: 200 | 404; private: boolean; robots: string } {
  const resolved = resolveRoute(input);
  const metadata = routeMetadata(input);
  // Preserve existing original story previews/OG for every UA, not just social bots.
  const story = resolved?.route.page === "ParentStories" ? parentStoryPreviewHtml(resolved.canonicalPath.split("/")[2]) : undefined;
  const head = story?.match(/<head>([\s\S]*)<\/head>/)?.[1] ?? routeHeadHtml(metadata);
  const cleanHead = story ? head.replace(/<meta charset=[^>]*>|<meta name="viewport"[^>]*>/g, "") : head;
  return assembleRouteHtml(template, cleanHead, routeIntroHtml(input), metadata, !resolved || resolved.route.privacy !== "marketing");
}

function assembleRouteHtml(
  template: string,
  head: string,
  body: string,
  metadata: ReturnType<typeof routeMetadata>,
  privateRoute: boolean,
): { html: string; status: 200 | 404; private: boolean; robots: string } {
  let html = template.replace("<!--app-head-->", () => head).replace("<!--app-html-->", () => body);
  // The dev collector captures input values/request bodies; omit only that script.
  // Keep the Manus platform runtime untouched pending provider review.
  html = html.replace(/<script\b[^>]*\bsrc=["']\/__manus__\/debug-collector\.js["'][^>]*>\s*<\/script>/gi, "");
  return { html, status: metadata.status, private: privateRoute, robots: metadata.robots };
}

export function composeBlogPostHtml(template: string, post: BlogSeoPost): { html: string; status: 200 | 404; private: boolean; robots: string } {
  const metadata = blogPostMetadata(post);
  return assembleRouteHtml(template, routeHeadHtml(metadata), blogPostArticleHtml(post), metadata, false);
}

/** Published CMS articles need async database delivery; every other route stays synchronous. */
export async function composeRouteHtmlAsync(template: string, input: string): Promise<{ html: string; status: 200 | 404; private: boolean; robots: string }> {
  const resolved = resolveRoute(input);
  if (resolved?.route.page === "BlogPost" && resolved.status === 200 && resolved.route.privacy === "marketing") {
    const slug = resolved.canonicalPath.split("/")[2];
    const post = await findPublishedBlogPost(slug);
    if (!post) return composeRouteHtml(template, "/__blog-post-unavailable__");
    return composeBlogPostHtml(template, post);
  }
  if (resolved?.route.page === "Blog" && resolved.status === 200) {
    const rendered = composeRouteHtml(template, input);
    const posts = await listPublishedBlogPosts();
    if (!posts.length) return rendered;
    return { ...rendered, html: rendered.html.replace("</main>", () => `${blogIndexPostsHtml(posts)}</main>`) };
  }
  return composeRouteHtml(template, input);
}
