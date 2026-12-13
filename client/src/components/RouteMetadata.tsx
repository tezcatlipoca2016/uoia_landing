import { useEffect } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { blogPostMetadata } from "@shared/blogSeo";
import { routeMetadata, serializeRouteJsonLd } from "@shared/routeMetadata";

export default function RouteMetadata() {
  const [location] = useLocation();
  const { language } = useLanguage();
  const blogSlug = location.split(/[?#]/, 1)[0].match(/^\/blog\/([^/]+)\/?$/)?.[1];
  const { data: blogPost } = trpc.cms.publicBlog.getPublishedBySlug.useQuery(
    { slug: blogSlug ?? "" },
    { enabled: !!blogSlug, retry: false, staleTime: 5 * 60 * 1000 },
  );
  useEffect(() => {
    const currentPost = blogPost && blogSlug && blogPost.slug === blogSlug ? blogPost : undefined;
    const meta = currentPost ? blogPostMetadata(currentPost) : routeMetadata(location, language === "es" ? "es" : "en");
    document.documentElement.lang = language === "es" ? "es-MX" : "en";
    document.title = meta.title;
    const setMeta = (kind: "name" | "property", name: string, value?: string) => {
      const selector = `meta[${kind}="${name}"]`;
      document.head.querySelectorAll(selector).forEach(node => node.remove());
      if (value === undefined) return;
      const node = document.createElement("meta");
      node.setAttribute(kind, name);
      node.content = value;
      document.head.appendChild(node);
    };
    setMeta("name", "description", meta.description);
    setMeta("name", "keywords", meta.keywords.length ? meta.keywords.join(", ") : undefined);
    setMeta("name", "robots", meta.robots);
    setMeta("name", "author", "Universal One International Academy");
    setMeta("name", "theme-color", "#0d9488");
    setMeta("name", "geo.region", "MX-YUC");
    setMeta("name", "geo.placename", "Conkal, Yucatán");
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:type", meta.ogType);
    setMeta("property", "og:site_name", "Universal One International Academy");
    setMeta("property", "og:locale", meta.locale);
    setMeta("property", "og:url", meta.canonical);
    setMeta("property", "og:image", meta.image);
    setMeta("property", "og:image:secure_url", meta.image);
    setMeta("property", "og:image:type", meta.imageType);
    setMeta("property", "og:image:alt", meta.imageAlt);
    setMeta("property", "og:image:width", meta.imageWidth === undefined ? undefined : String(meta.imageWidth));
    setMeta("property", "og:image:height", meta.imageHeight === undefined ? undefined : String(meta.imageHeight));
    setMeta("property", "article:published_time", meta.articlePublishedTime);
    setMeta("property", "article:modified_time", meta.articleModifiedTime);
    setMeta("property", "article:section", meta.articleSection);
    setMeta("property", "article:author", meta.articleAuthor);
    document.head.querySelectorAll('meta[property="article:tag"]').forEach(node => node.remove());
    meta.articleTags?.forEach(tag => setMeta("property", "article:tag", tag));
    setMeta("name", "twitter:card", meta.image ? "summary_large_image" : "summary");
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", meta.image);
    setMeta("name", "twitter:image:alt", meta.imageAlt);
    setMeta("name", "twitter:url", meta.canonical);
    document.head.querySelectorAll('link[rel="canonical"]').forEach(node => node.remove());
    if (meta.canonical) {
      const node = document.createElement("link");
      node.rel = "canonical";
      node.href = meta.canonical;
      document.head.appendChild(node);
    }
    document.head.querySelectorAll('script[data-route-schema="true"]').forEach(node => node.remove());
    if (meta.structuredData.length) {
      const node = document.createElement("script");
      node.type = "application/ld+json";
      node.dataset.routeSchema = "true";
      node.textContent = serializeRouteJsonLd(meta.structuredData);
      document.head.appendChild(node);
    }
  }, [location, language, blogPost, blogSlug]);
  return null;
}
