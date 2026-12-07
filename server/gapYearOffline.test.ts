import { expectCentralOverlayWiring, expectSensitiveRoute, expectNoOverlays, createMockRouteTransport } from "./frontendContractTestUtils";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { registerGapYearOffline } from "./gapYearOffline";
import { GapYearUnavailableContent } from "../client/src/pages/GapYearUnavailable";

const request = createMockRouteTransport(registerGapYearOffline, "unaffected page");
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("temporary Gap Year page withdrawal", () => {
  it.each(["/gap-year", "/gap-year/", "/gap-year?utm_source=facebook", "/gap-year-program", "/gap-year-program/", "/GAP-YEAR"])("returns offline HTML, 404 and no-index headers for %s", async path => {
    const res = await request(path);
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
    const res = await request("/gap-year", { method: "HEAD" });
    expect(res.status).toBe(404);
    expect(await res.text()).toBe("");
  });
  it.each(["/", "/contact", "/apply", "/athletics", "/international-coach-training", "/gap-year-other"])("does not intercept %s", async path => {
    const res = await request(path);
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
    expectCentralOverlayWiring();
    for (const path of ["/gap-year", "/gap-year-program"]) expectNoOverlays(path);
    expect(app).not.toMatch(/lazy\(\(\) => import\(["']\.\/pages\/GapYear["']\)/);
    for (const path of ["client/src/components/NavBar.tsx", "client/src/pages/Home.tsx", "client/src/components/StudyTravelFeature.tsx", "server/companyKnowledge.ts"]) {
      expect(source(path)).not.toContain("/gap-year");
    }
    const startup = source("server/_core/index.ts");
    expect(startup.indexOf("registerGapYearOffline(app)")).toBeLessThan(startup.indexOf("await setupVite"));
    expect(startup.indexOf("registerGapYearOffline(app)")).toBeLessThan(startup.indexOf("serveStatic(app)"));
  });
});
