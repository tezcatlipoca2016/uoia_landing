import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const navSource = readFileSync(resolve(process.cwd(), "client/src/components/NavBar.tsx"), "utf8");
const applySource = readFileSync(resolve(process.cwd(), "client/src/pages/Apply.tsx"), "utf8");

describe("Track Selection Form entry points", () => {
  it("links families to the form from the Apply navigation dropdown", () => {
    expect(navSource).toContain('label: "Choose STEAM Tracks"');
    expect(navSource).toContain('href: "/track-selection"');
  });

  it("offers track selection after an application is submitted", () => {
    const successStart = applySource.indexOf("if (submitted)");
    const success = applySource.slice(successStart, applySource.indexOf('data-translation-safe-form="admissions"'));
    expect(successStart).toBeGreaterThan(-1);
    expect(success).toContain("Share STEAM track preferences (optional)");
    expect(success).toContain("Compartir preferencias de talleres STEAM (opcional)");
    expect(success).toContain('href="/track-selection"');
    expect(applySource).toContain('href="/track-selection"');
  });
});
