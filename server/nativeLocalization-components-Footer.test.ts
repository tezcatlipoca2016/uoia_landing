import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import Footer from "../client/src/components/Footer";
import { NAV_LINKS, EXISTING_FAMILIES } from "../client/src/components/NavBar";
import { navigationLabel } from "../client/src/lib/navigationLocalization";

const languageState = vi.hoisted(() => ({ language: "en" as "en" | "es" }));
vi.mock("../client/src/contexts/LanguageContext", () => ({ useLanguage: () => languageState }));
// Footer owns placement, not subscription. The real inline form has its own
// mocked-mutation behavior suite; this boundary never invokes DB or network.
vi.mock("../client/src/components/NewsletterPopup", () => ({ default: ({ inline }: { inline?: boolean }) => inline ? React.createElement("div", { "data-inline-newsletter": true }) : null }));
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const footerSource = readFileSync(resolve(process.cwd(), "client/src/components/Footer.tsx"), "utf8");
const preservedHrefs = [
  "https://www.facebook.com/universaloneacademy", "https://www.instagram.com/uone.international.academy/", "https://www.youtube.com/@universalonemerida", "https://universaloneacademy.com",
  "https://maps.google.com/?q=Calle+18+101,+97345+Conkal,+Yucatán,+Mexico", "tel:+529901014135", "mailto:admissions@universaloneacademy.com",
  "/", "/parent-stories", "/student-dashboard", "/learning-software", "/ai-academy", "/polyglot", "/athletics", "/skateboard-academy", "/worldschool", "/blog", "/about", "/media", "/contact", "/apply", "/portal", "/apply#scholarships", "/apply#tuition", "https://uni1starstimeback.click/login", "/privacy",
];
const labels = [
  ["Talk with Admissions", "Habla con Admisiones"], ["13 km from Mérida", "A 13 km de Mérida"], ["Mon–Fri: 8:00 AM–5:00 PM", "Lun–vie: 8:00 AM–5:00 PM"],
  ["Public skate classes: Friday & Saturday. Confirm session times and availability with the team.", "Clases públicas de skate: viernes y sábados. Consulta horarios y disponibilidad con el equipo."],
  ["View tuition and fees", "Ver colegiaturas y cuotas"], ["Student Hub", "Centro del estudiante"], ["Courses and resources for enrolled students, separate from admissions status.", "Cursos y recursos de estudiantes inscritos, separados del seguimiento de admisiones."],
  ["All rights reserved.", "Todos los derechos reservados."], ["Privacy policy", "Aviso de privacidad"], ["Contact and enquiries", "Contacto y consultas"],
] as const;
function renderFooter(language: "en" | "es", path = "/") {
  languageState.language = language;
  return renderToStaticMarkup(React.createElement(Router, { ssrPath: path }, React.createElement(Footer))).replaceAll("&amp;", "&");
}
const visibleText = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const hrefs = (html: string) => Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g), match => match[1]);

describe("Footer native localization", () => {
  for (const language of ["en", "es"] as const) {
    it(`renders the complete shared link inventory and native labels in ${language}`, () => {
      const html = renderFooter(language); const text = visibleText(html);
      for (const pair of labels) expect(text).toContain(pair[language === "es" ? 1 : 0]);
      for (const group of [...NAV_LINKS, EXISTING_FAMILIES]) {
        expect(text).toContain(navigationLabel(group, language));
        for (const item of group.children) { expect(text).toContain(navigationLabel(item, language)); expect(hrefs(html)).toContain(item.href); }
      }
      for (const label of ["Facebook", "Instagram", "YouTube", language === "es" ? "Sitio web oficial" : "Official website"]) expect(html).toContain(`aria-label="Universal One · ${label}"`);
      expect(html).toContain('translate="no"'); expect(html).toContain(`lang="${language}"`);
      expect(html).not.toMatch(/Atletismo|VAPOR|<iframe|<script/);
    });
    it(`preserves original destinations, contact facts and school-code scope in ${language}`, () => {
      const html = renderFooter(language); const text = visibleText(html);
      for (const href of preservedHrefs) expect(hrefs(html), href).toContain(href);
      for (const fact of ["Universal One", "Calle 18 101, 97345 Conkal, Yucatán, México", "990 101 4135", "admissions@universaloneacademy.com", "8:00 AM–5:00 PM", `© ${new Date().getFullYear()} Universal One International Academy.`, "Mérida", "Denver", "Typebridge", "StarNet Quest", "Amoxcalli"]) expect(text).toContain(fact);
      for (const href of ["/gap-year", "/gap-year-program", "/admin", "/admin/security", "/cms"]) expect(hrefs(html)).not.toContain(href);
      for (const anchor of html.match(/<a\b[^>]*>/g) ?? []) if (anchor.includes('target="_blank"')) expect(anchor).toContain('rel="noopener noreferrer"');
      expect(html).not.toMatch(/<form|<iframe|<script/);
    });
    it(`shows the exact native LIOTA winter camp link as an ordinary followed anchor in ${language}`, () => {
      const html = renderFooter(language);
      const href = language === "es" ? "https://liotacamps.com/" : "https://liotacamps.com/en";
      const label = language === "es" ? "Campamento de Invierno en Conkal, cerca de Mérida" : "Winter Camp for Kids in Conkal, near Mérida";
      const anchors = Array.from(html.matchAll(/<a\b[^>]*>[^<]*<\/a>/g), match => match[0]);
      const matches = anchors.filter(anchor => anchor.includes(`href="${href}"`));
      expect(matches).toHaveLength(1);
      expect(matches[0]).toContain(`>${label}</a>`);
      expect(matches[0]).toContain('class="inline-flex min-h-11 items-center underline underline-offset-4"');
      expect(matches[0]).not.toMatch(/nofollow|sponsored|ugc|target=|hidden|sr-only/);
    });
  }
  it("mounts only the inline newsletter on Home and never on sensitive/student/form surfaces", () => {
    expect(renderFooter("en")).toContain("data-inline-newsletter");
    for (const path of ["/apply", "/admissions", "/schedule-visit", "/enrollment", "/portal", "/student-dashboard", "/student-software", "/admin/security", "/about"]) expect(renderFooter("en", path)).not.toContain("data-inline-newsletter");
  });
  it("uses shared language state with stable link identity and unchanged destinations across EN→ES→EN", () => {
    expect(footerSource).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(footerSource).toContain("const { language } = useLanguage();");
    expect(footerSource).toContain('const isSpanish = language === "es";');
    expect(footerSource).toContain('key={`${item.label}-${item.href}`}');
    expect(footerSource).not.toMatch(/useState|useEffect|window\.|document\.|localStorage|sessionStorage|fetch\(|axios|google\.translate|translate\.google|key=\{language\}|key=\{link\.label\}/);
    const english = renderFooter("en"); const spanish = renderFooter("es");
    expect(english).not.toEqual(spanish); expect(renderFooter("en")).toEqual(english);
    const withoutWinterCamp = (html: string) => hrefs(html).filter(href => href !== "https://liotacamps.com/en" && href !== "https://liotacamps.com/");
    expect(withoutWinterCamp(spanish)).toEqual(withoutWinterCamp(english));
  });
});
