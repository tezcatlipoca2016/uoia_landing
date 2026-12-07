import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";
import MetaPixel, { BECA_2026_META_PIXEL_ID, canLoadMarketingPixel } from "../client/src/components/MetaPixel";
import { MARKETING_TELEMETRY_ENABLED } from "../shared/routePolicy";
import { expectCentralOverlayWiring, expectSensitiveRoute } from "./frontendContractTestUtils";

const hooks = vi.hoisted(() => ({ path: "/beca2026", effects: [] as Array<() => void> }));
vi.mock("react", async original => ({ ...await original<typeof import("react")>(), useEffect: (effect: () => void) => hooks.effects.push(effect) }));
vi.mock("wouter", () => ({ useLocation: () => [hooks.path, vi.fn()] }));
afterEach(() => { hooks.effects = []; vi.unstubAllGlobals(); });

describe("Beca campaign telemetry privacy", () => {
  it("retains campaign identity without activating a pixel on either sensitive campaign route", () => {
    expect(BECA_2026_META_PIXEL_ID).toBe("1717948249906917");
    expect(MARKETING_TELEMETRY_ENABLED).toBe(false);
    expectCentralOverlayWiring();
    const fbq = vi.fn(); const createElement = vi.fn(); const appendChild = vi.fn();
    vi.stubGlobal("document", { createElement, head: { appendChild } });
    for (const path of ["/beca2026", "/beca-pioneros-ia", "/admin/security"]) {
      hooks.path = path;
      expectSensitiveRoute(path);
      expect(canLoadMarketingPixel(path, true, true)).toBe(false);
      vi.stubGlobal("window", { location: { pathname: path, search: "", hash: "" }, fbq });
      MetaPixel({ pixelId: BECA_2026_META_PIXEL_ID });
      hooks.effects.splice(0).forEach(effect => effect());
    }
    expect(createElement).not.toHaveBeenCalled(); expect(appendChild).not.toHaveBeenCalled(); expect(fbq).not.toHaveBeenCalled();
  });
  it("does not bypass disabled sensitive-route policy from campaign success or inquiry callbacks", () => {
    const path = "client/src/pages/BecaPionerosIA.tsx";
    const ast = ts.createSourceFile(path, readFileSync(resolve(process.cwd(), path), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const directTelemetryCalls: string[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && /(?:^|\.)fbq$/.test(node.expression.getText(ast))) directTelemetryCalls.push(node.getText(ast));
      ts.forEachChild(node, visit);
    };
    visit(ast);
    expect(directTelemetryCalls, "Sensitive campaign callbacks must not call an injected/existing pixel directly").toEqual([]);
  });
});
