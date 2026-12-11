import { expectCentralOverlayWiring, expectSensitiveRoute, expectNoOverlays } from "./frontendContractTestUtils";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const locale = vi.hoisted(() => ({ language: "en" as "en" | "es", switchLanguage: vi.fn() }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => locale }));
vi.mock("../client/src/lib/trpc", () => ({ trpc: { edTechLicenses: {
  checkoutConfig: { useQuery: () => ({ data: { configured: true, liveMode: false }, isLoading: false }) },
  createCheckout: { useMutation: () => ({ isPending: false, mutateAsync: vi.fn() }) },
} } }));
import LearningSoftware, { LicensePlans } from "../client/src/pages/LearningSoftware";
import EdTechToolsFeature from "../client/src/components/EdTechToolsFeature";
import { NAV_LINKS, EXISTING_FAMILIES, NavigationLinks } from "../client/src/components/NavBar";
import { navigationLabel, navigationDescription } from "../client/src/lib/navigationLocalization";
import { edTechTools } from "../client/src/lib/edTechTools";
import { learningSoftwareDirectory } from "../client/src/lib/learningSoftwareDirectory";
import { getEdTechLicenseInquiry } from "../client/src/lib/edTechLicensing";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const render = (component: React.ReactElement) => renderToStaticMarkup(React.createElement(Router, { ssrPath: "/learning-software" }, component));
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const text = (html: string) => html.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&");
const ids = (html: string) => [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);

