import { CANONICAL_ORIGIN, resolveRoute } from "./routePolicy";
import { findParentStory, PARENT_STORIES } from "./parentStories";

export type RouteMetadataValue = { title: string; description: string; canonical?: string; robots: string; status: 200 | 404; heading: string; ogType: string; image?: string; imageAlt?: string; imageWidth?: number; imageHeight?: number; locale: string };
export function routeMetadata(input: string, language: "en" | "es" = "en"): RouteMetadataValue {
  const resolved = resolveRoute(input);
  if (!resolved || resolved.status === 404) {
    return { title: language === "es" ? "Página no disponible | Universal One" : "Page unavailable | Universal One", description: language === "es" ? "Esta página no está disponible. Visita el inicio o contacta a la academia." : "This page is unavailable. Visit the academy homepage or contact the academy.", heading: language === "es" ? "Página no disponible" : "Page unavailable", robots: "noindex, nofollow", status: 404, ogType: "website", locale: language === "es" ? "es_MX" : "en_US" };
  }
  const { route, canonicalPath } = resolved;
  const heading = route.title[language];
  const metadata: RouteMetadataValue = { title: `${heading}${route.page === "Home" ? "" : " | Universal One"}`, description: route.description[language], heading, robots: route.indexable ? "index, follow" : "noindex, nofollow", status: 200, ogType: "website", locale: language === "es" ? "es_MX" : "en_US" };
  if (route.privacy === "marketing" && route.indexable) metadata.canonical = `${CANONICAL_ORIGIN}${canonicalPath}`;
  if (route.page === "ParentStories") {
    const story = findParentStory(canonicalPath.split("/")[2]);
    const thumbnail = story ?? PARENT_STORIES[0];
    metadata.title = `${story?.title[language] ?? heading} | Universal One`;
    metadata.heading = story?.title[language] ?? heading;
    metadata.description = story?.summary[language] ?? metadata.description;
    metadata.ogType = story ? "video.other" : "website";
    metadata.image = `${CANONICAL_ORIGIN}${thumbnail.poster}`;
    metadata.imageAlt = thumbnail.posterAlt[language];
    metadata.imageWidth = thumbnail.posterWidth;
    metadata.imageHeight = thumbnail.posterHeight;
  }
  return metadata;
}
export const escapeRouteHtml = (value: string): string => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!));
export function routeHeadHtml(metadata: RouteMetadataValue): string {
  const escape = escapeRouteHtml;
  return `<title>${escape(metadata.title)}</title><meta name="description" content="${escape(metadata.description)}"><meta name="robots" content="${metadata.robots}"><meta name="referrer" content="no-referrer"><meta property="og:title" content="${escape(metadata.title)}"><meta property="og:description" content="${escape(metadata.description)}"><meta property="og:type" content="${metadata.ogType}"><meta property="og:site_name" content="Universal One International Academy"><meta property="og:locale" content="${metadata.locale}">${metadata.canonical ? `<link rel="canonical" href="${escape(metadata.canonical)}"><meta property="og:url" content="${escape(metadata.canonical)}">` : ""}${metadata.image ? `<meta property="og:image" content="${escape(metadata.image)}"><meta property="og:image:alt" content="${escape(metadata.imageAlt ?? "")}"><meta property="og:image:width" content="${metadata.imageWidth}"><meta property="og:image:height" content="${metadata.imageHeight}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${escape(metadata.image)}">` : `<meta name="twitter:card" content="summary">`}<meta name="twitter:title" content="${escape(metadata.title)}"><meta name="twitter:description" content="${escape(metadata.description)}">`;
}
