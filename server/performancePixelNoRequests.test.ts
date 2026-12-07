import { afterEach, describe, expect, it, vi } from "vitest";
const hooks = vi.hoisted(() => ({ path: "/", effects: [] as (() => void)[] }));
vi.mock("react", async () => ({ ...(await vi.importActual("react")), useEffect: (effect: () => void) => hooks.effects.push(effect) }));
vi.mock("wouter", () => ({ useLocation: () => [hooks.path, vi.fn()] }));
import MetaPixel from "../client/src/components/MetaPixel";

afterEach(() => { hooks.effects.length = 0; vi.unstubAllGlobals(); });
describe("pixel effects never activate this release", () => {
  it("makes no script or pixel requests on public, sensitive direct-entry and SPA transitions", () => {
    const createElement = vi.fn();
    const appendChild = vi.fn();
    const fbq = vi.fn();
    vi.stubGlobal("document", { createElement, head: { appendChild } });
    const location = { pathname: "/", search: "", hash: "" };
    vi.stubGlobal("window", { location, fbq });
    const paths = ["/", "/about", "/portal", "/track", "/student-dashboard", "/student/dashboard", "/journal/synthetic", "/student/journal/new", "/admin/login", "/cms", "/enrollment", "/apply", "/admissions", "/schedule-visit", "/beca2026", "/about"];
    for (const path of paths) {
      hooks.path = path;
      location.pathname = path;
      MetaPixel({});
      hooks.effects.splice(0).forEach(effect => effect());
    }
    expect(createElement).not.toHaveBeenCalled();
    expect(appendChild).not.toHaveBeenCalled();
    expect(fbq).not.toHaveBeenCalled();
    location.search = "?email=synthetic@example.test";
    MetaPixel({});
    hooks.effects.splice(0).forEach(effect => effect());
    expect(createElement).not.toHaveBeenCalled();
    expect(fbq).not.toHaveBeenCalled();
  });
});
