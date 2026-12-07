import { useEffect } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { routeMetadata } from "@shared/routeMetadata";

export default function RouteMetadata() {
  const [location] = useLocation();
  const { language } = useLanguage();
  useEffect(() => {
    const meta = routeMetadata(location, language === "es" ? "es" : "en");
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
    setMeta("name", "robots", meta.robots);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:type", meta.ogType);
    setMeta("property", "og:locale", meta.locale);
    setMeta("property", "og:url", meta.canonical);
    setMeta("property", "og:image", meta.image);
    setMeta("property", "og:image:alt", meta.imageAlt);
    setMeta("property", "og:image:width", meta.imageWidth === undefined ? undefined : String(meta.imageWidth));
    setMeta("property", "og:image:height", meta.imageHeight === undefined ? undefined : String(meta.imageHeight));
    setMeta("name", "twitter:card", meta.image ? "summary_large_image" : "summary");
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", meta.image);
    document.head.querySelectorAll('link[rel="canonical"]').forEach(node => node.remove());
    if (meta.canonical) {
      const node = document.createElement("link");
      node.rel = "canonical";
      node.href = meta.canonical;
      document.head.appendChild(node);
    }
  }, [location, language]);
  return null;
}
