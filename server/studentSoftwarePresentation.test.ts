import { expectCentralOverlayWiring, expectSensitiveRoute, expectNoOverlays } from "./frontendContractTestUtils";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  StudentSoftwareContent,
  type SchoolAccessView,
} from "../client/src/pages/StudentSoftware";
import { edTechTools } from "../client/src/lib/edTechTools";
import { studentLearningResources } from "../client/src/lib/studentLearningResources";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const source = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");
const render = (isSpanish: boolean, view: SchoolAccessView, error?: string) =>
  renderToStaticMarkup(
    React.createElement(
      Router,
      { ssrPath: "/student-software" },
      React.createElement(StudentSoftwareContent, { isSpanish, view, error })
    )
  );

describe("included academy software access", () => {
  it.each([false, true])(
    "renders native bilingual private code entry, not a payment form (Spanish: %s)",
    isSpanish => {
      const html = render(isSpanish, "locked");
      expect(html).toContain(
        `lang="${isSpanish ? "es" : "en"}" translate="no"`
      );
      expect(html).toContain(
        isSpanish ? "sin costo adicional" : "no additional charge"
      );
      expect(html).toContain('type="password"');
      expect(html).toContain('for="school-access-code"');
      expect(html).toContain('id="school-access-code"');
      expect(html).toContain('autoComplete="off"');
      expect(html).toContain('autoCapitalize="none"');
      expect(html).toContain('spellCheck="false"');
      expect(html).toContain('href="/student-dashboard"');
      expect(html).toContain('href="/learning-software#license-plans"');
      expect(html.match(/<article/g)).toHaveLength(3);
      for (const tool of edTechTools) expect(html).toContain(tool.title);
      expect(html).not.toMatch(
        /5150|sk_test_|sk_live_|studentName|customer_email|checkoutUrl|<iframe/
      );
      expect(
        html.match(/<article[\s\S]*?<button[^>]*disabled=""/g)
      ).toHaveLength(3);
    }
  );
  it.each([false, true])(
    "unlocks three tools without exposing student records or a shared identity (Spanish: %s)",
    isSpanish => {
      const html = render(isSpanish, "unlocked");
      expect(html).toContain(
        isSpanish ? "Acceso escolar desbloqueado" : "School access unlocked"
      );
      expect(html).toContain(
        isSpanish ? "Sin Stripe ni tarjeta" : "No Stripe or payment card"
      );
      expect(html).toContain(
        isSpanish ? "su propio progreso" : "their own progress"
      );
      expect(html).toContain(isSpanish ? "8 horas" : "8 hours");
      expect(html).not.toContain('type="password"');
      expect(html).not.toContain('disabled=""');
      expect(html).not.toMatch(
        /5150|#ticket=|accessToken|studentEmail|staffToken/
      );
    }
  );
  it("shows load/unavailable/error states without payment or unsafe token details", () => {
    expect(render(false, "loading")).toContain("Checking your school access");
    const unavailable = render(false, "unavailable");
    expect(unavailable).toContain("temporarily unavailable");
    expect(unavailable).toContain("do not buy a license");
    expect(unavailable).toContain('href="/contact"');
    expect(unavailable).not.toContain('type="password"');
    expect(render(false, "locked", "Check your school code.")).toContain(
      'role="alert"'
    );
  });
  it("connects homepage, dashboard, licensing page and private route without a Stripe mutation", () => {
    const app = source("client/src/App.tsx");
    expect(app).toContain(
      '<Route path={"/student-software"} component={StudentSoftware} />'
    );
    expectCentralOverlayWiring();
    expectSensitiveRoute("/student-software");
    for (const file of [
      "client/src/pages/StudentDashboard.tsx",
      "client/src/pages/LearningSoftware.tsx",
      "client/src/components/EdTechToolsFeature.tsx",
    ])
      expect(source(file)).toContain('href="/student-software"');
    for (const resource of studentLearningResources.filter(
      resource => resource.categoryId === "edtech"
    )) {
      expect(resource.secondaryLink?.href).toBe("/student-software");
      expect(resource.notice.en).toContain("instead of buying a license");
    }
    const page = source("client/src/pages/StudentSoftware.tsx");
    expect(page).toContain("academyAccess.unlock.useMutation");
    expect(page).toContain("academyAccess.launch.useMutation");
    expect(page).toContain("unlock.reset()");
    expect(page).toContain('setCode("")');
    expect(page).not.toMatch(
      /localStorage|sessionStorage|createCheckout|customer_email|5150/
    );
    expect(source("client/src/index.css")).toContain(
      '@source "./pages/StudentSoftware.tsx"'
    );
  });
});
