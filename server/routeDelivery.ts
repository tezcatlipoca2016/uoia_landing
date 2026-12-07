import type { Express } from "express";
import { CANONICAL_ORIGIN, publicSitemapPaths, resolveRoute } from "../shared/routePolicy";
import { escapeRouteHtml, routeHeadHtml, routeMetadata } from "../shared/routeMetadata";
import { cleanLegacyBookingUrl } from "../shared/chatTour";
import { parentStoryPreviewHtml } from "./parentStoryPreviews";

export function robotsText(): string {
  // Crawling is not an authorization boundary. Private HTML also carries noindex.
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /__manus__/\nDisallow: /admin\nDisallow: /cms\nDisallow: /portal\nDisallow: /track\nDisallow: /student\nDisallow: /journal\nDisallow: /enrollment\nDisallow: /payment-\nDisallow: /gap-year\nSitemap: ${CANONICAL_ORIGIN}/sitemap.xml\n`;
}
export function sitemapXml(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${publicSitemapPaths().map(path => `<url><loc>${escapeRouteHtml(`${CANONICAL_ORIGIN}${path}`)}</loc></url>`).join("")}</urlset>\n`;
}
export function registerRouteResources(app: Express): void {
  app.get("/robots.txt", (_req, res) => res.type("text/plain").set("Cache-Control", "no-cache").send(robotsText()));
  app.get("/sitemap.xml", (_req, res) => res.type("application/xml").set("Cache-Control", "no-cache").send(sitemapXml()));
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
  const links = resolved?.route.privacy === "marketing"
    ? '<a href="/ai-academy">AI Academy / Academia de IA</a> · <a href="/steam-curriculum">STEAM</a> · <a href="/polyglot">LIOTA Polyglot</a> · <a href="/athletics">Athletics / Atletismo</a> · <a href="/parent-stories">Parent stories / Historias de familias</a>' : "";
  return `<main><p>Universal One International Academy</p><h1>${escape(en.heading)}</h1><p>${escape(en.description)}</p><section lang="es-MX"><h2>${escape(es.heading)}</h2><p>${escape(es.description)}</p></section><nav aria-label="Academy links"><a href="/">Home / Inicio</a> · <a href="/apply">Admissions / Admisiones</a> · <a href="/schedule-visit">Request a visit / Solicitar una visita</a> · <a href="/contact">Contact / Contacto</a>${links ? `<p>${links}</p>` : ""}</nav></main>`;
}

export function composeRouteHtml(template: string, input: string): { html: string; status: 200 | 404; private: boolean; robots: string } {
  const resolved = resolveRoute(input);
  const metadata = routeMetadata(input);
  // Preserve existing original story previews/OG for every UA, not just social bots.
  const story = resolved?.route.page === "ParentStories" ? parentStoryPreviewHtml(resolved.canonicalPath.split("/")[2]) : undefined;
  const head = story?.match(/<head>([\s\S]*)<\/head>/)?.[1] ?? routeHeadHtml(metadata);
  const cleanHead = story ? head.replace(/<meta charset=[^>]*>|<meta name="viewport"[^>]*>/g, "") : head;
  let html = template.replace("<!--app-head-->", () => cleanHead).replace("<!--app-html-->", () => routeIntroHtml(input));
  // The dev collector captures input values/request bodies; omit only that script.
  // Keep the Manus platform runtime untouched pending provider review.
  html = html.replace(/<script\b[^>]*\bsrc=["']\/__manus__\/debug-collector\.js["'][^>]*>\s*<\/script>/gi, "");
  return { html, status: metadata.status, private: !resolved || resolved.route.privacy !== "marketing", robots: metadata.robots };
}
