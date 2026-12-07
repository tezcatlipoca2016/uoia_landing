import { afterEach, describe, expect, it, vi } from "vitest";
import { allowedAuthOrigin } from "./identitySecurity";
import { getLoginUrl } from "../client/src/const";
import { isMarketingTelemetryAllowed, resolveRoute } from "../shared/routePolicy";

afterEach(() => vi.unstubAllGlobals());

describe("integrated OAuth redirect boundaries", () => {
  it.each([
    "https://universaloneacademy.com",
    "https://www.universaloneacademy.com",
    "https://uoia-academy-kyh38nq6.manus.space",
  ])("preserves an exact approved published origin: %s", origin => {
    expect(allowedAuthOrigin(origin, "internal-gateway")).toBe(origin);
  });
  it("accepts only this request's exact HTTPS preview host", () => {
    const origin = "https://3000-synthetic-preview.manus.computer";
    expect(allowedAuthOrigin(origin, "3000-synthetic-preview.manus.computer")).toBe(origin);
    expect(() => allowedAuthOrigin(origin, "3000-other-tenant.manus.computer")).toThrow();
    expect(() => allowedAuthOrigin(origin)).toThrow();
    expect(() => allowedAuthOrigin("http://3000-synthetic-preview.manus.computer", "3000-synthetic-preview.manus.computer")).toThrow();
  });
  it("permits exact loopback development hosts, including the port", () => {
    expect(allowedAuthOrigin("http://localhost:3000", "localhost:3000")).toBe("http://localhost:3000");
    expect(() => allowedAuthOrigin("http://localhost:4000", "localhost:3000")).toThrow();
    expect(() => allowedAuthOrigin("http://localhost:3000", "universaloneacademy.com")).toThrow();
  });
  it.each([
    "https://universaloneacademy.com.evil.test",
    "https://universaloneacademy.com/",
    "https://universaloneacademy.com?redirect=other",
    "https://other.manus.space",
    "javascript:alert(1)",
  ])("denies unapproved or ambiguous origin: %s", origin => {
    expect(() => allowedAuthOrigin(origin, "universaloneacademy.com")).toThrow();
  });
  it("initiates owner OAuth at the nonce-minting server endpoint without constructing provider state", () => {
    vi.stubGlobal("window", { location: { origin: "https://universaloneacademy.com" } });
    const url = new URL(getLoginUrl(), "https://universaloneacademy.com");
    expect(url.pathname).toBe("/api/oauth/start");
    expect(url.searchParams.get("origin")).toBe("https://universaloneacademy.com");
    expect([...url.searchParams.keys()]).toEqual(["origin"]);
  });
});

describe("staff-security discovery remains private", () => {
  it("requires the staff guard and never appears in marketing eligibility", () => {
    const route = resolveRoute("/admin/security");
    expect(route?.route.page).toBe("AdminSecurity");
    expect(route?.route.staffGuard).toBe(true);
    expect(route?.route.privacy).toBe("sensitive");
    expect(route?.route.indexable).toBe(false);
    expect(route?.route.overlays).toBe(false);
    expect(isMarketingTelemetryAllowed("/admin/security")).toBe(false);
  });
});
