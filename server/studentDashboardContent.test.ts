import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { StudentDashboardContent } from "../client/src/pages/StudentDashboard";
import { filterStudentResources, studentLearningResources, type StudentResourceFilterCategory } from "../client/src/lib/studentLearningResources";
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const expectedResourceIds = ["uni-forex", "uni1-stars-fc", "worldschool-yucatan", "typebridge", "starnetquest", "amoxcalli", "steam-arcade"];
const ids = (query: string, category: StudentResourceFilterCategory = "all", spanish = false) => filterStudentResources(query, category, spanish).map(x => x.id);
const renderDashboard = (isSpanish: boolean) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/student-dashboard" }, React.createElement(StudentDashboardContent, { isSpanish })),
);

describe("student resource dashboard content", () => {
  it("includes the seven approved learning and community resources in their original order", () => {
    expect(studentLearningResources.map(x => x.id)).toEqual(expectedResourceIds);
    expect(studentLearningResources.map(x => x.url)).toEqual([
      "https://uniforex-gwqvmkys.manus.space/",
      "https://uni1stars-e47huwxu.manus.space/",
      "https://worldschoolyucatan.com/",
      "https://typebridge.click/",
      "https://starnetquest.club/",
      "https://amoxcalli.club/",
      "https://steamarcade-iemb9qev.manus.space/",
    ]);
    expect(new Set(studentLearningResources.map(x => x.id)).size).toBe(7);
    expect(studentLearningResources[0].secondaryLink?.href).toBe("https://uniforex-gwqvmkys.manus.space/risk-disclosure");
    expect(studentLearningResources[2].secondaryLink?.href).toBe("/worldschool");
  });
  it("filters by category and combines search terms without changing the resource catalog", () => {
    expect(ids(" ")).toEqual(expectedResourceIds);
    expect(ids("", "finance")).toEqual(["uni-forex"]);
    expect(ids("", "sport")).toEqual(["uni1-stars-fc"]);
    expect(ids("", "community")).toEqual(["worldschool-yucatan"]);
    expect(ids("", "edtech")).toEqual(["typebridge", "starnetquest", "amoxcalli"]);
    expect(ids("", "games")).toEqual(["steam-arcade"]);
    expect(ids("amoxcalli")).toEqual(["amoxcalli"]);
    expect(ids("SOCCER TRAINING")).toEqual(["uni1-stars-fc"]);
    expect(ids("forex", "sport")).toEqual([]);
    expect(ids("no-matching-resource")).toEqual([]);
    expect(studentLearningResources).toHaveLength(7);
  });
  it("supports case-insensitive accent-insensitive searches in Spanish", () => {
    expect(ids("futbol", "all", true)).toEqual(["uni1-stars-fc"]);
    expect(ids("YUCATAN", "all", true)).toEqual(["worldschool-yucatan"]);
    expect(ids("educacion financiera", "all", true)).toEqual(["uni-forex"]);
    expect(ids("naturaleza", "community", true)).toEqual(["worldschool-yucatan"]);
  });
  it.each([false, true])("renders accessible bilingual cards and separate-site expectations (Spanish: %s)", isSpanish => {
    const html = renderDashboard(isSpanish);
    const text = html.replace(/<[^>]*>/g, "");
    expect(html).toContain(`lang="${isSpanish ? "es" : "en"}" translate="no"`);
    expect([...html.matchAll(/data-resource-id="([^"]+)"/g)].map(match => match[1])).toEqual(expectedResourceIds);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text).toContain(isSpanish ? "Panel del estudiante" : "Student Dashboard");
    expect(text).toContain(isSpanish ? "7 recursos disponibles" : "7 resources available");
    expect(text).toContain(isSpanish ? "no se sincronizan calificaciones" : "No grades or course completion are synced here");
    expect(text).not.toContain(isSpanish ? "Hub en desarrollo" : "Hub in development");
    expect(text).toContain(isSpanish ? "no para operar con dinero real" : "not real-money trading");
    expect(text).toContain(isSpanish ? "no un curso actual con calificaciones" : "not a current graded course");
    expect(text).toContain(isSpanish ? "Tu docente elige" : "Your teacher selects");
    expect(html).toContain('href="https://uni1starstimeback.click/login"');
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/worldschool"');
    expect(html).toContain('for="student-resource-search"');
    expect(html).toContain('id="student-resource-search"');
    expect(html).toContain('type="search"');
    expect(html).toContain('role="status" aria-live="polite"');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(5);
    const externalAnchors = [...html.matchAll(/<a[^>]+href="https:[^>]+>/g)].map(x => x[0]);
    expect(externalAnchors).toHaveLength(11);
    for (const anchor of externalAnchors) {
      expect(anchor).toContain('target="_blank"');
      expect(anchor).toContain('rel="noopener noreferrer"');
    }
    expect(html).not.toMatch(/<iframe|type="password"|<form|studentName|guaranteed profit|enrolled badge/i);
  });
  it.each([false, true])("renders seven equal-height subgrid cards with reserved sections (Spanish: %s)", isSpanish => {
    const html = renderDashboard(isSpanish);
    const cardIds = studentLearningResources.map(resource => resource.id);
    const sectionNames = ["header", "description", "details", "notice", "actions"];

    for (const id of cardIds) {
      const card = html.match(new RegExp(`<article[^>]+data-resource-id="${id}"[\\s\\S]*?</article>`))?.[0];
      expect(card, `missing SSR card for ${id}`).toBeDefined();
      const cardClass = card?.match(/<article[^>]+class="([^"]+)"/)?.[1] ?? "";
      for (const className of ["grid", "row-span-5", "grid-rows-subgrid", "gap-y-0"]) {
        expect(cardClass.split(/\s+/)).toContain(className);
      }
      expect(card?.match(/data-resource-section="(header|description|details|notice|actions)"/g)).toHaveLength(5);
      for (const section of sectionNames) {
        expect(card).toContain(`data-resource-section="${section}"`);
      }
      expect(card).toMatch(/<h3[^>]+class="[^"]*\bmin-h-15\b/);
      expect(card).toMatch(/data-resource-section="actions"[\s\S]*?\bmin-h-11\b/);
    }
  });
});
