import { afterEach, beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
import fs from "node:fs";
import { ROUTE_MANIFEST, MARKETING_TELEMETRY_ENABLED, isMarketingTelemetryAllowed, publicSitemapPaths, resolveRoute } from "../shared/routePolicy";
import { routeMetadata, routeHeadHtml } from "../shared/routeMetadata";
import { PARENT_STORIES } from "../shared/parentStories";
import { buildTourBookingUrl, cleanLegacyBookingUrl, consumeTourBookingPrefill, navigateToTourBooking } from "../shared/chatTour";
import { canLoadMarketingPixel } from "../client/src/components/MetaPixel";
import { installMarketingPrivacyBoundary, needsCleanDocument } from "../client/src/lib/marketingPrivacy";
import { composeRouteHtml, registerRouteResources, robotsText, sitemapXml } from "./routeDelivery";
import { publishedBlogSitemapEntries } from "./blogDelivery";
import { registerGapYearOffline } from "./gapYearOffline";
import { registerParentStoryPreviews } from "./parentStoryPreviews";

const shell = '<!doctype html><html><head><!--app-head--></head><body><div id="root"><!--app-html--></div><script src="/__manus__/debug-collector.js" defer></script><script id="platform-runtime">/* retained */</script></body></html>';
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); consumeTourBookingPrefill(); });

