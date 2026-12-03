import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import express from "express";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { registerGapYearOffline } from "./gapYearOffline";
import { GapYearUnavailableContent } from "../client/src/pages/GapYearUnavailable";

let server: Server;
let base: string;
beforeAll(async () => {
  vi.stubGlobal("React", React);
  const app = express();
  registerGapYearOffline(app);
  app.use((_req, res) => res.status(200).send("unaffected page"));
  server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test server port");
  base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

describe("temporary Gap Year page withdrawal", () => {
  it.each(["/gap-year", "/gap-year/", "/gap-year?utm_source=facebook", "/gap-year-program", "/gap-year-program/", "/GAP-YEAR"])("returns offline HTML, 404 and no-index headers for %s", async path => {
    const res = await fetch(base + path);
    expect(res.status).toBe(404);
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(res.headers.get("cache-control")).toBe("no-store");
    const html = await res.text();
    expect(html).toContain("This page is offline until further notice.");
    expect(html).toContain("hasta nuevo aviso");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/contact"');
    expect(html).not.toMatch(/Travel\. Study|Apply Now|\/manus-storage|<script|<form/);
  });
  it("handles HEAD without a response body", async () => {
    const res = await fetch(base + "/gap-year", { method: "HEAD" });
    expect(res.status).toBe(404);
    expect(await res.text()).toBe("");
  });
  it.each(["/", "/contact", "/apply", "/athletics", "/international-coach-training", "/gap-year-other"])("does not intercept %s", async path => {
    const res = await fetch(base + path);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("unaffected page");
  });
  it.each([false, true])("renders the client-side unavailable page without program promotions (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/gap-year" }, React.createElement(GapYearUnavailableContent, { isSpanish })));
    expect(html).toContain(isSpanish ? "hasta nuevo aviso" : "offline until further notice");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/contact"');
    expect(html).not.toMatch(/Apply Now|<form|\/manus-storage/);
  });
  it("disconnects archived content, blocks promotions, and removes public links", () => {
    const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
    const app = source("client/src/App.tsx");
    expect(app).not.toContain('import GapYear from "./pages/GapYear"');
    expect(app).toContain('<Route path={"/gap-year"} component={GapYearUnavailable} />');
    expect(app).toContain('<Route path={"/gap-year-program"} component={GapYearUnavailable} />');
    expect(app).toContain('|| isUnavailableRoute');
    for (const path of ["client/src/components/NavBar.tsx", "client/src/pages/Home.tsx", "client/src/components/StudyTravelFeature.tsx", "server/companyKnowledge.ts"]) {
      expect(source(path)).not.toContain("/gap-year");
    }
    const startup = source("server/_core/index.ts");
    expect(startup.indexOf("registerGapYearOffline(app)")).toBeLessThan(startup.indexOf("await setupVite"));
    expect(startup.indexOf("registerGapYearOffline(app)")).toBeLessThan(startup.indexOf("serveStatic(app)"));
  });
});
