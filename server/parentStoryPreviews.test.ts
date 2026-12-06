// The existing Vitest include pattern discovers .test.ts, not .test.tsx.
// Import the permitted SSR suite here rather than broadening project test infrastructure.
import "./parentStories.test";
import express from "express";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as stories from "../shared/parentStories";
import { isParentStoryPreviewAgent, parentStoryPreviewHtml, registerParentStoryPreviews } from "./parentStoryPreviews";

const crawlers = ["facebookexternalhit/1.1", "Facebot", "WhatsApp/2.24", "Twitterbot/1.0", "LinkedInBot/1.0", "Slackbot-LinkExpanding 1.0", "Discordbot/2.0", "TelegramBot"];
const browser = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";
const fallback = '<!doctype html><html><body><div id="root">interactive React fallback</div></body></html>';
let server: Server;
let base: string;

beforeAll(async () => {
  // Deliberately use only this middleware plus a stand-in SPA fallback. No
  // application boot, database, auth, payment, storage, or external requests.
  const app = express();
  registerParentStoryPreviews(app);
  app.use((_req, res) => res.type("html").send(fallback));
  server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test server port");
  base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!));
function metadata(html: string, key: string) {
  return Array.from(html.matchAll(/<meta\b[^>]*>/g), match => match[0]).find(tag => tag.includes(`property="${key}"`) || tag.includes(`name="${key}"`))?.match(/content="([^"]*)"/)?.[1];
}
async function request(path: string, agent = browser, headers: Record<string, string> = {}) {
  const response = await fetch(base + path, { headers: { "user-agent": agent, ...headers }, redirect: "manual" });
  return { response, html: await response.text() };
}

describe("parent-story social preview HTML", () => {
  it("gives the library Spanish metadata, a large-image card and all four exact original story links", () => {
    const html = parentStoryPreviewHtml()!;
    expect(html).toContain('<html lang="es">');
    expect(metadata(html, "og:type")).toBe("website");
    expect(metadata(html, "og:title")).toBe("Historias de familias | Universal One");
    expect(metadata(html, "og:url")).toBe("https://universaloneacademy.com/parent-stories");
    expect(metadata(html, "twitter:card")).toBe("summary_large_image");
    expect(metadata(html, "og:locale")).toBe("es_MX");
    expect(metadata(html, "og:image")).toBe(`https://universaloneacademy.com${stories.PARENT_STORIES[0].poster}`);
    for (const story of stories.PARENT_STORIES) expect(html).toContain(`<a href="${stories.parentStoryUrl(story.slug)}">${escape(story.title.es)}</a>`);
    expect(html).toContain('rel="canonical" href="https://universaloneacademy.com/parent-stories"');
    expect(html).not.toMatch(/<script\b|<iframe\b|<video\b|<form\b|autoplay/i);
  });

  it.each(stories.PARENT_STORIES)("uses $parent's matching original poster, native metadata and video link", story => {
    const html = parentStoryPreviewHtml(story.slug)!;
    const title = `${story.title.es} | Universal One`;
    const canonical = stories.parentStoryUrl(story.slug);
    const image = `https://universaloneacademy.com${story.poster}`;
    expect(html).toContain(`<title>${escape(title)}</title>`);
    expect(metadata(html, "description")).toBe(escape(story.summary.es));
    expect(metadata(html, "og:type")).toBe("video.other");
    expect(metadata(html, "og:title")).toBe(escape(title));
    expect(metadata(html, "og:description")).toBe(escape(story.summary.es));
    expect(metadata(html, "og:url")).toBe(canonical);
    expect(html).toContain(`rel="canonical" href="${canonical}"`);
    expect(metadata(html, "og:image")).toBe(image);
    expect(metadata(html, "og:image:alt")).toBe(escape(story.posterAlt.es));
    expect(metadata(html, "og:image:width")).toBe(String(story.posterWidth));
    expect(metadata(html, "og:image:height")).toBe(String(story.posterHeight));
    expect(metadata(html, "twitter:card")).toBe("summary_large_image");
    expect(metadata(html, "twitter:title")).toBe(escape(title));
    expect(metadata(html, "twitter:description")).toBe(escape(story.summary.es));
    expect(metadata(html, "twitter:image")).toBe(image);
    expect(html).toContain(`href="https://universaloneacademy.com${story.video}"`);
    expect(html).toContain(`<p lang="es">“${escape(story.quoteEs)}”</p>`);
    expect(html).toContain(`${escape(story.parent)} · ${escape(story.role.es)}`);
    expect(html).toContain("Experiencias personales, no garantías de resultados.");
    expect(html).not.toMatch(/<script\b|<iframe\b|<video\b|<form\b|autoplay/i);
  });

  it("escapes all text metadata, quote and attribution fields instead of allowing injected markup", () => {
    // Supply an in-memory fixture through an export spy; do not modify source
    // or media assets. Restore immediately so routing tests use actual data.
    const story = stories.PARENT_STORIES[0];
    const hostile = `Family & friends <script>alert("x")</script> 'quote'`;
    const find = vi.spyOn(stories, "findParentStory").mockReturnValue({
      ...story, title: { en: hostile, es: hostile }, summary: { en: hostile, es: hostile },
      posterAlt: { en: hostile, es: hostile }, quoteEs: hostile, parent: hostile,
      role: { en: hostile, es: hostile },
    });
    try {
      const html = parentStoryPreviewHtml(story.slug)!;
      const safe = escape(hostile);
      expect(metadata(html, "og:title")).toBe(`${safe} | Universal One`);
      expect(metadata(html, "twitter:title")).toBe(`${safe} | Universal One`);
      for (const key of ["description", "og:description", "twitter:description", "og:image:alt"]) expect(metadata(html, key)).toBe(safe);
      expect(html).toContain(`<h1>${safe} | Universal One</h1>`);
      expect(html).toContain(`<p lang="es">“${safe}”</p>`);
      expect(html).toContain(`${safe} · ${safe}`);
      expect(html).toContain(`alt="${safe}"`);
      expect(html).not.toContain(hostile);
      expect(html).not.toMatch(/<script\b|<\/script>/i);
    } finally {
      find.mockRestore();
    }
  });

  it("returns no preview for unknown or host-shaped slugs", () => {
    for (const slug of ["not-a-story", "//attacker.example", "https://attacker.example", "../contact", "english-and-happiness?t=90", '<img src=x onerror="alert(1)">']) {
      expect(parentStoryPreviewHtml(slug)).toBeUndefined();
    }
  });
});

