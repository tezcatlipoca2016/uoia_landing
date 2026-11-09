import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import UniForexCourseCard from "../client/src/components/UniForexCourseCard";
const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const home = source("client/src/pages/Home.tsx");
const academy = source("client/src/pages/AIAcademy.tsx");
const nav = source("client/src/components/NavBar.tsx");
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

describe("UNI Forex financial-literacy course integration", () => {
  it.each([false, true])("renders native bilingual course facts and safety context (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(UniForexCourseCard, { isSpanish }));
    const text = html.replace(/<[^>]*>/g, "");
    expect(html).toContain('data-course="uni-forex"');
    expect(html).toContain('translate="no"');
    expect(html).toContain(`lang="${isSpanish ? "es" : "en"}"`);
    expect(text).toContain(isSpanish ? "Abrir el curso UNI Forex" : "Open UNI Forex course");
    expect(text).toContain(isSpanish ? "no constituye asesoramiento de inversión" : "not investment advice");
    expect(text).toContain(isSpanish ? "no operaciones con dinero real" : "not real-money trading");
    expect(text).toContain(isSpanish ? "El docente selecciona" : "The teacher selects");
    expect(text).toContain(isSpanish ? "riesgo significativo" : "significant risk");
    expect(html).toContain('href="https://uniforex-gwqvmkys.manus.space/"');
    expect(html).toContain('href="https://uniforex-gwqvmkys.manus.space/risk-disclosure"');
    expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(2);
    expect(html.match(/target="_blank"/g)).toHaveLength(2);
    expect(html.match(/<dd[^>]*>4<\/dd>/g)).toHaveLength(2);
    expect(html).toMatch(/<dd[^>]*>16<\/dd>/);
    expect(html).not.toMatch(/<iframe|<form|guaranteed profit|broker sign/i);
  });
  it("places the course within the homepage electives learning area", () => {
    const placement = home.indexOf('<UniForexCourseCard isSpanish={isSpanish} />');
    expect(placement).toBeGreaterThan(home.indexOf("{dayCopy.electiveBody}"));
    expect(placement).toBeLessThan(home.indexOf("PROGRAM CARDS"));
    expect(home.match(/<UniForexCourseCard/g)).toHaveLength(1);
  });
  it("makes the course accessible within AI Academy electives", () => {
    const placement = academy.indexOf('<UniForexCourseCard isSpanish={isSpanish} />');
    expect(placement).toBeGreaterThan(academy.indexOf("HIGH SCHOOL: Student-Selected"));
    expect(placement).toBeLessThan(academy.indexOf("Rule #1 callout"));
    expect(academy.match(/<UniForexCourseCard/g)).toHaveLength(1);
  });
  it("adds a bilingual Programs menu course link without changing the main student portal", () => {
    const programs = nav.slice(nav.indexOf('label: "Programs"'), nav.indexOf('label: "Student Life"'));
    expect(programs).toContain('label: "UNI Forex Course"');
    expect(programs).toContain('labelEs: "Curso UNI Forex"');
    expect(programs).toContain('href: "https://uniforex-gwqvmkys.manus.space/"');
    expect(programs).toContain("external: true");
    expect(nav.match(/https:\/\/uni1starstimeback.click\/login/g)).toHaveLength(2);
  });
});
