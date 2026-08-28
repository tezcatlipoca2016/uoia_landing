import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("future-ready homepage Spanish localization", () => {
  it("provides Spanish variants for the schedule, program cards, and calls to action", () => {
    expect(homeSource).toContain('label: "Un día en la vida en UOIA"');
    expect(homeSource).toContain('subject: "Matemáticas"');
    expect(homeSource).toContain('title: "Academia de IA"');
    expect(homeSource).toContain('programsLabel: "Nuestros programas"');
    expect(homeSource).toContain('fullSchedule: "Ver el horario completo"');
    expect(homeSource).toContain('apply: "Solicita admisión a cualquier programa"');
    expect(homeSource).toContain('aiLabel: "Academia de IA"');
    expect(homeSource).toContain('aiCore: "Núcleo académico de tecnología educativa de 2 horas"');
    expect(homeSource).toContain('pathwayLabel: "Tu familia. Tu ruta."');
    expect(homeSource).toContain('meridaTitle: "Únete a nosotros en Mérida"');
    expect(homeSource).toContain('onlineTitle: "Conecta mediante aprendizaje flexible"');
  });
});
