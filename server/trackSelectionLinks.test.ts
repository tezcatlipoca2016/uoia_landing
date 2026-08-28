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
    expect(applySource).toContain("Choose Your STEAM Learning Tracks");
    expect(applySource).toContain("Select Your Tracks");
    expect(applySource).toContain('href="/track-selection"');
  });
});
