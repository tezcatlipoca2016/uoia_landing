import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import express from "express";
import type { Server } from "node:http";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { CONKAL_GUIDE_PATH, CONKAL_GUIDE_URL } from "../shared/conkalGuide";
import { isMarketingTelemetryAllowed, publicSitemapPaths, resolveRoute } from "../shared/routePolicy";
import { routeMetadata } from "../shared/routeMetadata";
import { registerRouteResources, sitemapXml } from "./routeDelivery";
import ConkalGuide from "../client/src/pages/ConkalGuide";
import Footer from "../client/src/components/Footer";
import { NAV_LINKS, NavigationLinks } from "../client/src/components/NavBar";

const state = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("../client/src/contexts/LanguageContext", () => ({ useLanguage: () => state }));
vi.mock("../client/src/components/NewsletterPopup", () => ({ default: () => null }));
let server: Server;
let origin: string;
beforeAll(async () => {
  vi.stubGlobal("React", React);
  const app = express();
  registerRouteResources(app);
  app.use((_req, res) => res.status(404).send("not found"));
  server = await new Promise<Server>(resolve => {
    const running = app.listen(0, "127.0.0.1", () => resolve(running));
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server unavailable");
  origin = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

function render(component: React.ReactElement) {
  return renderToStaticMarkup(React.createElement(Router, { ssrPath: "/about" }, component));
}

describe("temporary Conkal guide", () => {
  it.each(["/conkal", "/conkal/", "/conkal?next=https://outside.example&email=synthetic%40example.test"])('temporarily redirects GET %s only to the fixed guide without query forwarding', async path => {
    const response = await fetch(`${origin}${path}`, { redirect: "manual" });
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://universalone.pages.dev/#inicio");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await response.text()).not.toContain("synthetic");
  });
  it("supports HEAD without a body and does not redirect POST or nested unknown routes", async () => {
    const head = await fetch(`${origin}/conkal`, { method: "HEAD", redirect: "manual" });
    expect(head.status).toBe(302);
    expect(head.headers.get("location")).toBe(CONKAL_GUIDE_URL);
    expect(await head.text()).toBe("");
    for (const [path, method] of [["/conkal", "POST"], ["/conkal/unknown", "GET"]]) {
      const response = await fetch(`${origin}${path}`, { method, redirect: "manual" });
      expect(response.status).toBe(404);
      expect(response.headers.get("location")).toBeNull();
    }
  });
  it("keeps the transitional route out of indexing, telemetry, the sitemap and overlays", () => {
    expect(resolveRoute(CONKAL_GUIDE_PATH)).toMatchObject({ status: 200, route: { page: "ConkalGuide", indexable: false, overlays: false, privacy: "marketing" } });
    expect(routeMetadata(CONKAL_GUIDE_PATH).robots).toBe("noindex, nofollow");
    expect(routeMetadata(CONKAL_GUIDE_PATH).canonical).toBeUndefined();
    expect(isMarketingTelemetryAllowed(CONKAL_GUIDE_PATH)).toBe(false);
    expect(publicSitemapPaths()).not.toContain(CONKAL_GUIDE_PATH);
    expect(sitemapXml()).not.toContain("/conkal");
    const manifest = JSON.parse(readFileSync("client/public/manus-routes.json", "utf8"));
    expect(manifest.routes.filter((route: { path: string }) => route.path === CONKAL_GUIDE_PATH)).toHaveLength(1);
  });
  it.each(["en", "es"] as const)("renders the guide link in shared Admissions navigation and footer in %s", language => {
    state.language = language;
    const admissions = NAV_LINKS.find(group => group.label === "Admissions")!;
    expect(admissions.children[0].href).toBe("/schedule-visit");
    expect(admissions.children[1].href).toBe(CONKAL_GUIDE_PATH);
    expect(NAV_LINKS).toHaveLength(4);
    const label = language === "es" ? "Conkal · Guía para familias" : "Conkal · Family Guide";
    const nav = render(React.createElement(NavigationLinks, { group: admissions, onNavigate: () => {} }));
    const footer = render(React.createElement(Footer));
    for (const html of [nav, footer]) {
      expect(html).toContain('href="/conkal"');
      expect(html).toContain(label);
    }
    expect(nav).toContain(language === "es" ? "Guía en español para conocer la academia" : "Spanish-language guide to the academy");
  });
  it.each(["en", "es"] as const)("provides an accessible manual client fallback in %s", language => {
    state.language = language;
    const html = render(React.createElement(ConkalGuide));
    expect(html).toContain(`lang="${language}"`);
    expect(html).toContain('role="status"');
    expect(html).toContain(`href="${CONKAL_GUIDE_URL}"`);
    expect(html).toContain('referrerPolicy="no-referrer"');
    expect(html).toContain(language === "es" ? "Abrir la guía en español" : "Open the guide in Spanish");
    expect(html).not.toMatch(/iframe|<form|nofollow|target=/);
  });
});
