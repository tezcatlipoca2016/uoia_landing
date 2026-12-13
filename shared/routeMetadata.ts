import { CANONICAL_ORIGIN, resolveRoute } from "./routePolicy";
import { findParentStory, PARENT_STORIES } from "./parentStories";
import { clampDescription, DEFAULT_SOCIAL_IMAGE, seoPageContent } from "./seoContent";
import { routeStructuredData } from "./routeStructuredData";

export type RouteMetadataValue = {
  title: string;
  description: string;
  keywords: string[];
  canonical?: string;
  robots: string;
  status: 200 | 404;
  heading: string;
  ogType: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageType?: string;
  locale: string;
  structuredData: Record<string, unknown>[];
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  articleSection?: string;
  articleTags?: string[];
  articleAuthor?: string;
};

const SOCIAL_IMAGE_WIDTH = 1200;
const SOCIAL_IMAGE_HEIGHT = 630;
export const PUBLIC_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export function routeMetadata(input: string, language: "en" | "es" = "en"): RouteMetadataValue {
  const resolved = resolveRoute(input);
  if (!resolved || resolved.status === 404) {
    return {
      title: language === "es" ? "Página no disponible | Universal One" : "Page unavailable | Universal One",
      description: language === "es" ? "Esta página no está disponible. Visita el inicio o contacta a la academia." : "This page is unavailable. Visit the academy homepage or contact the academy.",
      keywords: [],
      heading: language === "es" ? "Página no disponible" : "Page unavailable",
      robots: "noindex, nofollow",
      status: 404,
      ogType: "website",
      locale: language === "es" ? "es_MX" : "en_US",
      structuredData: [],
    };
  }

  const { route, canonicalPath } = resolved;
  const content = seoPageContent(route.page, language);
  const story = route.page === "ParentStories" && canonicalPath !== "/parent-stories"
    ? findParentStory(canonicalPath.split("/")[2])
    : undefined;
  const heading = story?.title[language] ?? route.title[language];
  const title = story
    ? `${story.title[language]} | UOIA`
    : content?.title ?? `${heading}${route.page === "Home" ? "" : " | Universal One"}`;
  const description = story
    ? clampDescription(story.summary[language])
    : content?.description ?? clampDescription(route.description[language]);
  const keywords = story
    ? [
        language === "es" ? "historias de familias UOIA" : "UOIA parent stories",
        language === "es" ? "experiencias de familias Mérida" : "Mérida international academy families",
        language === "es" ? "entrevistas padres academia" : "parent interviews international school",
        story.topic[language],
      ]
    : content?.keywords ?? [
        language === "es" ? "academia internacional Mérida" : "international academy Mérida",
        language === "es" ? "educación privada Yucatán" : "private school Yucatán",
        language === "es" ? "Universal One International Academy" : "Universal One International Academy",
      ];
  const thumbnail = story ?? PARENT_STORIES[0];
  const image = story
    ? `${CANONICAL_ORIGIN}${thumbnail.poster}`
    : route.privacy === "marketing" && route.indexable
      ? `${CANONICAL_ORIGIN}${DEFAULT_SOCIAL_IMAGE}`
      : undefined;
  const metadata: RouteMetadataValue = {
    title,
    description,
    keywords,
    heading,
    robots: route.indexable ? PUBLIC_ROBOTS : "noindex, nofollow",
    status: 200,
    ogType: story ? "video.other" : "website",
    locale: language === "es" ? "es_MX" : "en_US",
    image,
    imageAlt: story
      ? thumbnail.posterAlt[language]
      : "Universal One International Academy in Conkal, Mérida, Yucatán",
    imageWidth: story ? thumbnail.posterWidth : SOCIAL_IMAGE_WIDTH,
    imageHeight: story ? thumbnail.posterHeight : SOCIAL_IMAGE_HEIGHT,
    imageType: story ? "image/webp" : "image/jpeg",
    structuredData: [],
  };
  if (route.privacy === "marketing" && route.indexable) {
    metadata.canonical = `${CANONICAL_ORIGIN}${canonicalPath}`;
    metadata.structuredData = routeStructuredData({
      page: route.page,
      canonicalPath,
      title,
      heading,
      description,
      image: image ? image.replace(CANONICAL_ORIGIN, "") : undefined,
      language,
      slug: story?.slug,
    });
  }
  return metadata;
}

export const escapeRouteHtml = (value: string): string => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!));

export function serializeRouteJsonLd(data: Record<string, unknown>[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": data })
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function routeHeadHtml(metadata: RouteMetadataValue): string {
  const escape = escapeRouteHtml;
  const keywordTags = metadata.keywords.length
    ? `<meta name="keywords" content="${escape(metadata.keywords.join(", "))}">`
    : "";
  const canonicalTags = metadata.canonical
    ? `<link rel="canonical" href="${escape(metadata.canonical)}"><meta property="og:url" content="${escape(metadata.canonical)}"><meta name="twitter:url" content="${escape(metadata.canonical)}">`
    : "";
  const imageTags = metadata.image
    ? `<meta property="og:image" content="${escape(metadata.image)}"><meta property="og:image:secure_url" content="${escape(metadata.image)}"><meta property="og:image:type" content="${metadata.imageType ?? "image/jpeg"}"><meta property="og:image:alt" content="${escape(metadata.imageAlt ?? "")}">${metadata.imageWidth !== undefined && metadata.imageHeight !== undefined ? `<meta property="og:image:width" content="${metadata.imageWidth}"><meta property="og:image:height" content="${metadata.imageHeight}">` : ""}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${escape(metadata.image)}"><meta name="twitter:image:alt" content="${escape(metadata.imageAlt ?? "")}">`
    : `<meta name="twitter:card" content="summary">`;
  const structuredData = metadata.structuredData.length
    ? `<script type="application/ld+json">${serializeRouteJsonLd(metadata.structuredData)}</script>`
    : "";
  const articleTags = metadata.ogType === "article"
    ? `${metadata.articlePublishedTime ? `<meta property="article:published_time" content="${escape(metadata.articlePublishedTime)}">` : ""}${metadata.articleModifiedTime ? `<meta property="article:modified_time" content="${escape(metadata.articleModifiedTime)}">` : ""}${metadata.articleSection ? `<meta property="article:section" content="${escape(metadata.articleSection)}">` : ""}${metadata.articleAuthor ? `<meta property="article:author" content="${escape(metadata.articleAuthor)}">` : ""}${metadata.articleTags?.length ? metadata.articleTags.map(tag => `<meta property="article:tag" content="${escape(tag)}">`).join("") : ""}`
    : "";
  return `<title>${escape(metadata.title)}</title><meta name="description" content="${escape(metadata.description)}">${keywordTags}<meta name="robots" content="${metadata.robots}"><meta name="referrer" content="no-referrer"><meta name="author" content="Universal One International Academy"><meta name="theme-color" content="#0d9488"><meta name="geo.region" content="MX-YUC"><meta name="geo.placename" content="Conkal, Yucatán"><meta property="og:title" content="${escape(metadata.title)}"><meta property="og:description" content="${escape(metadata.description)}"><meta property="og:type" content="${metadata.ogType}"><meta property="og:site_name" content="Universal One International Academy"><meta property="og:locale" content="${metadata.locale}">${canonicalTags}${imageTags}${articleTags}<meta name="twitter:title" content="${escape(metadata.title)}"><meta name="twitter:description" content="${escape(metadata.description)}">${structuredData}`;
}
