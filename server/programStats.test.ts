import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const statsSource = readFileSync(resolve(process.cwd(), "client/src/components/ProgramStats.tsx"), "utf8");
const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const academySource = readFileSync(resolve(process.cwd(), "client/src/pages/AIAcademy.tsx"), "utf8");

describe("Program Stats credibility section", () => {
  it("uses the verified UOIA learning metrics and outcome context", () => {
    expect(statsSource).toContain('value: "40"');
    expect(statsSource).toContain('value: "73,496"');
    expect(statsSource).toContain('value: "75.54%"');
    expect(statsSource).toContain('value: "40,538"');
    expect(statsSource).toContain('value: "3,843"');
    expect(statsSource).toContain('upTo: "Up to"');
    expect(statsSource).toContain("{copy.upTo} 110");
    expect(statsSource).toContain("individual outcomes vary");
  });

  it("places the full section on Home and a concise section on AI Academy", () => {
    expect(homeSource).toContain("<ProgramStats />");
    expect(academySource).toContain("<ProgramStats compact />");
  });
});
