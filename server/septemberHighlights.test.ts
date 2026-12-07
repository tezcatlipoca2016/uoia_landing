import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import FirstWeekLearningProof from "../client/src/components/FirstWeekLearningProof";

// The server-only Vitest configuration uses the classic JSX transform.
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const render = (isSpanish: boolean, compact?: boolean) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/" },
    React.createElement(FirstWeekLearningProof, { isSpanish, compact })),
);

const locales = [
  {
    isSpanish: false,
    lang: "en",
    title: "September 2026: learning in numbers.",
    labels: ["active math learners", "math questions attempted", "overall math accuracy", "completed ReadTheory quizzes"],
    period: "September 2026 only; separate from the 2025–2026 annual results.",
    context: "An academy-wide aggregate reading to discuss practice and next steps; it does not represent individual grades or student outcomes.",
    accuracyAria: "September overall math accuracy: 82.3 percent",
    reportCta: "View the September public report",
    modelCta: "Explore the two-hour academic model",
    fullTitle: "September learning, with the context families deserve.",
    months: ["September", "October", "November"],
    statuses: ["Published", "Verifying", "Next"],
    reportingTitle: "A place for every monthly report",
    privacyTitle: "Public evidence, privacy protected",
  },
  {
    isSpanish: true,
    lang: "es-MX",
    title: "Septiembre de 2026: el aprendizaje en cifras.",
    labels: ["estudiantes activos de matemáticas", "preguntas de matemáticas intentadas", "precisión total de matemáticas", "cuestionarios ReadTheory completados"],
    period: "Solo septiembre de 2026; estos datos son independientes de los resultados anuales de 2025–2026.",
    context: "Una lectura agregada de la academia para conversar sobre práctica y próximos pasos; no representa calificaciones ni resultados individuales.",
    accuracyAria: "Precisión total de matemáticas de septiembre: 82.3 por ciento",
    reportCta: "Ver informe público de septiembre",
    modelCta: "Conoce el modelo académico de dos horas",
    fullTitle: "El aprendizaje de septiembre, con el contexto que las familias merecen.",
    months: ["Septiembre", "Octubre", "Noviembre"],
    statuses: ["Publicado", "En verificación", "Próximo"],
    reportingTitle: "Un lugar para cada reporte mensual",
    privacyTitle: "Prueba pública, privacidad protegida",
  },
] as const;

