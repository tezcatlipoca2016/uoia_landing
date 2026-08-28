import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Spanish S.T.E.A.M. terminology", () => {
  it("uses the requested S.T.E.A.M. label and does not reintroduce VAPOR", () => {
    const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
    expect(homeSource).toContain('number: "S.T.E.A.M."');
    expect(homeSource).not.toMatch(/vapor|v\.a\.p\.o\.r/iu);
  });
});
