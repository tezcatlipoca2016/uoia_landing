import { CANONICAL_ORIGIN, type PageKey } from "./routePolicy";
import { seoPageContent } from "./seoContent";
import { findParentStory } from "./parentStories";

export const ACADEMY_LOGO = "/manus-storage/public/universal-one-academy-logo_14212633.jpg";

type StructuredDataInput = {
  page: PageKey;
  canonicalPath: string;
  title: string;
  heading: string;
  description: string;
  image?: string;
  language: "en" | "es";
  slug?: string;
};

const absolute = (value: string) => value.startsWith("http") ? value : `${CANONICAL_ORIGIN}${value}`;

/** Public, non-personal schema only. No learner records or private route data enter this graph. */
export function routeStructuredData(input: StructuredDataInput): Record<string, unknown>[] {
  const { page, canonicalPath, title, heading, description, image, language, slug } = input;
  const url = `${CANONICAL_ORIGIN}${canonicalPath}`;
  const organizationId = `${CANONICAL_ORIGIN}/#organization`;
  const websiteId = `${CANONICAL_ORIGIN}/#website`;
  const pageId = `${url}#webpage`;
  const content = seoPageContent(page, language);
  const sameAs = [
    "https://www.facebook.com/universaloneacademy",
    "https://www.instagram.com/uone.international.academy/",
    "https://www.youtube.com/@universalonemerida",
    "https://www.tiktok.com/@universaloneacademy",
  ];

  const organization: Record<string, unknown> = {
    "@type": "EducationalOrganization",
    "@id": organizationId,
    name: "Universal One International Academy",
    alternateName: "UOIA",
    url: CANONICAL_ORIGIN,
    logo: absolute(ACADEMY_LOGO),
    image: absolute("/og-universal-one.jpg"),
    description: language === "es"
      ? "Academia internacional bilingüe en Conkal, Mérida, con aprendizaje personalizado, STEAM, idiomas y atletismo."
      : "A bilingual international academy in Conkal, Mérida, with personalized learning, STEAM, languages and athletics.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Calle 18 101",
      addressLocality: "Conkal",
      addressRegion: "Yucatán",
      postalCode: "97345",
      addressCountry: "MX",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+529901014135",
      contactType: "admissions",
      email: "admissions@universaloneacademy.com",
      availableLanguage: ["en", "es"],
    },
    telephone: "+529901014135",
    email: "admissions@universaloneacademy.com",
    knowsLanguage: ["en", "es", "pt", "fr"],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "17:00",
    },
    areaServed: ["Mérida", "Yucatán", "Denver"],
    sameAs,
  };

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": websiteId,
    url: CANONICAL_ORIGIN,
    name: "Universal One International Academy",
    inLanguage: ["en", "es-MX"],
    publisher: { "@id": organizationId },
  };

  const webPage: Record<string, unknown> = {
    "@type": content?.schemaType ?? "WebPage",
    "@id": pageId,
    url,
    name: title,
    headline: heading,
    description,
    inLanguage: language === "es" ? "es-MX" : "en",
    dateModified: SEO_CONTENT_UPDATED,
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
    publisher: { "@id": organizationId },
  };
  if (image) webPage.primaryImageOfPage = { "@type": "ImageObject", url: absolute(image) };

  const graph: Record<string, unknown>[] = [organization, website, webPage];

  if (canonicalPath !== "/") {
    const crumbs: { name: string; item: string }[] = [
      { name: language === "es" ? "Inicio" : "Home", item: `${CANONICAL_ORIGIN}/` },
    ];
    if (page === "ParentStories" && slug) {
      crumbs.push({ name: language === "es" ? "Historias de familias" : "Parent stories", item: `${CANONICAL_ORIGIN}/parent-stories` });
    }
    if (page === "BlogPost") {
      crumbs.push({ name: language === "es" ? "Blog" : "Blog", item: `${CANONICAL_ORIGIN}/blog` });
    }
    crumbs.push({ name: heading, item: url });
    webPage.breadcrumb = { "@id": `${url}#breadcrumb` };
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.item,
      })),
    });
  }

  if (page === "Home" && content?.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: content.faq.map(item => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  if (page === "ParentStories" && slug) {
    const story = findParentStory(slug);
    if (story) {
      graph.push({
        "@type": "VideoObject",
        "@id": `${url}#video`,
        name: story.title[language],
        description: story.summary[language],
        thumbnailUrl: absolute(story.poster),
        contentUrl: absolute(story.video),
        duration: `PT${Math.floor(story.duration / 60)}M${Math.round(story.duration % 60)}S`,
        inLanguage: "es",
        isPartOf: { "@id": pageId },
      });
    }
  }

  return graph;
}
export const SEO_CONTENT_UPDATED = "2026-12-13";
