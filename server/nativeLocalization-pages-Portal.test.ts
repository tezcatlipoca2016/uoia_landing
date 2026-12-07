import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  language: "en" as "en" | "es",
  useState: vi.fn(),
  lookup: vi.fn(),
}));

// Mock only the context boundary, lookup, animation wrapper, and the page's
// initial state. No browser globals, network, provider storage, or DOM rewriting.
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  state.useState.mockImplementation(actual.useState);
  return { ...actual, useState: state.useState };
});
vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ cancelQueries: vi.fn(), removeQueries: vi.fn() }),
}));
vi.mock("@trpc/react-query", () => ({ getQueryKey: () => [["private-family"]] }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    portal: { lookup: { useQuery: state.lookup } }, payment: { listByLead: {} },
    enrollment: {
      getMine: {},
      requestAccess: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      verifyAccess: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      logout: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
    },
  },
}));
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  return {
    motion: {
      div: ({ initial: _initial, animate: _animate, ...props }: Record<string, unknown>) => createElement("div", props),
    },
  };
});

import Portal from "../client/src/pages/Portal";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Portal.tsx"), "utf8");
const record = {
  status: "enrolled",
  studentFirstName: "María",
  studentLastName: "Rivera",
  leadId: "ABC123XYZ456",
  studentId: "UOA-0042",
  scholarshipName: "Founder’s Scholar Award",
  scholarshipPercent: 75,
  scholarshipAmount: "15000",
  familyInvestment: "5000",
  startDate: "2027-01-15",
  residentialPlacement: "Campus record — original text",
};

function renderPortal({
  language = "en",
  searched = false,
  challenge = false,
  data = undefined as typeof record | undefined,
  isLoading = false,
  error = null as Error | null,
}: {
  language?: "en" | "es";
  searched?: boolean;
  challenge?: boolean;
  data?: typeof record;
  isLoading?: boolean;
  error?: Error | null;
} = {}) {
  state.language = language;
  state.lookup.mockReturnValue({ data, isLoading, error });
  state.useState
    .mockImplementationOnce(() => ["ABC123XYZ456", vi.fn()])
    .mockImplementationOnce(() => ["family@example.com", vi.fn()])
    .mockImplementationOnce(() => [challenge ? "00000000-0000-4000-8000-000000000001" : null, vi.fn()])
    .mockImplementationOnce(() => ["", vi.fn()])
    .mockImplementationOnce(() => [searched, vi.fn()])
    .mockImplementationOnce(() => [null, vi.fn()]);
  return renderToStaticMarkup(createElement(Portal));
}

beforeEach(() => {
  // Vitest does not load the application's automatic JSX Vite plugin.
  vi.stubGlobal("React", React);
  state.lookup.mockClear();
  state.useState.mockClear();
});

afterEach(() => vi.unstubAllGlobals());