describe("crawler-only recognized parent-story routes", () => {
  it.each(crawlers)("recognizes %s case-insensitively and serves only approved library/detail routes", async agent => {
    expect(isParentStoryPreviewAgent(agent)).toBe(true);
    expect(isParentStoryPreviewAgent(agent.toUpperCase())).toBe(true);
    for (const path of ["/parent-stories", "/parent-stories/", ...stories.PARENT_STORIES.map(story => stories.storyPath(story.slug))]) {
      const { response, html } = await request(path, agent);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("text/html");
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("vary")?.split(/\s*,\s*/)).toContain("User-Agent");
      expect(html).toContain('property="og:title"');
      expect(html).not.toContain("interactive React fallback");
    }
  });

  it("canonicalizes crawler timestamps and tracking parameters without trusting Host or forwarded host", async () => {
    const story = stories.PARENT_STORIES[3];
    const { html } = await request(`${stories.storyPath(story.slug)}/?t=66.96&utm_source=whatsapp`, "WhatsApp/2.24", {
      host: "attacker.example", "x-forwarded-host": "other-attacker.example", "x-forwarded-proto": "http",
    });
    const canonical = stories.parentStoryUrl(story.slug);
    expect(metadata(html, "og:url")).toBe(canonical);
    expect(html).toContain(`rel="canonical" href="${canonical}"`);
    expect(html).not.toMatch(/attacker\.example|utm_source|\?t=/);
    expect(metadata(html, "og:image")).toBe(`https://universaloneacademy.com${story.poster}`);
  });

  it.each([browser, "", "Googlebot/2.1", "curl/8.0", "UOIA accessibility audit"])("lets normal/non-social agent %s reach the interactive browser fallback", async agent => {
    expect(isParentStoryPreviewAgent(agent)).toBe(false);
    for (const path of ["/parent-stories", ...stories.PARENT_STORIES.map(story => `${stories.storyPath(story.slug)}?t=98`)]) {
      const { response, html } = await request(path, agent);
      expect(response.status).toBe(200);
      expect(html).toBe(fallback);
      expect(response.headers.get("cache-control")).not.toBe("no-store");
      expect(response.headers.get("vary")).toBeNull();
    }
  });

  it.each([
    "/parent-stories/not-a-story", "/parent-stories/english-and-happiness/extra", "/parent-stories-other",
    "/parent-stories/english-and-happiness.mp4", "/parent-stories//english-and-happiness",
    "/", "/contact", "/schedule-visit", "/api/trpc/companyChat.ask", "/admin", "/cms",
    "/enrollment", "/privacy", "/payment-success", "/payment-cancel",
  ])("does not intercept unknown or unrelated route %s even for a social crawler", async path => {
    const { response, html } = await request(path, "facebookexternalhit/1.1");
    expect(response.status).toBe(200);
    expect(html).toBe(fallback);
    expect(response.headers.get("cache-control")).not.toBe("no-store");
    expect(response.headers.get("vary")).toBeNull();
  });

  it("does not intercept POST requests to parent-story routes", async () => {
    const response = await fetch(`${base}/parent-stories/${stories.PARENT_STORIES[0].slug}`, { method: "POST", headers: { "user-agent": "WhatsApp/2.24" } });
    expect(await response.text()).toBe(fallback);
    expect(response.headers.get("vary")).toBeNull();
  });

  it("registers previews before both web fallbacks without moving API or payment registration", () => {
    const startup = readFileSync(resolve(process.cwd(), "server/_core/index.ts"), "utf8");
    const preview = startup.indexOf("registerParentStoryPreviews(app)");
    expect(preview).toBeGreaterThan(-1);
    expect(preview).toBeLessThan(startup.indexOf("await setupVite"));
    expect(preview).toBeLessThan(startup.indexOf("serveStatic(app)"));
    expect(preview).toBeGreaterThan(startup.indexOf('"/api/trpc"'));
    expect(startup.indexOf("registerStripeWebhook(app)")).toBeLessThan(startup.indexOf("express.json("));
  });
});
