import { readFileSync } from "node:fs";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import TrackSelection from "../client/src/pages/TrackSelection";

const state = vi.hoisted(() => ({
  language: "en",
  hookIndex: 0,
  values: [] as unknown[],
  pending: false,
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));
vi.mock("@/lib/trpc", () => ({
  trpc: { trackSelections: { submit: { useMutation: () => ({ isPending: state.pending, mutate: vi.fn() }) } } },
}));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    // Inject only this page's four state hooks; child components use real SSR hooks.
    useState: (initial: unknown) => {
      const index = state.hookIndex++;
      if (index < state.values.length) return [state.values[index], vi.fn()];
      return actual.useState(initial);
    },
  };
});

const form = {
  studentName: "Sofia Martinez",
  gradeLevel: "High School / Athletic Residency — Grades 9–12",
  parentName: "Carlos Martinez",
  contactEmail: "parent@email.com",
  whatsapp: "+52 999 123 4567",
  choice1: "ai_lab",
  choice2: "game_design",
  choice3: "athletics",
  intensiveBlock: "Priority #1 Choice",
  priorExperience: "My private experience stays exactly as entered.",
  deviceConfirmed: true,
  parentSignature: "Carlos Martinez",
};

function render(language: "en" | "es", step = 1, submitted = false, errors = {}) {
  state.language = language;
  state.hookIndex = 0;
  state.values = [step, form, submitted, errors];
  return renderToStaticMarkup(createElement(Router, { ssrPath: "/track-selection" }, createElement(TrackSelection)));
}

const source = readFileSync(new URL("../client/src/pages/TrackSelection.tsx", import.meta.url), "utf8");

