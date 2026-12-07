import { expectCentralOverlayWiring, expectSensitiveRoute, expectNoOverlays } from "./frontendContractTestUtils";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const appSource = readFileSync(resolve(import.meta.dirname, "../client/src/App.tsx"), "utf8");

describe("Beca Pioneros campaign routes", () => {
  it("makes the clean 2026 campaign URL render the lead magnet", () => {
    expect(appSource).toContain('<Route path={"/beca2026"} component={BecaPionerosIA} />');
  });

  it("keeps both campaign addresses free of the standard site overlays", () => {
    expectCentralOverlayWiring();
    for (const path of ["/beca2026", "/beca-pioneros-ia"]) expectSensitiveRoute(path);
  });
});
