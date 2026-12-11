import { expectCentralOverlayWiring, expectSensitiveRoute, expectNoOverlays } from "./frontendContractTestUtils";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROUTE_MANIFEST } from "../shared/routePolicy";
import { jsxElements, parseTsx } from "./frontendContractTestUtils";
const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const app = source("client/src/App.tsx");
const nav = source("client/src/components/NavBar.tsx");
const home = source("client/src/pages/Home.tsx");
const footer = source("client/src/components/Footer.tsx");

describe("student resource dashboard navigation", () => {
  it("registers a dedicated route and student-path alias without altering protected staff routes", () => {
    expect(app).toContain('<Route path={"/student-dashboard"} component={StudentDashboard} />');
    expect(app).toContain('<Route path={"/student/dashboard"} component={StudentDashboard} />');
    expect(app).toContain('<Route path={"/admin"}>');
    expect(app).toContain("<StaffGuard>");
    expect(app).toContain('<Route path={"/portal"} component={Portal} />');
  });
  it("preserves all ten staff-guarded routes, including sensitive AdminSecurity", () => {
    const file = parseTsx("client/src/App.tsx");
    const guarded = jsxElements(file, "Route").filter(node => /<StaffGuard[\s>]/.test(node.getText(file))).map(node => node.getText(file).match(/path=\{"([^"]+)"\}/)?.[1]).sort();
    const expected = ["/admin", "/admin/security", "/cms", "/cms/blog", "/cms/blog/new", "/cms/blog/:id", "/cms/pages", "/cms/staff", "/cms/media", "/cms/settings"].sort();
    expect(guarded).toEqual(expected);
    expect(ROUTE_MANIFEST.filter(route => route.staffGuard).map(route => route.path).sort()).toEqual(expected);
    expectSensitiveRoute("/admin/security");
  });
  it("adds native bilingual shared existing-family menu access", () => {
    const life = nav.slice(nav.indexOf('label: "Student Life"'), nav.indexOf('label: "Admissions"'));
    expect(life).toContain('label: "Student Dashboard"');
    expect(life).toContain('labelEs: "Panel del estudiante"');
    expect(life).toContain('href: "/student-dashboard"');
    expect(nav).toContain("<NavigationLinks group={EXISTING_FAMILIES}");
    expect(nav).toContain("<NavigationLinks group={group}");
    expect(nav.match(/https:\/\/uni1starstimeback.click\/login/g)).toHaveLength(1);
  });
  it("provides an explicit homepage family-utility path and shared footer resources", () => {
    expect(home).toContain('href: "#existing-families"');
    expect(home).toContain("Go to Student Hub");
    expect(home).toContain("Ir al Centro del estudiante");
    expect(home).toContain("In Student Hub, you can find courses");
    expect(home).toContain("En el Centro del estudiante encontrarás cursos");
    expect(footer).toContain('id="existing-families"');
    expect(footer).toContain("{groupLinks(EXISTING_FAMILIES)}");
    expect(nav).toContain('href: "/student-dashboard"');
    expect(nav).toContain('href: "https://uni1starstimeback.click/login"');
  });
  it("keeps learning resource searches free from translation DOM rewriting and marketing popups", () => {
    expectCentralOverlayWiring();
    for (const path of ["/student-dashboard", "/student/dashboard", "/admin/security"]) expectSensitiveRoute(path);
    expect(app).toContain("<NewsletterPopup />");
    expect(app).not.toContain("SiteTranslationBridge");
  });
});
