import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import Footer from "../client/src/components/Footer";

const languageState = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("../client/src/contexts/LanguageContext", () => ({
  useLanguage: () => languageState,
}));

// This project's server-only Vitest configuration uses the classic JSX transform.
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const footerSource = readFileSync(resolve(process.cwd(), "client/src/components/Footer.tsx"), "utf8");
const labels = [
  ["Empowering the next generation of Knowledge Seekers through S.T.E.A.M. innovation, global citizenship, and creative leadership.", "Impulsamos a la próxima generación de Knowledge Seekers mediante la innovación S.T.E.A.M., la ciudadanía global y el liderazgo creativo."],
  ["Contact & Location", "Contacto y ubicación"],
  ["Address", "Dirección"],
  ["13 km from Mérida", "A 13 km de Mérida"],
  ["Phone", "Teléfono"],
  ["Email", "Correo electrónico"],
  ["Office hours", "Horario de oficina"],
  ["Mon – Fri: 8:00 AM – 5:00 PM", "Lun – Vie: 8:00 AM – 5:00 PM"],
  ["Public skate classes: Friday & Saturday. Confirm session times and availability with the team.", "Clases públicas de skate: viernes y sábados. Consulta horarios y disponibilidad con el equipo."],
  ["Quick Links", "Enlaces rápidos"],
  ["Home", "Inicio"],
  ["Parent Stories", "Testimonios de familias"],
  ["Student Dashboard", "Panel del estudiante"],
  ["Learning Software & Licenses", "Software educativo y licencias"],
  ["AI Academy", "Academia de IA"],
  ["Polyglot Program", "Programa políglota"],
  ["Athletics", "Deportes"],
  ["Skateboard Academy", "Academia de Skate"],
  ["Blog & News", "Blog y noticias"],
  ["About Us", "Nosotros"],
  ["Media Gallery", "Galería multimedia"],
  ["Contact", "Contacto"],
  ["Admissions", "Admisiones"],
  ["Apply Now", "Solicitar ahora"],
  ["Track Application", "Consultar solicitud"],
  ["Scholarships", "Becas"],
  ["Tuition & Fees", "Colegiatura y cuotas"],
  ["Student Portal", "Portal del estudiante"],
  ["Apply for Admission →", "Solicitar admisión →"],
  ["All rights reserved.", "Todos los derechos reservados."],
  ["Privacy Policy", "Política de privacidad"],
  ["Terms of Service", "Términos de servicio"],
] as const;

const expectedHrefs = [
  "https://www.facebook.com/universaloneacademy",
  "https://www.instagram.com/uone.international.academy/",
  "https://www.youtube.com/@universalonemerida",
  "https://universaloneacademy.com",
  "https://maps.google.com/?q=Calle+18+101,+97345+Conkal,+Yucatán,+Mexico",
  "tel:+19901014135",
  "mailto:admissions@universaloneacademy.com",
  "/",
  "/parent-stories",
  "/student-dashboard",
  "/learning-software",
  "/ai-academy",
  "/polyglot",
  "/athletics",
  "/skateboard-academy",
  "/worldschool",
  "/blog",
  "/about",
  "/media",
  "/contact",
  "/apply",
  "/portal",
  "/apply#scholarships",
  "/apply#tuition",
  "https://uni1starstimeback.click/login",
  "/apply",
  "/privacy",
  "/contact",
  "https://universaloneacademy.com",
];

function renderFooter(language: "en" | "es") {
  languageState.language = language;
  return renderToStaticMarkup(
    React.createElement(Router, { ssrPath: "/" }, React.createElement(Footer)),
  ).replaceAll("&amp;", "&");
}

function visibleText(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}

function hrefs(html: string) {
  return Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g), match => match[1]);
}

describe("Footer native localization", () => {
  for (const language of ["en", "es"] as const) {
    it(`renders every static footer label in ${language} without browser translation`, () => {
      const html = renderFooter(language);
      const text = visibleText(html);
      for (const pair of labels) {
        expect(text).toContain(pair[language === "es" ? 1 : 0]);
      }
      expect(html).toContain(`aria-label="${language === "es" ? "Universal One en Facebook" : "Universal One on Facebook"}"`);
      expect(html).toContain(`aria-label="${language === "es" ? "Universal One en Instagram" : "Universal One on Instagram"}"`);
      expect(html).toContain(`aria-label="${language === "es" ? "Universal One en YouTube" : "Universal One on YouTube"}"`);
      expect(html).toContain(`aria-label="${language === "es" ? "Sitio web de Universal One" : "Universal One website"}"`);
      if (language === "es") {
        for (const pair of labels) {
          expect(html).not.toContain(`>${pair[0]}<`);
        }
        expect(text).not.toMatch(/Atletismo|VAPOR/);
      }
    });

    it(`preserves every original destination, contact fact, brand, and schedule in ${language}`, () => {
      const html = renderFooter(language);
      const text = visibleText(html);
      expect(hrefs(html)).toEqual(expectedHrefs);
      for (const fact of [
        "Universal One", "International Academy", "Worldschool Yucatán", "Knowledge Seekers", "S.T.E.A.M.",
        "Calle 18 101, 97345", "Conkal, Yucatán, México", "990 101 4135",
        "admissions@universaloneacademy.com", "8:00 AM – 5:00 PM",
        `© ${new Date().getFullYear()} Universal One International Academy.`,
      ]) {
        expect(text).toContain(fact);
      }
      expect(html).not.toMatch(/<form|<iframe|<script/);
    });
  }

  it("uses only the shared context and stable route keys for native language changes", () => {
    expect(footerSource).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(footerSource).toContain("const { language } = useLanguage();");
    expect(footerSource).toContain('const isSpanish = language === "es";');
    expect(footerSource.match(/<li key=\{link\.href\}>/g)).toHaveLength(2);
    expect(footerSource).not.toMatch(/useState|useEffect|window\.|document\.|localStorage|sessionStorage|fetch\(|axios|google\.translate|translate\.google|key=\{language\}|key=\{link\.label\}/);

    const english = renderFooter("en");
    const spanish = renderFooter("es");
    const englishAgain = renderFooter("en");
    expect(english).not.toEqual(spanish);
    expect(englishAgain).toEqual(english);
    expect(hrefs(spanish)).toEqual(hrefs(english));
  });
});