describe("typed route and telemetry policy", () => {
  it("retains every original route and alias while keeping staff protection", () => {
    const app = fs.readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
    const clientPaths = Array.from(app.matchAll(/<Route path=\{\"([^\"]+)\"\}/g), match => match[1]);
    const policyPaths = ROUTE_MANIFEST.flatMap(route => [route.path, ...route.aliases]);
    expect(clientPaths.sort()).toEqual(policyPaths.sort());
    for (const route of ROUTE_MANIFEST.filter(route => route.path === "/admin" || route.path.startsWith("/cms"))) expect(route.staffGuard).toBe(true);
    expect(app).not.toMatch(/import \w+ from ["'](?:\.\/|@\/)pages\//);
    expect(app).toContain('lazy(() => import("./pages/AdminDashboard"))');
  });
  it.each(["/portal", "/track", "/student-dashboard", "/student/dashboard", "/student-software", "/journal", "/journal/synthetic", "/student/journal/new", "/student/journal/synthetic", "/admin", "/admin/login", "/admin/setup", "/cms", "/cms/blog/new", "/enrollment", "/apply", "/admissions", "/schedule-visit", "/contact", "/new-family", "/careers", "/track-selection", "/select-tracks", "/english-placement", "/english-level-check", "/beca2026", "/beca-pioneros-ia", "/payment-success", "/software-license-confirmation", "/unknown", "/gap-year", "/gap-year-program", "//outside.example", "/about?email=synthetic%40example.test", "/about#private", "/es/about"])("fails closed for %s", path => {
    expect(isMarketingTelemetryAllowed(path)).toBe(false);
    expect(canLoadMarketingPixel(path, true, true)).toBe(false);
  });
  it("allowlists known marketing content only, with no telemetry rollout", () => {
    expect(isMarketingTelemetryAllowed("/")).toBe(true);
    expect(isMarketingTelemetryAllowed("/about")).toBe(true);
    expect(canLoadMarketingPixel("/about", true, true)).toBe(true);
    expect(canLoadMarketingPixel("/about", false, true)).toBe(false);
    expect(canLoadMarketingPixel("/about", true)).toBe(false);
    expect(MARKETING_TELEMETRY_ENABLED).toBe(false);
    expect(needsCleanDocument("/portal", true)).toBe(true);
    expect(needsCleanDocument("/about?email=synthetic@example.test", true)).toBe(true);
    expect(needsCleanDocument("/about", true)).toBe(false);
    expect(needsCleanDocument("/portal", false)).toBe(false);
  });
  it("contains only canonical verified public sitemap destinations", () => {
    const paths = publicSitemapPaths();
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) {
      expect(resolveRoute(path)?.canonicalPath).toBe(path);
      expect(resolveRoute(path)?.route.privacy).toBe("marketing");
      expect(path).not.toMatch(/:|\?|\/es\/|\/en\//);
    }
    for (const path of ["/portal", "/track", "/enrollment", "/gap-year", "/admin", "/admissions", "/gallery", "/steam"]) expect(paths).not.toContain(path);
    expect(paths).toContain("/steam-curriculum");
    expect(paths).toContain(`/parent-stories/${PARENT_STORIES[0].slug}`);
  });
});

describe("transient single-use visit prefill", () => {
  const input = { email: " synthetic@example.test ", date: "2027-01-11", time: "14:00" };
  it("never serializes contact/date/time into URL, and consumes exactly once", () => {
    expect(buildTourBookingUrl(input)).toBe("/schedule-visit");
    expect(consumeTourBookingPrefill()).toEqual({ email: "synthetic@example.test", date: "2027-01-11", time: "2:00 PM" });
    expect(consumeTourBookingPrefill()).toBeUndefined();
  });
  it("expires and rejects incomplete handoffs", () => {
    vi.useFakeTimers();
    buildTourBookingUrl(input);
    vi.advanceTimersByTime(5 * 60 * 1000);
    expect(consumeTourBookingPrefill()).toBeUndefined();
    buildTourBookingUrl({ ...input, email: "invalid" });
    expect(consumeTourBookingPrefill()).toBeUndefined();
    buildTourBookingUrl({ ...input, date: "" });
    expect(consumeTourBookingPrefill()).toBeUndefined();
  });
  it("uses same-document navigation with no persisted history.state identity", () => {
    const pushState = vi.fn();
    vi.stubGlobal("window", { history: { pushState } });
    navigateToTourBooking(input);
    expect(pushState).toHaveBeenCalledWith(null, "", "/schedule-visit");
    expect(consumeTourBookingPrefill()?.email).toBe("synthetic@example.test");
  });
  it("cleans all occurrences of legacy contact fields, preserves safe parameters", () => {
    expect(cleanLegacyBookingUrl("/schedule-visit?email=synthetic@example.test&email=again&date=2027-01-11&time=10:00&name=Test&student=Test&leadId=123&source=chat")).toBe("/schedule-visit?source=chat");
    expect(cleanLegacyBookingUrl("/schedule-visit?EMAIL=synthetic@example.test")).toBe("/schedule-visit");
    expect(cleanLegacyBookingUrl("/schedule-visit?source=chat")).toBeUndefined();
    expect(cleanLegacyBookingUrl("/about?email=synthetic@example.test")).toBeUndefined();
  });
});

describe("crawlable route composition", () => {
  it("renders actual program intro and bilingual navigation without changing runtime", () => {
    const rendered = composeRouteHtml(shell, "/steam?email=synthetic@example.test");
    expect(rendered.status).toBe(200);
    expect(rendered.html).toContain('rel="canonical" href="https://universaloneacademy.com/steam-curriculum"');
    expect(rendered.html).toContain("science, technology, engineering, arts and mathematics");
    expect(rendered.html).toContain('lang="es-MX"');
    expect(rendered.html).not.toContain("synthetic@example.test");
    expect(rendered.html).not.toContain("debug-collector.js");
    expect(rendered.html).toContain('id="platform-runtime"');
    expect(rendered.html.match(/<title>/g)).toHaveLength(1);
  });
  it("renders substantive crawler content, keywords, social image and valid JSON-LD for a public program page", () => {
    const rendered = composeRouteHtml(shell, "/ai-academy");
    expect(rendered.html.match(/<h1\b/g)).toHaveLength(1);
    expect(rendered.html.match(/<h2\b/g)?.length).toBeGreaterThanOrEqual(3);
    expect(rendered.html).toContain('name="keywords"');
    expect(rendered.html).toContain('property="og:image" content="https://universaloneacademy.com/og-universal-one.jpg"');
    expect(rendered.html).toContain('name="twitter:image:alt"');
    const main = rendered.html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
    const words = main.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
    expect(words.length).toBeGreaterThan(350);
    const raw = rendered.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(raw).toBeTruthy();
    const graph = (JSON.parse(raw!) as { "@graph": Array<Record<string, unknown>> })["@graph"];
    expect(graph.map(node => node["@type"])).toEqual(expect.arrayContaining(["EducationalOrganization", "WebSite", "WebPage", "BreadcrumbList"]));
  });
  it.each(["/portal?email=synthetic@example.test", "/admin", "/journal/synthetic", "/enrollment"])("keeps %s noindex with no canonical/private values", path => {
    const rendered = composeRouteHtml(shell, path);
    expect(rendered.private).toBe(true);
    expect(rendered.robots).toBe("noindex, nofollow");
    expect(rendered.html).not.toContain('rel="canonical"');
    expect(rendered.html).not.toContain("synthetic");
  });
  it.each(["/not-found", "/es/about", "/gap-year", "/gap-year-program", "/parent-stories/not-a-story", "/parent-stories/english-and-happiness/extra"])("returns real 404/noindex for %s", path => {
    expect(composeRouteHtml(shell, path)).toMatchObject({ status: 404, robots: "noindex, nofollow" });
  });
  it("preserves original parent-story canonical OG, geometry and video links", () => {
    const story = PARENT_STORIES[0];
    const rendered = composeRouteHtml(shell, `/parent-stories/${story.slug}?t=98`);
    expect(rendered.status).toBe(200);
    expect(rendered.html).toContain('property="og:type" content="video.other"');
    expect(rendered.html).toContain(`property="og:image" content="https://universaloneacademy.com${story.poster}"`);
    expect(rendered.html).toContain(`width="${story.posterWidth}"`);
    expect(rendered.html).toContain(`href="https://universaloneacademy.com${story.video}"`);
    expect(rendered.html).not.toContain("?t=98");
    expect(rendered.html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(rendered.html).toContain('name="keywords"');
    expect(rendered.html).toContain('"@type":"VideoObject"');
  });
  it("escapes all metadata and never invents language URL variants", () => {
    const meta = routeMetadata("/about", "es");
    expect(meta.canonical).toBe("https://universaloneacademy.com/about");
    expect(meta.locale).toBe("es_MX");
    const html = routeHeadHtml({ ...meta, title: '<script>"&$&</script>' });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;&quot;&amp;$&amp;&lt;/script&gt;");
    expect(html).not.toContain("hreflang");
  });
  it("removes global analytics and zoom restriction from HTML shell", () => {
    const html = fs.readFileSync(new URL("../client/index.html", import.meta.url), "utf8");
    expect(html).not.toMatch(/umami|data-website-id|maximum-scale|fonts.googleapis/);
  });
});

describe("real synthetic HTTP crawler boundary", () => {
  let server: Server;
  let base: string;
  beforeAll(async () => {
    const app = express();
    registerGapYearOffline(app);
    registerParentStoryPreviews(app);
    registerRouteResources(app);
    app.get("*", (req, res) => {
      const rendered = composeRouteHtml(shell, req.originalUrl);
      res.status(rendered.status).set({ "X-Robots-Tag": rendered.robots, "Cache-Control": rendered.private ? "no-store" : "no-cache" }).type("html").send(rendered.html);
    });
    await new Promise<void>(resolve => { server = app.listen(0, "127.0.0.1", resolve); });
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Expected synthetic HTTP listener");
    base = `http://127.0.0.1:${address.port}`;
  });
  afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); });
  it("serves real robots and XML, not SPA fallbacks", async () => {
    const robots = await fetch(`${base}/robots.txt`);
    expect(robots.headers.get("content-type")).toContain("text/plain");
    expect(await robots.text()).toBe(robotsText());
    const sitemap = await fetch(`${base}/sitemap.xml`);
    expect(sitemap.headers.get("content-type")).toContain("application/xml");
    expect(await sitemap.text()).toBe(sitemapXml(await publishedBlogSitemapEntries()));
    expect(sitemapXml()).toContain("<lastmod>2026-12-13</lastmod>");
    expect(sitemapXml()).toContain("xmlns:image=");
    expect(sitemapXml()).toContain("<image:loc>https://universaloneacademy.com/og-universal-one.jpg</image:loc>");
  });
  it("redirects legacy booking queries without reflecting identifiers", async () => {
    const response = await fetch(`${base}/schedule-visit?email=synthetic@example.test&date=2027-01-11&time=10:00`, { redirect: "manual" });
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/schedule-visit");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(await response.text()).not.toContain("synthetic");
  });
  it("keeps gap-year 404 and social preview intact ahead of new delivery", async () => {
    for (const path of ["/gap-year", "/gap-year-program"]) {
      const response = await fetch(`${base}${path}`);
      expect(response.status).toBe(404);
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    }
    const response = await fetch(`${base}/parent-stories/${PARENT_STORIES[0].slug}`, { headers: { "user-agent": "WhatsApp/2.24" } });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('property="og:type" content="video.other"');
  });
  it("unknown URLs are actual 404 while known private entries are no-store/noindex", async () => {
    expect((await fetch(`${base}/not-real`)).status).toBe(404);
    const privateResponse = await fetch(`${base}/portal`);
    expect(privateResponse.status).toBe(200);
    expect(privateResponse.headers.get("cache-control")).toBe("no-store");
    expect(privateResponse.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });
});
