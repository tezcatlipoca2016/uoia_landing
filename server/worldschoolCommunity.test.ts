import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import WorldschoolCommunityFeature from "../client/src/components/WorldschoolCommunityFeature";
import { Router } from "wouter";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const home = source("client/src/pages/Home.tsx");
const nav = source("client/src/components/NavBar.tsx");
const page = source("client/src/pages/Worldschool.tsx");
const app = source("client/src/App.tsx");
const footer = source("client/src/components/Footer.tsx");

// The server-only Vitest configuration uses the classic JSX transform.
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("Worldschool Yucatán eco-community integration", () => {
  it("adds the overview route and an item in the shared desktop/mobile Student Life navigation", () => {
    expect(app).toContain('<Route path={"/worldschool"} component={Worldschool} />');
    const studentLife = nav.slice(nav.indexOf('label: "Student Life"'), nav.indexOf('label: "Admissions"'));
    expect(studentLife).toContain('label: "Worldschool Yucatán", href: "/worldschool"');
    expect(studentLife).toContain("Hub in development");
    expect(nav).toContain("<NavigationLinks group={EXISTING_FAMILIES}");
    expect(footer).toContain("{groupLinks(EXISTING_FAMILIES)}");
    expect(footer).toContain("NAV_LINKS.map(group");
  });

  it("promotes the eco-community after core evidence and testimonials, before study travel", () => {
    const feature = home.indexOf('<WorldschoolCommunityFeature isSpanish={isSpanish} />');
    expect(feature).toBeGreaterThan(home.indexOf('<FirstWeekLearningProof isSpanish={isSpanish} />'));
    expect(feature).toBeGreaterThan(home.indexOf('<ParentRecommendationsCarousel isSpanish={isSpanish} />'));
    expect(feature).toBeLessThan(home.indexOf('<StudyTravelFeature isSpanish={isSpanish} />'));
  });

  it.each([
    { spanish: false, heading: "PART OF OUR ECO-COMMUNITY", status: "Hub in development", nature: "Nature &amp; gardening", note: "terms require written confirmation" },
    { spanish: true, heading: "PARTE DE NUESTRA ECO-COMUNIDAD", status: "Hub en desarrollo", nature: "Naturaleza y huerto", note: "condiciones requieren confirmación por escrito" },
  ])("renders complete bilingual homepage copy (Spanish: $spanish)", ({ spanish, heading, status, nature, note }) => {
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" }, React.createElement(WorldschoolCommunityFeature, { isSpanish: spanish })));
    expect(html).toContain(heading);
    expect(html).toContain(status);
    expect(html).toContain(nature);
    expect(html).toContain(note);
    expect(html).toContain('href="/worldschool"');
    expect(html).toContain('href="https://worldschoolyucatan.com/" target="_blank" rel="noopener noreferrer"');
    expect(html).toContain(spanish ? "Visita Worldschool Yucatán" : "Visit Worldschool Yucatán");
    expect(html).toContain(spanish ? "Conoce nuestra eco-comunidad" : "See our eco-community overview");
    expect(html.indexOf('href="https://worldschoolyucatan.com/"')).toBeLessThan(html.indexOf('href="/worldschool"'));
    const externalButton = html.match(/<a[^>]*href="https:\/\/worldschoolyucatan.com\/"[^>]*>/)?.[0];
    expect(externalButton).toContain("bg-[#1b5b3f]");
    expect(externalButton).toContain("min-h-12");
    expect(html).toContain("740343477_1461815379314481_5096174174334504212_n_9a838419.jpg");
    expect(html).toContain('width="1600" height="1200"');
    expect(html).toContain("object-contain");
    expect(html).not.toContain("worldschool-yucatan-garden");
  });

  it("shows the uncropped people photo consistently on the overview page", () => {
    expect(page).toContain("740343477_1461815379314481_5096174174334504212_n_9a838419.jpg");
    expect(page).toContain("object-contain");
    expect(page).toContain("Members of the Universal One community sharing a moment together");
    expect(page).toContain("Integrantes de la comunidad Universal One conviven");
    expect(page).not.toContain("worldschool-yucatan-garden");
  });

  it("offers real Hub and parent-guide destinations without conflating inquiry with booking", () => {
    expect(page).toContain('href="https://worldschoolyucatan.com/"');
    expect(page).toContain('href="https://worldschoolyucatan.com/parent-guide"');
    expect(page).toContain('explore: "Visit Worldschool Yucatán"');
    expect(page).toContain('explore: "Visita Worldschool Yucatán"');
    expect(page).toContain("worldschoolyucatan.com · {copy.external}");
    expect(page.match(/rel="noopener noreferrer"/g)).toHaveLength(2);
    expect(page).toContain("Existing Academy admissions are separate");
    expect(page).toContain("An inquiry is not a reservation.");
    expect(page).toContain("Una consulta no constituye una reservación.");
    expect(page).toContain("terms require written confirmation");
    expect(page).toContain("términos requieren confirmación por escrito");
    expect(page).toContain("S.T.E.A.M.");
    expect(page).not.toContain("VAPOR");
    expect(page).toContain("<NavBar />");
    expect(page).toContain("<Footer />");
    expect(page).toContain('href="/"');
    expect(page).toContain('translate="no"');
    expect(page).toContain("window.scrollTo(0, 0)");
    expect(page).not.toMatch(/<iframe|<form|Book now|Guaranteed fluency/i);
  });
});
