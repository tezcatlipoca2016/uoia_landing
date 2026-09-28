import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const pixelSource = readFileSync(resolve(root, "client/src/components/MetaPixel.tsx"), "utf8");
const appSource = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");
const becaSource = readFileSync(resolve(root, "client/src/pages/BecaPionerosIA.tsx"), "utf8");

describe("Beca 2026 Meta Pixel", () => {
  it("initializes the provided campaign pixel through the standard Meta library", () => {
    expect(pixelSource).toContain('BECA_2026_META_PIXEL_ID = "1717948249906917"');
    expect(pixelSource).toContain('https://connect.facebook.net/en_US/fbevents.js');
    expect(pixelSource).toContain('window.fbq?.("init", pixelId)');
  });

  it("records PageView and Lead only for the campaign pixel without broad duplicate tracking", () => {
    expect(pixelSource).toContain('window.fbq?.("trackSingle", pixelId, "PageView")');
    expect(appSource).toContain('<MetaPixel pixelId={BECA_2026_META_PIXEL_ID} />');
    expect(appSource).toContain('isCampaignRoute');
    expect(becaSource).toContain('window.fbq?.("trackSingle", BECA_2026_META_PIXEL_ID, "Lead"');
  });
});
