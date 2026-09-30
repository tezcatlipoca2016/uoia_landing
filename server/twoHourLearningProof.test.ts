import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const statsSource = readFileSync(resolve(process.cwd(), "client/src/components/ProgramStats.tsx"), "utf8");
const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("focused two-hour learning proof", () => {
  it("centers verified annual UOIA learning evidence on a focused two-hour academic model", () => {
    expect(statsSource).toContain("A 2-hour academic core. A full year of work you can review.");
    expect(statsSource).toContain("Un núcleo académico de 2 horas. Un año completo de trabajo que puedes revisar.");
    expect(statsSource).toContain("2025–2026 ACADEMIC EVIDENCE");
    expect(statsSource).toContain("EVIDENCIA ACADÉMICA 2025–2026");
    expect(statsSource).toContain("40,538");
    expect(statsSource).toContain("73,496");
    expect(statsSource).toContain("75.54%");
  });

  it("keeps all six public metrics aligned on desktop and gives annual evidence a stable homepage anchor", () => {
    expect(statsSource).toContain("lg:grid-cols-6");
    expect(homeSource).toContain("grid grid-cols-2 gap-x-4 gap-y-6 pt-8 sm:grid-cols-4");
    expect(homeSource).toContain("whitespace-nowrap leading-none text-[clamp(1.05rem,2.3vw,1.5rem)]");
    expect(homeSource).toContain('{ number: "S.T.E.A.M."');
    expect(homeSource).toContain("https://www.facebook.com/universaloneacademy/reviews");
    expect(homeSource).toContain("Read real recommendations on Facebook.");
    expect(statsSource).toContain('id="annual-academic-evidence"');
  });
});
