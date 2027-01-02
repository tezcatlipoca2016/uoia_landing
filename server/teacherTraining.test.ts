import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterEach, describe, expect, it, vi } from "vitest";

const sharedLanguage = vi.hoisted(() => ({ language: "en" as "en" | "es" }));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => sharedLanguage,
}));
vi.mock("@/components/NavBar", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/NavBar")>();
  return { ...actual, default: () => null };
});
vi.mock("@/components/Footer", () => ({ default: () => null }));

import TeacherTraining from "../client/src/pages/TeacherTraining";
import { TEACHER_TRAINING_ADD_ONS, TEACHER_TRAINING_PROGRAMS } from "../shared/teacherTrainingCatalog";
import { publicSitemapPaths, resolveRoute, ROUTE_MANIFEST } from "../shared/routePolicy";
import { routeMetadata } from "../shared/routeMetadata";
import { NAV_LINKS } from "../client/src/components/NavBar";
import { navigationLabel } from "../client/src/lib/navigationLocalization";

function page(language: "en" | "es") {
  vi.stubGlobal("React", { createElement });
  sharedLanguage.language = language;
  return renderToStaticMarkup(createElement(Router, { ssrPath: "/teacher-training" }, createElement(TeacherTraining)));
}

function readable(markup: string) {
  return markup
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, " $1 ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Content of each <details> after its </summary> — the price area. */
function detailBodies(markup: string, attribute: "data-tt-price" | "data-tt-addon") {
  return Array.from(markup.matchAll(new RegExp(`<details[^>]*${attribute}=[^>]*>.*?<\\/summary>([\\s\\S]*?)<\\/details>`, "g"))).map(m => m[1]);
}

afterEach(() => {
  sharedLanguage.language = "en";
  vi.unstubAllGlobals();
});

describe("Teacher Training page", () => {
  it("keeps every program and add-on price inside a collapsed price disclosure", () => {
    const markup = page("en");
    const programBodies = detailBodies(markup, "data-tt-price");
    const addOnBodies = detailBodies(markup, "data-tt-addon");
    expect(programBodies.length).toBe(TEACHER_TRAINING_PROGRAMS.length * 2);
    expect(addOnBodies.length).toBe(TEACHER_TRAINING_ADD_ONS.length);
    const bodies = [...programBodies, ...addOnBodies];
    for (const body of bodies) expect(body).toMatch(/USD/);
    for (const program of TEACHER_TRAINING_PROGRAMS) {
      for (const amount of [program.onsiteUsd, program.onlineUsd]) {
        expect(bodies.some(body => body.includes(`$${amount.toLocaleString("en-US")}`))).toBe(true);
      }
    }
    for (const addOn of TEACHER_TRAINING_ADD_ONS) {
      expect(bodies.some(body => body.includes(`$${addOn.priceUsd.toLocaleString("en-US")}`))).toBe(true);
    }
    // No price disclosure is rendered open.
    expect(markup).not.toMatch(/<details[^>]*\sopen(?:=|[\s>])/);
  });

  it("renders native English and Mexican Spanish copy", () => {
    const english = readable(page("en"));
    const spanish = readable(page("es"));
    for (const text of ["I am a(n)…", "6-Week Teacher Intensive", "6-Month Advanced Educator", "Live online (virtual classroom)", "Questions teachers ask us", "Homestay with a Mérida host family"]) {
      expect(english).toContain(text);
    }
    for (const text of ["Soy…", "Intensivo Docente de 6 semanas", "Educador Avanzado de 6 meses", "En línea en vivo (aula virtual)", "Preguntas que nos hacen los docentes", "Estancia con familia anfitriona en Mérida"]) {
      expect(spanish).toContain(text);
    }
  });

  it("states USD-only fees, 6-month maximum and visa responsibility", () => {
    const english = readable(page("en"));
    expect(english).toMatch(/USD/);
    expect(english).toContain("Six months is our longest program.");
    expect(english).toContain("180-day visitor permit");
    expect(english).toContain("UOIA does not sponsor visas or guarantee entry");
  });

  it("is a public, indexable route registered in the app and navigation", () => {
    const resolved = resolveRoute("/teacher-training");
    expect(resolved?.route.page).toBe("TeacherTraining");
    expect(resolved?.status).toBe(200);
    expect(resolveRoute("/international-teacher-training")?.canonicalPath).toBe("/teacher-training");
    expect(publicSitemapPaths()).toContain("/teacher-training");
    const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
    expect(app).toContain('<Route path={"/teacher-training"} component={TeacherTraining} />');
    expect(app).toContain('<Route path={"/international-teacher-training"} component={TeacherTraining} />');
    const programs = NAV_LINKS.find(group => group.label === "Programs");
    const item = programs?.children.find(child => child.href === "/teacher-training");
    expect(item).toBeDefined();
    expect(navigationLabel(item!, "es")).toBe("Formación docente");
    const routes = JSON.parse(readFileSync(new URL("../client/public/manus-routes.json", import.meta.url), "utf8"));
    expect(routes.routes.some((r: { path: string }) => r.path === "/teacher-training")).toBe(true);
    expect(ROUTE_MANIFEST.some(route => route.path === "/teacher-training" && route.indexable)).toBe(true);
  });

  it("publishes SEO metadata without prices in structured data", () => {
    const meta = routeMetadata("/teacher-training", "en");
    expect(meta.status).toBe(200);
    expect(meta.title).toContain("Teacher Training");
    expect(JSON.stringify(meta.structuredData)).not.toMatch(/\$\d/);
    expect(JSON.stringify(meta.structuredData)).not.toMatch(/"price"/);
  });
});