for (const locale of locales) {
  describe(`September homepage highlights (${locale.lang})`, () => {
    it("renders exactly four unchanged September metrics with native labels and heading", () => {
      const html = render(locale.isSpanish, true);
      expect(html).toContain(`lang="${locale.lang}"`);
      expect(html).toContain(`>${locale.title}</h2>`);
      const cards = [...html.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map(match => match[1]);
      expect(cards).toHaveLength(4);
      ["29", "6,506", "82.3%", "77"].forEach((value, index) => {
        expect(cards[index]).toContain(`>${value}</p>`);
        expect(cards[index]).toContain(`>${locale.labels[index]}</h3>`);
      });
    });

    it("keeps September separate from annual 2025–2026 and explains aggregate, not individual outcomes", () => {
      const html = render(locale.isSpanish, true);
      expect(html).toContain(locale.period);
      expect(html).toContain(locale.context);
      expect(html).toContain('id="september-learning-highlights-context"');
      expect(html).not.toMatch(/year.over.year|improved by|outperform|garantiza|mejoró|supera a/i);
    });

    it("exposes an accurately labelled 82.3 percent meter on a 0–100 scale, not invented progress", () => {
      const html = render(locale.isSpanish, true);
      const meter = html.match(/<div\b[^>]*role="meter"[^>]*>/)?.[0];
      expect(meter).toBeDefined();
      expect(meter).toContain(`aria-label="${locale.accuracyAria}"`);
      expect(meter).toContain('aria-describedby="september-learning-highlights-context"');
      expect(meter).toContain('aria-valuemin="0"');
      expect(meter).toContain('aria-valuemax="100"');
      expect(meter).toContain('aria-valuenow="82.3"');
      expect(meter).toContain('aria-valuetext="82.3%"');
      expect(html).toContain('style="width:82.3%"');
      expect(html).toContain(">0%</span>");
      expect(html).toContain(">100%</span>");
      expect(html).not.toContain('role="progressbar"');
    });

    it("offers only safe internal report and two-hour-model links with native CTAs", () => {
      const html = render(locale.isSpanish, true);
      const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
      expect(links).toHaveLength(2);
      expect(links[0][1]).toContain('href="/academy-data"');
      expect(links[0][2]).toContain(locale.reportCta);
      expect(links[1][1]).toContain('href="/ai-academy"');
      expect(links[1][2]).toContain(locale.modelCta);
      for (const link of links) expect(link[1]).not.toMatch(/target=|https?:|javascript:/);
    });

    it("stays compact and responsive without future unverified months or new media", () => {
      const html = render(locale.isSpanish, true);
      expect(html).toContain("bg-[#faf7ef] py-8");
      expect(html).toContain("sm:py-10");
      expect(html).toContain("grid-cols-1");
      expect(html).toContain("min-[380px]:grid-cols-2");
      expect(html).toContain("lg:grid-cols-4");
      expect(html).not.toMatch(/October|November|Octubre|Noviembre|Verifying|En verificación|<img|<video|<iframe/);
      expect(html).not.toMatch(/py-20|py-28/);
    });

    it("defaults to the original complete board, including months, accuracy chart and privacy copy", () => {
      const html = render(locale.isSpanish);
      expect(html).toBe(render(locale.isSpanish, false));
      expect(html).toContain('id="monthly-learning-evidence"');
      expect(html).not.toContain('id="september-learning-highlights"');
      expect(html).toContain(locale.fullTitle);
      expect(html).toContain(locale.reportingTitle);
      expect(html).toContain(locale.privacyTitle);
      expect(html).toContain(locale.context);
      for (const month of locale.months) expect(html).toContain(`>${month}</p>`);
      for (const status of locale.statuses) expect(html).toContain(`>${status}</span>`);
      for (const label of locale.labels) expect(html).toContain(label);
      for (const value of ["29", "6,506", "82.3%", "77"]) expect(html).toContain(`>${value}</p>`);
      expect(html).toContain('role="progressbar"');
      expect(html).toContain('aria-valuenow="82.3"');
      expect(html).toContain("transform:scaleX(0.823);transform-origin:left center");
      expect(html).toContain('href="/academy-data"');
      expect(html).toContain('href="/ai-academy"');
    });

    it("renders compact and full boards together with unique IDs and valid heading/context references", () => {
      const html = renderToStaticMarkup(React.createElement(Router, { ssrPath: "/" },
        React.createElement(React.Fragment, null,
          React.createElement(FirstWeekLearningProof, { isSpanish: locale.isSpanish, compact: true }),
          React.createElement(FirstWeekLearningProof, { isSpanish: locale.isSpanish })),
      ));
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toEqual(expect.arrayContaining([
        "september-learning-highlights", "september-learning-highlights-title",
        "september-learning-highlights-context", "monthly-learning-evidence", "math-accuracy-title",
      ]));
      const section = html.match(/<section\b[^>]*id="september-learning-highlights"[^>]*>/)?.[0];
      expect(section).toContain('aria-labelledby="september-learning-highlights-title"');
      for (const match of html.matchAll(/\saria-(?:labelledby|describedby)="([^"]+)"/g)) {
        for (const id of match[1].split(" ")) expect(ids).toContain(id);
      }
    });
  });
}

describe("Detailed evidence board preservation", () => {
  it("preserves the original shared bilingual copy and full-board JSX byte-for-byte", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/FirstWeekLearningProof.tsx"), "utf8");
    const copy = source.slice(source.indexOf("  const copy ="), source.indexOf("\n\n  if (compact)"));
    const fullBoard = source.slice(source.lastIndexOf("  return ("));
    const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
    // Captured from the component before adding compact mode; includes metrics, chart, months and copy.
    expect(sha256(copy)).toBe("302822b0ddaf9ff2a19e924b630bfa6a491bab20af1dc1c51370260cf069b859");
    expect(sha256(fullBoard)).toBe("e0a4d946ef088147d404c593b01709d844a5a0ca84a108452d073b96902d0c68");
  });
});
