import { expectCentralOverlayWiring, expectSensitiveRoute, expectNoOverlays } from "./frontendContractTestUtils";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
vi.mock("../client/src/lib/trpc", () => ({ trpc: { edTechLicenses: {
  checkoutConfig: { useQuery: () => ({ data: { configured: true, liveMode: false }, isLoading: false }) },
  createCheckout: { useMutation: () => ({ isPending: false, mutateAsync: vi.fn() }) },
} } }));
import { LicensePlans } from "../client/src/pages/LearningSoftware";
import EdTechToolsFeature from "../client/src/components/EdTechToolsFeature";
import { edTechTools } from "../client/src/lib/edTechTools";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import { getEdTechLicenseInquiry } from "../client/src/lib/edTechLicensing";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const render = (component: React.ReactElement) => renderToStaticMarkup(React.createElement(Router, { ssrPath: "/learning-software" }, component));
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("educational-software licensing presentation", () => {
  it.each([false, true])("keeps prices collapsed by default and annual selected (Spanish: %s)", isSpanish => {
    const html = render(React.createElement(LicensePlans, { isSpanish }));
    const details = [...html.matchAll(/<details[^>]*>/g)].map(match => match[0]);
    expect(details).toHaveLength(7);
    expect(details.every(tag => !/\bopen(?:=|\s|>)/.test(tag))).toBe(true);
    expect(html).toContain(isSpanish ? "Haz clic para ver el precio" : "Click to see price");
    expect(html).toMatch(/aria-pressed="true"[^>]*>[\s\S]*?(?:Anual|Annual) · 12/);
    expect(html).toContain(isSpanish ? "Semestral · 5 meses" : "Semester · 5 months");
    expect(html).toContain('for="license-currency"');
    expect(html).toContain('value="mxn"');
    expect(html).toContain('value="usd"');
    expect(html).toContain(isSpanish ? "Sin renovación automática" : "No automatic renewal");
    expect(html).toContain(isSpanish ? "Modo de prueba de Stripe" : "Stripe test mode");
    expect(html).toContain(isSpanish ? "no activa acceso real" : "does not activate real access");
    expect(html).not.toMatch(/30%|two months free|2 months free|<iframe/);
    for (const tool of edTechTools) expect(html).toContain(`href="${tool.url}"`);
    expect(html).toContain("request=included-access");
    expect(html).toContain("request=school-quote");
  });
  it.each([false, true])("promotes seven resources while limiting homepage license and school-code access to three tools (Spanish: %s)", isSpanish => {
    const language = isSpanish ? "es" : "en";
    const html = render(React.createElement(EdTechToolsFeature, { isSpanish }));
    expect(html.match(/<article/g)).toHaveLength(7);
    expect([...html.matchAll(/data-learning-resource="([^"]+)"/g)].map(match => match[1])).toEqual([
      "typebridge", "starnetquest", "amoxcalli", "numera-quests", "uni-forex", "uni1-stars-fc", "steam-arcade",
    ]);
    expect(html).toContain('href="/learning-software"');
    expect(edTechTools.map(tool => tool.id)).toEqual(["typebridge", "starnetquest", "amoxcalli"]);
    for (const resource of learningSoftwareDirectory) {
      expect(html).toContain(resource.title[language]);
      expect(html).toContain(resource.url);
      expect(html).toContain(resource.description[language]);
      if (resource.logo) expect(html).toContain(resource.logo);
    }
    expect(html).toContain(isSpanish ? "cubren únicamente Typebridge, StarNet Quest y Amoxcalli" : "cover only Typebridge, StarNet Quest and Amoxcalli");
    expect(html).toContain(isSpanish ? "código escolar incluye únicamente Typebridge, StarNet Quest y Amoxcalli" : "School-code access covers only Typebridge, StarNet Quest and Amoxcalli");
    for (const anchor of [...html.matchAll(/<a[^>]*href="https:[^>]*>/g)].map(match => match[0])) {
      expect(anchor).toContain('target="_blank"');
      expect(anchor).toContain('rel="noopener noreferrer"');
    }
  });
  it("distinguishes included access and school quotes from paid household licenses", () => {
    const included = getEdTechLicenseInquiry(new URLSearchParams("program=edtech-license&tool=bundle&request=included-access"), false);
    expect(included?.subject).toContain("Enrolled family");
    const school = getEdTechLicenseInquiry(new URLSearchParams("program=edtech-license&tool=bundle&request=school-quote"), true);
    expect(school?.subject).toContain("5 o más estudiantes");
  });
  it("connects menu, homepage, contact prefill and verified payment routes without enrollment fallthrough", () => {
    expect(source("client/src/pages/Home.tsx")).toContain("<EdTechToolsFeature isSpanish={isSpanish} />");
    expect(source("client/src/components/NavBar.tsx")).toContain('href: "/learning-software"');
    const app = source("client/src/App.tsx");
    expect(app).toContain('<Route path={"/learning-software"} component={LearningSoftware} />');
    expect(app).toContain('<Route path={"/software-license-confirmation"} component={SoftwareLicenseConfirmation} />');
    expectCentralOverlayWiring();
    expectNoOverlays("/learning-software");
    for (const path of ["/software-license-confirmation", "/student-software"]) expectSensitiveRoute(path);
    expect(source("client/src/pages/Contact.tsx")).toContain('licenseInquiry ? "edtech_license"');
    expect(source("server/routers.ts")).toContain("edTechLicenses: edTechLicenseRouter");
    const webhook = source("server/stripeWebhook.ts");
    expect(webhook.indexOf("await handleEdTechLicenseWebhook(event, getStripe())")).toBeLessThan(webhook.indexOf("const db = await getDb()"));
    expect(webhook).toContain('res.status(500).json({ error: "Software-license fulfillment pending; retry required" })');
    const confirmation = source("client/src/pages/SoftwareLicenseConfirmation.tsx");
    expect(confirmation).toContain("paymentStatus.useQuery");
    expect(confirmation).not.toContain('params.get("paid")');
  });
});
