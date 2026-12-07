import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const appSource = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");
const navSource = readFileSync(resolve(process.cwd(), "client/src/components/NavBar.tsx"), "utf8");
const careersSource = readFileSync(resolve(process.cwd(), "client/src/pages/Careers.tsx"), "utf8");

describe("Careers page access", () => {
  it("registers the bilingual Lead Learning Guide page", () => {
    expect(appSource).toMatch(/const Careers = lazy\(\(\) => import\(["']\.\/pages\/Careers["']\)\)/);
    expect(appSource).toContain('<Route path={"/careers"} component={Careers} />');
    expect(careersSource).toContain("Lead Learning Guide");
    expect(careersSource).toContain("Guía Principal de Aprendizaje");
  });

  it("offers a clear public navigation route to Join Our Team", () => {
    expect(navSource).toContain('label: "Join Our Team"');
    expect(navSource).toContain('href: "/careers"');
  });
});
