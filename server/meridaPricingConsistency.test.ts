import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const applySource = readFileSync(resolve(process.cwd(), "client/src/pages/Apply.tsx"), "utf8");
const aboutSource = readFileSync(resolve(process.cwd(), "client/src/pages/About.tsx"), "utf8");

describe("Mérida tuition consistency", () => {
  it("uses the approved monthly day-student and residential pricing across public pages", () => {
    expect(applySource).toContain("MX$25,000");
    expect(applySource).toContain("MX$15,000");
    expect(aboutSource).toContain("MX$25,000 per month");
    expect(aboutSource).toContain("MX$15,000 per month");
    expect(aboutSource).not.toContain("MX$26,000");
    expect(aboutSource).not.toContain("$850 USD");
  });
});