describe("Portal native localization", () => {
  it.each([
    ["en", ["Application status", "Track Your", "Application", "Lead ID", "Parent Email Address", "Send access code", "Submit Application", "Track Status", "Scholarship Awards", "Apply Now", "Enter Above", "Learn More", "Visit Site"]],
    ["es", ["Estado de tu solicitud", "Da seguimiento a tu", "solicitud", "ID de solicitud", "Correo electrónico de madre, padre o tutor", "Enviar código de acceso", "Enviar solicitud", "Consultar estado", "Becas y reconocimientos", "Solicitar admisión", "Ingresa tus datos arriba", "Más información", "Visitar sitio"]],
  ] as const)("renders the initial interface in %s without a translation service", (language, labels) => {
    const html = renderPortal({ language });
    for (const label of labels) expect(html).toContain(label);
    expect(html).toContain("Universal One Academy");
    expect(html).toContain("Residency Sports VIP");
    expect(html).toContain('href="https://residencysports.vip/"');
    expect(html).toContain('placeholder="your@email.com"');
    expect(html).toContain('value="family@example.com"');
    expect(html).toContain('value="ABC123XYZ456"');
    for (const id of ["portal-lead", "portal-email"]) {
      expect(html).toContain(`for="${id}"`);
      expect(html).toContain(`id="${id}"`);
      expect(html).toContain(`aria-describedby="${id}-help"`);
    }
    expect(html).toContain('href="/student-dashboard"');
    expect(html).toContain(language === "es" ? "no se garantiza una beca" : "an award is not guaranteed");
    expect(html).toContain(language === "es" ? "Ej.: ABC123XYZ456" : "e.g. ABC123XYZ456");
    expect(state.lookup).toHaveBeenCalledWith(
      {},
      { enabled: false, retry: false, staleTime: 0, gcTime: 0 },
    );
  });

  it.each(["en", "es"] as const)("localizes loading and lookup errors in %s", language => {
    expect(renderPortal({ language, searched: true, isLoading: true })).toContain(language === "es" ? "Cargando tu solicitud..." : "Loading your application...");
    const notFound = renderPortal({ language, searched: true });
    expect(notFound).toContain(language === "es" ? "No hay una solicitud vinculada disponible" : "No linked application is available");
    expect(notFound).toContain(language === "es" ? "Volver a verificar acceso" : "Verify access again");
    expect(notFound).toContain(language === "es" ? "contacta a admisiones" : "contact admissions");
    const failed = renderPortal({ language, searched: true, data: record, error: new Error("Private server details") });
    expect(failed).toContain(language === "es" ? "No pudimos cargar tu solicitud" : "We could not load your application");
    expect(failed).toContain(language === "es" ? "Volver a verificar acceso" : "Verify access again");
    expect(failed).not.toContain(record.studentLastName);
    expect(failed).not.toContain(record.scholarshipName);
    expect(failed).not.toContain("Private server details");
  });

  it.each(["en", "es"] as const)("requires a code and hides cached private records before verification in %s", language => {
    const html = renderPortal({ language, challenge: true, data: record });
    expect(html).toContain(language === "es" ? "Código de verificación" : "Verification code");
    expect(html).toContain(language === "es" ? "Si los datos coinciden" : "If those details match");
    expect(html).toContain('autoComplete="one-time-code"');
    expect(html).not.toContain(record.studentLastName);
    expect(html).not.toContain(record.scholarshipName);
  });

  it.each([
    ["en", ["Resources for enrolled families", "Student services", "Application status", "Weekly Journal", "Team Budget &amp; Strategic Shopping Worksheet", "six-athlete team card pool", "Open Worksheet", "Scholarship Award", "Award Name", "Award Percentage", "Scholarship Amount", "Your Investment", "Start Date", "Campus Placement", "Current", "What Happens Next", "Have questions?", "Contact Us"]],
    ["es", ["Recursos para familias inscritas", "Servicios estudiantiles", "Estado de la solicitud", "Diario semanal", "Hoja de trabajo: presupuesto del equipo y compras estratégicas", "equipo de seis deportistas", "Abrir hoja de trabajo", "Beca otorgada", "Nombre de la beca", "Porcentaje de la beca", "Monto de la beca", "Tu inversión", "Fecha de inicio", "Campus asignado", "Etapa actual", "Qué sigue", "¿Tienes preguntas?", "Contáctanos"]],
  ] as const)("localizes enrolled services in %s while preserving family records and links", (language, labels) => {
    const html = renderPortal({ language, searched: true, data: record });
    for (const label of labels) expect(html).toContain(label);
    for (const value of [record.studentFirstName, record.studentLastName, record.leadId, record.studentId, record.scholarshipName, record.startDate, record.residentialPlacement]) {
      expect(html).toContain(value);
    }
    expect(html).toContain("75%");
    expect(html).toContain(parseFloat(record.scholarshipAmount).toLocaleString());
    expect(html).toContain(parseFloat(record.familyInvestment).toLocaleString());
    for (const href of ["/student/journal", "#application-status", "#team-budget-worksheet", "/manus-storage/team_budget_worksheet_669ef23d.pdf", "https://residencysports.vip/", "mailto:admissions@universaloneacademy.com"]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(state.lookup).toHaveBeenCalledWith(
      {},
      { enabled: true, retry: false, staleTime: 0, gcTime: 0 },
    );
  });

  it.each([
    ["prospective", "Inquiry Received", "Solicitud recibida", "Your application has been received by our admissions team.", "Nuestro equipo de admisiones ha recibido tu solicitud.", "Response timing and available places vary.", "Los tiempos y lugares disponibles varían."],
    ["under_review", "Under Review", "En revisión", "Our admissions committee is reviewing your application.", "Nuestro comité de admisiones está revisando tu solicitud.", "Admissions will contact you if additional information is needed.", "Admisiones te contactará si requiere información adicional."],
    ["interview_scheduled", "Interview", "Entrevista", "An interview has been scheduled with our admissions advisor.", "Se ha programado una entrevista con nuestro asesor de admisiones.", "Please check your email for interview details.", "Revisa tu correo electrónico para conocer los detalles de la entrevista."],
    ["scholarship_review", "Scholarship Review", "Evaluación de beca", "Your application is being reviewed for scholarship opportunities.", "Tu solicitud está en evaluación para determinar las oportunidades de beca.", "A decision will be communicated shortly.", "Te comunicaremos la decisión en breve."],
    ["accepted", "Accepted", "Admisión aprobada", "Congratulations! Your scholar has been accepted to Universal One.", "¡Felicidades! Tu estudiante ha sido aceptado en Universal One.", "official Acceptance Package, Scholarship Award Letter, and enrollment instructions.", "paquete oficial de aceptación, la carta de otorgamiento de beca y las instrucciones de inscripción."],
    ["enrolled", "Enrolled", "Inscripción completada", "Welcome to the Universal One family! Enrollment is complete.", "¡Bienvenidos a la familia Universal One! La inscripción está completa.", "orientation details and next steps.", "los detalles de la orientación y los siguientes pasos."],
  ])("localizes the %s status badge, progress description, and next steps", (status, enLabel, esLabel, enDesc, esDesc, enNext, esNext) => {
    const en = renderPortal({ language: "en", searched: true, data: { ...record, status } });
    const es = renderPortal({ language: "es", searched: true, data: { ...record, status } });
    for (const text of [enLabel, enDesc, enNext]) expect(en).toContain(text);
    for (const text of [esLabel, esDesc, esNext]) expect(es).toContain(text);
    expect(en + es).not.toMatch(/(?:24|48) (?:hours|horas)/);
    expect(es).not.toContain(enDesc);
    expect(es).not.toContain(enNext);
    if (status !== "enrolled") {
      expect(en).not.toContain('href="/student/journal"');
      expect(es).not.toContain('href="/student/journal"');
    }
  });

  it("keeps an unrecognized API status verbatim rather than translating identifiers", () => {
    expect(renderPortal({ language: "es", searched: true, data: { ...record, status: "private_status_identifier" } })).toContain("private_status_identifier");
  });

  it("uses only shared language state and keeps localized card keys stable", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage();");
    expect(source).toContain('const isSpanish = language === "es";');
    expect(source).toContain("key={card.key}");
    expect(source).toContain("key={step.key}");
    expect(source).not.toContain("key={card.title}");
    expect(source).not.toMatch(/GoogleTranslate|googtrans|translate\.google|localStorage|sessionStorage|document\.|window\.|location\.reload|fetch\(/);
    expect(source).not.toMatch(/\[language,\s*setLanguage\]|useState\(["'](?:en|es)["']\)/);
    expect(source).toContain("leadId: leadId.trim().toUpperCase()");
    expect(source).toContain("email: email.trim().toLowerCase()");
    expect(source).toContain('USD: "$", EUR: "€", GBP: "£", MXN: "MX$"');
  });

  it("leaves no untranslated JSX text or static accessibility captions except brands and symbols", () => {
    const ast = ts.createSourceFile("Portal.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const untranslated: string[] = [];
    const allowed = new Set(["U", "Universal One Academy", "Residency Sports VIP", "⏳", "🔍", ".", "%"]);
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node)) {
        const text = node.text.trim();
        if (text && !allowed.has(text)) untranslated.push(text);
      }
      if (ts.isJsxAttribute(node) && ["aria-label", "title", "alt", "placeholder"].includes(node.name.getText(ast)) && node.initializer && ts.isStringLiteral(node.initializer)) {
        // Email examples are intentionally preserved, not translated.
        if (node.initializer.text !== "your@email.com") untranslated.push(node.initializer.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    expect(untranslated).toEqual([]);
  });
});