describe("educational-software licensing presentation", () => {
  it.each([false, true])("identifies the existing three-tool pricing area as homeschool curriculum without changing its anchors (Spanish: %s)", isSpanish => {
    const html = render(React.createElement(LicensePlans, { isSpanish }));
    const headingScope = html.match(/<div\b(?=[^>]*\bid="homeschool-licenses")[^>]*>[\s\S]*?<\/div>/)?.[0];
    expect(headingScope).toBeDefined();
    const wrapper = headingScope!.match(/^<div[^>]*>/)![0];
    expect(wrapper).toContain('tabindex="-1"');
    expect(wrapper).toMatch(/class="[^"]*\bscroll-mt-28\b/);
    expect(headingScope).toContain(isSpanish ? ">Para familias homeschool</p>" : ">For homeschool families</p>");
    const heading = headingScope!.match(/<h2\b[^>]*id="license-plans-title"[^>]*>([\s\S]*?)<\/h2>/)?.[1];
    expect(heading && text(heading)).toBe(isSpanish ? "Currículo y licencias para homeschool" : "Homeschool curriculum & licenses");
    const explanation = isSpanish
      ? "Complementa tu aprendizaje en casa con Typebridge, StarNet Quest y Amoxcalli. Elige una licencia individual o una licencia familiar para hasta cuatro estudiantes del mismo hogar. Son licencias de software educativo, no una inscripción escolar."
      : "Build your at-home learning routine with Typebridge, StarNet Quest and Amoxcalli. Choose a single-student license or a family license for up to four students in the same household. These are learning-software licenses, not school enrollment.";
    const activation = isSpanish
      ? "Selecciona moneda y duración. Haz clic en el nombre de una licencia para mostrar su precio. Estas son las ofertas de licencia UOIA; el equipo coordina la activación en cada plataforma."
      : "Choose your currency and duration. Click a license name to reveal its price. These are UOIA license offers; the team coordinates activation on each platform.";
    const paragraphs = [...headingScope!.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(match => text(match[1]));
    expect(paragraphs).toEqual([isSpanish ? "Para familias homeschool" : "For homeschool families", explanation, activation]);
    expect(html).toContain('<section id="license-plans" aria-labelledby="license-plans-title"');
    const renderedIds = ids(html);
    expect(new Set(renderedIds).size).toBe(renderedIds.length);
    for (const id of ["license-plans", "license-plans-title", "homeschool-licenses", "learning-tools", ...learningSoftwareDirectory.map(resource => resource.id), ...edTechTools.map(tool => `license-${tool.id}`)]) {
      expect(renderedIds.filter(value => value === id), id).toHaveLength(1);
    }
    expect([...html.matchAll(/data-license-plan="([^"]+)"/g)].map(match => match[1])).toEqual([
      ...edTechTools.flatMap(tool => [`${tool.id}:annual:individual:${isSpanish ? "mxn" : "usd"}`, `${tool.id}:annual:family:${isSpanish ? "mxn" : "usd"}`]),
      `bundle:annual:family:${isSpanish ? "mxn" : "usd"}`,
    ]);
    expect(html).toContain('href="/student-software"');
    expect(text(html)).toContain(isSpanish ? "Usa el código escolar de tu docente en lugar de comprar una licencia." : "Use your teacher’s school code instead of purchasing a license.");
    expect(text(html)).toContain(isSpanish ? "La licencia familiar no cubre aulas ni escuelas." : "A household family license does not cover classrooms or schools.");
    expect(text(html)).not.toMatch(/fully accredited|full curriculum|currículo completo|totalmente acreditad/i);
  });

  it.each(["en", "es"] as const)("renders one homeschool header CTA and retains the tracker and seven resources in %s", language => {
    locale.language = language;
    const html = render(React.createElement(LearningSoftware));
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    expect(main).toBeDefined();
    const header = main!.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1];
    expect(header).toBeDefined();
    const headings = [...header!.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(match => text(match[1]));
    expect(headings).toEqual([language === "es" ? "Currículo homeschool y software educativo." : "Homeschool curriculum & learning software."]);
    const ctas = header!.match(/<a\b[^>]*href="#homeschool-licenses"[^>]*>[\s\S]*?<\/a>/g) ?? [];
    expect(ctas).toHaveLength(1);
    expect(text(ctas[0])).toBe(language === "es" ? "Ver licencias para homeschool" : "View homeschool curriculum licenses");
    const ctaTag = ctas[0].match(/^<a[^>]*>/)![0];
    expect(ctaTag).not.toMatch(/\bhidden\b|sr-only|aria-hidden="true"/);
    const renderedIds = ids(html);
    expect(new Set(renderedIds).size).toBe(renderedIds.length);
    for (const id of ["homeschool-licenses", "license-plans", "edtech-time-2027", "learning-tools"]) expect(renderedIds.filter(value => value === id), id).toHaveLength(1);
    expect(main).toContain("UniversalOne EdTech Time — 2027");
    expect([...main!.matchAll(/data-learning-tool="([^"]+)"/g)].map(match => match[1])).toEqual(learningSoftwareDirectory.map(resource => resource.id));
    expect(main!.match(/<details\b/g)).toHaveLength(7);
  });

  it.each(["en", "es"] as const)("adds a native homeschool Programs destination while preserving existing-family licensing in %s", language => {
    locale.language = language;
    expect(NAV_LINKS.map(group => group.label)).toEqual(["Programs", "Campuses", "Admissions", "About"]);
    const programs = NAV_LINKS.find(group => group.label === "Programs")!;
    const homeschoolItems = NAV_LINKS.flatMap(group => group.children).filter(item => item.href === "/learning-software#homeschool-licenses");
    expect(homeschoolItems).toHaveLength(1);
    const homeschool = homeschoolItems[0];
    expect(programs.children).toContain(homeschool);
    expect(homeschool).toMatchObject({
      label: "Homeschool Curriculum & Licenses", labelEs: "Currículo y licencias para homeschool",
      desc: "Student and family licenses for learning at home", descEs: "Licencias individuales y familiares para aprender en casa",
    });
    expect(homeschool.external).not.toBe(true);
    const label = language === "es" ? "Currículo y licencias para homeschool" : "Homeschool Curriculum & Licenses";
    const description = language === "es" ? "Licencias individuales y familiares para aprender en casa" : "Student and family licenses for learning at home";
    expect(navigationLabel(homeschool, language)).toBe(label);
    expect(navigationDescription(homeschool, language)).toBe(description);
    const html = render(React.createElement(NavigationLinks, { group: programs, onNavigate: vi.fn() }));
    const link = html.match(/<a\b[^>]*href="\/learning-software#homeschool-licenses"[^>]*>[\s\S]*?<\/a>/)?.[0];
    expect(link).toBeDefined();
    expect(text(link!)).toBe(label + description);
    const existing = EXISTING_FAMILIES.children.filter(item => item.href === "/learning-software");
    expect(existing).toHaveLength(1);
    expect(navigationLabel(existing[0], language)).toBe(language === "es" ? "Software educativo y licencias" : "Learning Software & Licenses");
    expect(navigationDescription(existing[0], language)).toBe(language === "es" ? "Herramientas, juegos educativos del mundo y licencias de tres plataformas" : "Learning tools, world educational games and three-tool licenses");
  });

  it("preserves initial fragment scrolling and focus without resetting existing anchor destinations to the page top", () => {
    // Static rendering does not run effects; browser validation checks actual positioning.
    const page = source("client/src/pages/LearningSoftware.tsx").split("export default function LearningSoftware()")[1];
    const effect = page.match(/useEffect\(\(\) => \{[\s\S]*?\}, \[isSpanish\]\);/)?.[0];
    expect(effect).toBeDefined();
    expect(effect).toContain("window.requestAnimationFrame(() => {");
    expect(effect).toContain("document.getElementById(window.location.hash.slice(1))");
    expect(effect).toMatch(/if \(target\) \{\s*target\.scrollIntoView\(\{ block: "start", behavior: "instant" \}\);\s*if \(target\.id === "homeschool-licenses"\) target\.focus\(\{ preventScroll: true \}\);\s*\} else window\.scrollTo\(0, 0\);/);
    expect(effect).toContain("window.cancelAnimationFrame(frame)");
    expect(effect).toContain("document.title = old");
  });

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
