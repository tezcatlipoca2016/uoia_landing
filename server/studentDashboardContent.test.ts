import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { StudentDashboardContent } from "../client/src/pages/StudentDashboard";
import { filterStudentResources, studentLearningResources } from "../client/src/lib/studentLearningResources";
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const ids = (query: string, category: "all" | "finance" | "sport" | "community" = "all", spanish = false) => filterStudentResources(query, category, spanish).map(x => x.id);

describe("student resource dashboard content", () => {
  it("includes only the three approved courses and community resources", () => {
    expect(studentLearningResources.map(x => x.url)).toEqual([
      "https://uniforex-gwqvmkys.manus.space/",
      "https://uni1stars-e47huwxu.manus.space/",
      "https://worldschoolyucatan.com/",
    ]);
    expect(new Set(studentLearningResources.map(x => x.id)).size).toBe(3);
    expect(studentLearningResources[0].secondaryLink?.href).toBe("https://uniforex-gwqvmkys.manus.space/risk-disclosure");
    expect(studentLearningResources[2].secondaryLink?.href).toBe("/worldschool");
  });
  it("filters by category and combines search terms without changing the resource catalog", () => {
    expect(ids(" ")).toHaveLength(3);
    expect(ids("", "finance")).toEqual(["uni-forex"]);
    expect(ids("", "sport")).toEqual(["uni1-stars-fc"]);
    expect(ids("", "community")).toEqual(["worldschool-yucatan"]);
    expect(ids("SOCCER TRAINING")).toEqual(["uni1-stars-fc"]);
    expect(ids("forex", "sport")).toEqual([]);
    expect(ids("no-matching-resource")).toEqual([]);
    expect(studentLearningResources).toHaveLength(3);
  });
  it("supports case-insensitive accent-insensitive searches in Spanish", () => {
    expect(ids("futbol", "all", true)).toEqual(["uni1-stars-fc"]);
    expect(ids("YUCATAN", "all", true)).toEqual(["worldschool-yucatan"]);
    expect(ids("educacion financiera", "all", true)).toEqual(["uni-forex"]);
    expect(ids("naturaleza", "community", true)).toEqual(["worldschool-yucatan"]);
  });
  it.each([false, true])("renders accessible bilingual cards and separate-site expectations (Spanish: %s)", isSpanish => {
    const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/student-dashboard" }, React.createElement(StudentDashboardContent, { isSpanish })));
    const text = html.replace(/<[^>]*>/g, "");
    expect(html).toContain(`lang="${isSpanish ? "es" : "en"}" translate="no"`);
    expect(html.match(/data-resource-id=/g)).toHaveLength(3);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text).toContain(isSpanish ? "Panel del estudiante" : "Student Dashboard");
    expect(text).toContain(isSpanish ? "3 recursos disponibles" : "3 resources available");
    expect(text).toContain(isSpanish ? "no se sincronizan calificaciones" : "No grades or course completion are synced here");
    expect(text).toContain(isSpanish ? "Hub en desarrollo" : "Hub in development");
    expect(text).toContain(isSpanish ? "no para operar con dinero real" : "not real-money trading");
    expect(text).toContain(isSpanish ? "no un curso actual con calificaciones" : "not a current graded course");
    expect(text).toContain(isSpanish ? "Tu docente elige" : "Your teacher selects");
    expect(html).toContain('href="https://uni1starstimeback.click/login"');
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/worldschool"');
    expect(html).toContain('htmlFor="student-resource-search"'.replace("htmlFor", "for"));
    expect(html).toContain('type="search"');
    expect(html).toContain('role="status" aria-live="polite"');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(3);
    const externalAnchors = [...html.matchAll(/<a[^>]+href="https:[^>]+>/g)].map(x => x[0]);
    expect(externalAnchors).toHaveLength(6);
    for (const anchor of externalAnchors) {
      expect(anchor).toContain('target="_blank"');
      expect(anchor).toContain('rel="noopener noreferrer"');
    }
    expect(html).not.toMatch(/<iframe|type="password"|<form|studentName|guaranteed profit|enrolled badge/i);
  });
});
