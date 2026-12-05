import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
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
  it("adds native bilingual desktop/mobile Student Life menu access", () => {
    const life = nav.slice(nav.indexOf('label: "Student Life"'), nav.indexOf('label: "Admissions"'));
    expect(life).toContain('label: "Student Dashboard"');
    expect(life).toContain('labelEs: "Panel del estudiante"');
    expect(life).toContain('href: "/student-dashboard"');
    expect(nav.match(/link.children.map\(child/g)).toHaveLength(2);
    expect(nav).toContain('child.href === "/student-dashboard"');
    expect(nav.match(/https:\/\/uni1starstimeback.click\/login/g)).toHaveLength(2);
  });
  it("provides a homepage entry beneath the student portal and a footer link", () => {
    const portal = home.indexOf('href="https://uni1starstimeback.click/login"');
    const hub = home.indexOf('href="/student-dashboard"');
    expect(hub).toBeGreaterThan(portal);
    expect(hub).toBeLessThan(home.indexOf("{/* Floating badge — globe */}"));
    expect(home).toContain("Student dashboard · All your resources");
    expect(home).toContain("Panel del estudiante · Todos tus recursos");
    expect(footer).toContain('href: "/student-dashboard"');
    expect(footer).toContain('language === "es" ? "Panel del estudiante" : "Student Dashboard"');
    expect(footer).toContain("https://uni1starstimeback.click/login");
  });
  it("keeps learning resource searches free from translation DOM rewriting and marketing popups", () => {
    expect(app).toContain('const isStudentDashboard = location === "/student-dashboard" || location === "/student/dashboard";');
    expect(app).toContain("!isSignupRoute && !isStudentDashboard");
    expect(app).toContain("<NewsletterPopup />");
    expect(app).not.toContain("SiteTranslationBridge");
  });
});