describe("TrackSelection native localization", () => {
  // The production Vite React plugin uses automatic JSX; this Node test config does not.
  beforeAll(() => { vi.stubGlobal("React", React); });
  afterAll(() => { vi.unstubAllGlobals(); });
  beforeEach(() => { state.pending = false; });

  it.each([
    [1, "Student &amp; Parent Details", "Datos del estudiante y de la familia"],
    [2, "Afternoon Track Selections", "Selección de talleres vespertinos"],
    [3, "Time Block Preference", "Preferencia de bloque de horario"],
    [4, "Experience &amp; Confirmation", "Experiencia y confirmación"],
  ] as const)("renders step %i natively in both languages", (step, english, spanish) => {
    const en = render("en", step);
    const es = render("es", step);
    expect(en).toContain(english);
    expect(es).toContain(spanish);
    expect(es).not.toContain(english);
    expect(en).toContain(`Step ${step} of 4`);
    expect(es).toContain(`Paso ${step} de 4`);
    expect(en).toContain("Universal One International Academy");
    expect(es).toContain("Universal One International Academy");
  });

  it("localizes every workshop title and description, including sports rather than generic athletics", () => {
    const en = render("en", 2);
    const es = render("es", 2);
    for (const label of [
      "Laboratorio de inteligencia artificial y automatización",
      "Diseño de videojuegos, programación y creación de mundos",
      "Transmisiones en vivo, medios digitales y creación de contenido",
      "Estudio de idiomas Polyglot",
      "Ajedrez táctico y pensamiento estratégico",
      "Desarrollo deportivo y acondicionamiento de alto rendimiento",
      "Artes visuales y laboratorio creativo STEAM",
      "Velocidad, agilidad, resistencia y entrenamiento específico para cada deporte",
      "Modelado 3D, diseño gráfico y proyectos prácticos de creación",
    ]) expect(es).toContain(label);
    expect(en).toContain("Athletic Development &amp; High-Performance Conditioning");
    expect(es).not.toMatch(/atletismo/i);
    expect(es).toContain("Python/Scratch");
    expect(es).toContain("Minecraft");
  });

  it("displays Spanish intensive labels while retaining existing English radio values", () => {
    const es = render("es", 3);
    expect(es).toContain("Opción de prioridad #1");
    expect(es).toContain('value="Priority #1 Choice"');
    expect(es).toContain('value="No preference (Assign based on lab/facility availability)"');
    expect(es).toContain("Sin preferencia (Asignar según la disponibilidad de laboratorios e instalaciones)");
    expect(es).toContain("dos sesiones de 1 hora");
    expect(es).toContain("un bloque intensivo de 2 horas");
    expect(render("en", 3)).toContain("two 1-hour sessions");
  });

  it("localizes existing validation errors immediately without changing form input values", () => {
    const errors = { studentName: "required", contactEmail: "validEmail" };
    const en = render("en", 1, false, errors);
    const es = render("es", 1, false, errors);
    expect(en).toContain("Valid email required");
    expect(es).toContain("Ingresa un correo electrónico válido");
    expect(es).toContain("Campo obligatorio");
    for (const html of [en, es]) {
      expect(html).toContain('value="Sofia Martinez"');
      expect(html).toContain('value="Carlos Martinez"');
      expect(html).toContain('value="parent@email.com"');
      expect(html).toContain('value="+52 999 123 4567"');
    }
    expect(es).not.toContain("Valid email required");
  });

  it("translates review labels but leaves names, private experience, and signatures untouched", () => {
    const es = render("es", 4, false, { deviceConfirmed: "device", parentSignature: "signature" });
    expect(es).toContain("Preparatoria / Residencia deportiva");
    expect(es).toContain("Opción de prioridad #1");
    expect(es).toContain("Sofia Martinez");
    expect(es).toContain("My private experience stays exactly as entered.");
    expect(es).toContain('value="Carlos Martinez"');
    expect(es).toContain("Confirma la disponibilidad del dispositivo");
    expect(es).toContain("La firma es obligatoria");
    expect(es).toContain("Firma electrónica de la madre, padre o tutor");
  });

  it("localizes pending and submit states", () => {
    expect(render("en", 4)).toContain("Submit Selections ✓");
    expect(render("es", 4)).toContain("Enviar selecciones ✓");
    state.pending = true;
    expect(render("en", 4)).toContain("Submitting…");
    expect(render("es", 4)).toContain("Enviando…");
  });

  it("localizes the success summary and preserves the 2–3 business-day confirmation promise", () => {
    const en = render("en", 4, true);
    const es = render("es", 4, true);
    expect(en).toContain("Selections Submitted!");
    expect(en).toContain("within 2–3 business days.");
    expect(es).toContain("¡Selecciones enviadas!");
    expect(es).toContain("en un plazo de 2–3 días hábiles.");
    expect(es).toContain("Opción de prioridad #1");
    expect(es).toContain("Volver al inicio");
    expect(es).toContain('href="/"');
    expect(es).toContain("Sofia Martinez");
    expect(es).toContain("Carlos Martinez");
  });

  it("keeps identifiers, grade values, assets, and mutation fields outside localization", () => {
    for (const id of ["ai_lab", "game_design", "digital_media", "polyglot", "chess", "athletics", "visual_arts"]) {
      expect(source).toContain(`id: "${id}"`);
    }
    for (const grade of [
      "Primary / Elementary (Lower) — K–2",
      "Primary / Upper Elementary — Grades 3–5",
      "Middle School / Residency Junior — Grades 6–8",
      "High School / Athletic Residency — Grades 9–12",
    ]) expect(source).toContain(`"${grade}"`);
    expect(source).toContain('<SelectItem key={g} value={g}>');
    expect(source).toContain("value={t.id}");
    expect(source).toContain('onChange={() => set("intensiveBlock", opt)}');
    expect(source).toContain('src="/logo.png" alt="UOIA"');
    const payload = source.match(/submit\.mutate\(\{([\s\S]*?)\}\);/)?.[1];
    expect(payload).toBeDefined();
    for (const key of ["studentName", "gradeLevel", "parentName", "contactEmail", "choice1", "choice2", "choice3", "intensiveBlock", "deviceConfirmed", "parentSignature"]) {
      expect(payload).toContain(`${key}: form.${key},`);
    }
    for (const key of ["whatsapp", "priorExperience"]) expect(payload).toContain(`${key}: form.${key} || undefined,`);
    expect(payload).not.toMatch(/isSpanish|language|getTrackLabel|getGradeLabel|getIntensiveLabel/);
  });

  it("uses only shared language context without reloads, translation services, or form reset effects", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage()");
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).not.toMatch(/useState[^\n]*(?:language|isSpanish)|useEffect|location\.reload|location\.href|google\.translate|translate\.google|fetch\(|localStorage|sessionStorage|key=\{language\}/);
  });
});
