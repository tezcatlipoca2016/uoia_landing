import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/AIAcademy.tsx"), "utf8");

describe("AI Academy learning pathways", () => {
  it("presents the focused two-hour morning core", () => {
    expect(source).toContain('"Morning Block: "');
    expect(source).toContain('"2 Hours of Focus"');
    expect(source).toContain('"AI Core Block"');
    expect(source).toContain('"Math (20 min)"');
  });

  it("presents the afternoon S.T.E.A.M. electives pathway", () => {
    expect(source).toContain("STEAM Workshops");
    expect(source).toContain("Middle School — Student-Selected Electives");
    expect(source).toContain("High School — Student-Selected Electives");
  });

  it("presents an online-learning route with an enrollment action", () => {
    expect(source).toContain("Fully Online Available");
    expect(source).toContain("Learn From");
    expect(source).toContain("Apply for Online Enrollment");
  });

  it("keeps the public academic and online-learning journey available in native Spanish", () => {
    expect(source).toContain("Bloque de la tarde");
    expect(source).toContain("talleres S.T.E.A.M.");
    expect(source).toContain("Disponible totalmente en línea");
    expect(source).toContain("Clases virtuales en vivo");
    expect(source).toContain("¿Listo para unirte a la Academia de IA?");
  });
});
