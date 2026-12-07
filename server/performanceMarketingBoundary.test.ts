import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
describe("marketing document isolation", () => {
  it("cleans legacy entry before initialization and intercepts private pushState before exposing its URL", async () => {
    const listeners = new Map<string, (event: unknown) => void>();
    const originalPush = vi.fn();
    const originalReplace = vi.fn();
    const replaceDocument = vi.fn();
    const assignDocument = vi.fn();
    const reload = vi.fn();
    vi.stubGlobal("window", {
      history: { pushState: originalPush, replaceState: originalReplace },
      location: { pathname: "/schedule-visit", search: "?email=synthetic@example.test&date=2027-01-11&time=10:00", hash: "", href: "https://universaloneacademy.com/schedule-visit", origin: "https://universaloneacademy.com", replace: replaceDocument, assign: assignDocument, reload },
      addEventListener: vi.fn((type: string, listener: (event: unknown) => void) => listeners.set(type, listener)),
    });
    const boundary = await import("../client/src/lib/marketingPrivacy");
    boundary.installMarketingPrivacyBoundary();
    expect(originalReplace).toHaveBeenCalledWith(null, "", "/schedule-visit");
    // Public->private transition without telemetry can preserve in-memory form handoff.
    window.history.pushState(null, "", "/schedule-visit");
    expect(originalPush).toHaveBeenLastCalledWith(null, "", "/schedule-visit");
    originalPush.mockClear();
    boundary.markMarketingDocument();
    window.history.pushState(null, "", "/portal");
    expect(originalPush).not.toHaveBeenCalled();
    expect(replaceDocument).toHaveBeenCalledWith("https://universaloneacademy.com/portal");
    window.history.replaceState(null, "", "/journal/synthetic");
    expect(originalReplace).toHaveBeenCalledTimes(1); // startup cleanup only
    expect(replaceDocument).toHaveBeenCalledWith("https://universaloneacademy.com/journal/synthetic");
    window.history.pushState(null, "", "/about");
    expect(originalPush).toHaveBeenCalledWith(null, "", "/about");
    expect(listeners.has("popstate")).toBe(true);
  });
  it("intercepts sensitive same-origin links before client routers see the click", async () => {
    const listeners = new Map<string, (event: unknown) => void>();
    const assignDocument = vi.fn();
    vi.stubGlobal("window", {
      history: { pushState: vi.fn(), replaceState: vi.fn() },
      location: { pathname: "/", search: "", hash: "", href: "https://universaloneacademy.com/", origin: "https://universaloneacademy.com", replace: vi.fn(), assign: assignDocument, reload: vi.fn() },
      addEventListener: vi.fn((type: string, listener: (event: unknown) => void) => listeners.set(type, listener)),
    });
    const anchor = { href: "https://universaloneacademy.com/enrollment", target: "", hasAttribute: () => false };
    class FakeElement { closest() { return anchor; } }
    vi.stubGlobal("Element", FakeElement);
    const boundary = await import("../client/src/lib/marketingPrivacy");
    boundary.installMarketingPrivacyBoundary();
    boundary.markMarketingDocument();
    const event = { target: new FakeElement(), preventDefault: vi.fn(), stopImmediatePropagation: vi.fn() };
    listeners.get("click")!(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(event.stopImmediatePropagation).toHaveBeenCalledOnce();
    expect(assignDocument).toHaveBeenCalledWith("https://universaloneacademy.com/enrollment");
  });
});
