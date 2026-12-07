import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
import { identityTestDb } from "./identityTestDb";
const mocks = vi.hoisted(() => ({ getDb: vi.fn(), exchange: vi.fn(), generate: vi.fn(), user: vi.fn(), ownerExchange: vi.fn(), ownerUser: vi.fn(), createSession: vi.fn(), upsert: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb, upsertUser: mocks.upsert }));
vi.mock("googleapis", () => ({ google: { auth: { OAuth2: class { generateAuthUrl = mocks.generate; getToken = mocks.exchange; setCredentials = vi.fn(); } }, oauth2: () => ({ userinfo: { get: mocks.user } }) } }));
vi.mock("./_core/sdk", () => ({ sdk: { exchangeCodeForToken: mocks.ownerExchange, getUserInfo: mocks.ownerUser, createSessionToken: mocks.createSession } }));
import { registerAdminGoogleAuth } from "./adminGoogleAuth";
import { registerOAuthRoutes } from "./_core/oauth";
import { identityDigest } from "./identitySecurity";
let store: ReturnType<typeof identityTestDb>;
let googleRoutes: any;
let ownerRoutes: Record<string, any>;
const req = (query: any, cookie = "") => ({ query, headers: { cookie, host: "gateway", "sec-fetch-site": "same-origin" }, protocol: "https" });
function response() { const res: any = { setHeader: vi.fn(), cookie: vi.fn(), clearCookie: vi.fn(), redirect: vi.fn(), status: vi.fn(() => res), json: vi.fn(() => res) }; return res; }
function googleHandler(path: string) { return googleRoutes.stack.find((layer: any) => layer.route?.path === path).route.stack[0].handle; }
async function startGoogle() {
  const res = response(); await googleHandler("/api/admin/auth/google")(req({ origin: "https://universaloneacademy.com" }), res);
  const [cookieName, envelope] = res.cookie.mock.calls[0];
  const state = mocks.generate.mock.calls.at(-1)[0].state;
  return { state, cookieName, envelope, cookie: `${cookieName}=${envelope}` };
}
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T12:00:00Z")); vi.clearAllMocks();
  vi.stubEnv("JWT_SECRET", "synthetic-oauth-state-secret"); vi.stubEnv("GOOGLE_CLIENT_ID", "synthetic-google-client"); vi.stubEnv("GOOGLE_CLIENT_SECRET", "synthetic-google-secret");
  vi.stubEnv("VITE_APP_ID", "synthetic-app"); vi.stubEnv("VITE_OAUTH_PORTAL_URL", "https://oauth.example.test");
  store = identityTestDb(); mocks.getDb.mockResolvedValue(store.db);
  store.data.admin_google_accounts = [{ id: 11, email: "google@example.test", name: "Synthetic", role: "admissions", isActive: true, googleId: "synthetic-google-id", sessionVersion: 0 }];
  mocks.generate.mockReturnValue("https://accounts.example.test/auth"); mocks.exchange.mockResolvedValue({ tokens: { access_token: "synthetic" } });
  mocks.user.mockResolvedValue({ data: { id: "synthetic-google-id", email: "google@example.test", name: "Synthetic", verified_email: true } });
  registerAdminGoogleAuth({ use(router: any) { googleRoutes = router; } } as any);
  ownerRoutes = {}; registerOAuthRoutes({ get(path: string, handler: any) { ownerRoutes[path] = handler; } } as any);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); });

describe("Google handler state binding and PKCE", () => {
  it("creates secure host-only browser cookie, opaque state, S256 challenge and no refresh-token request", async () => {
    const started = await startGoogle();
    expect(started.cookieName).toBe("__Host-uoia_google_state");
    expect(mocks.generate).toHaveBeenCalledWith(expect.objectContaining({ code_challenge_method: "S256", access_type: "online", state: expect.stringMatching(/^[\w-]{43}$/), code_challenge: expect.stringMatching(/^[\w-]{43}$/) }));
    expect(JSON.stringify(store.data.identity_oauth_states)).not.toContain("https://");
  });
  it.each(["absent", "wrong", "malformed", "expired", "wrong-purpose"])("rejects %s state without any provider exchange", async scenario => {
    const start = await startGoogle(); let cookie = start.cookie;
    let state = start.state;
    if (scenario === "absent") cookie = "";
    if (scenario === "wrong") state = "x".repeat(43);
    if (scenario === "malformed") state = [state, state] as any;
    if (scenario === "expired") vi.advanceTimersByTime(10 * 60 * 1000);
    if (scenario === "wrong-purpose") {
      const bad = await new SignJWT({ state, browser: "x".repeat(43), verifier: "x".repeat(43), origin: "https://universaloneacademy.com" }).setProtectedHeader({ alg: "HS256" }).setIssuer("UOIA-google-state").setAudience("owner").setIssuedAt().setExpirationTime("10m").sign(Buffer.from(identityDigest("google-browser-envelope", "signing"), "hex"));
      cookie = `${start.cookieName}=${bad}`;
    }
    const res = response(); await googleHandler("/api/admin/auth/google/callback")(req({ code: "synthetic-code", state }, cookie), res);
    expect(mocks.exchange).not.toHaveBeenCalled(); expect(res.redirect).toHaveBeenCalledWith("/admin/login?error=google_failed");
  });
  it("exchanges with verifier once and denies replay, mismatch identity and unverified email", async () => {
    const start = await startGoogle(); const res = response();
    await googleHandler("/api/admin/auth/google/callback")(req({ code: "synthetic-code", state: start.state }, start.cookie), res);
    expect(mocks.exchange).toHaveBeenCalledWith(expect.objectContaining({ code: "synthetic-code", codeVerifier: expect.stringMatching(/^[\w-]{43}$/), redirect_uri: "https://universaloneacademy.com/api/admin/auth/google/callback" }));
    expect(res.cookie).toHaveBeenCalledWith("staff_token", expect.any(String), expect.objectContaining({ httpOnly: true, secure: true }));
    await googleHandler("/api/admin/auth/google/callback")(req({ code: "synthetic-code", state: start.state }, start.cookie), response());
    expect(mocks.exchange).toHaveBeenCalledTimes(1);
    for (const bad of [{ id: "another-google-id", verified_email: true }, { id: "synthetic-google-id", verified_email: false }]) {
      const fresh = await startGoogle(); mocks.user.mockResolvedValueOnce({ data: { email: "google@example.test", ...bad } }); const denied = response();
      await googleHandler("/api/admin/auth/google/callback")(req({ code: "code", state: fresh.state }, fresh.cookie), denied);
      expect(denied.cookie).not.toHaveBeenCalledWith("staff_token", expect.anything(), expect.anything());
    }
  });
});

describe("owner OAuth start/callback", () => {
  it("rejects old static, cross-browser and duplicate state before token exchange", async () => {
    const res = response(); await ownerRoutes["/api/oauth/start"](req({ origin: "https://universaloneacademy.com" }), res);
    const destination = new URL(res.redirect.mock.calls[0][0]); const state = destination.searchParams.get("state");
    const [name, token] = res.cookie.mock.calls[0];
    await ownerRoutes["/api/oauth/callback"](req({ code: "synthetic-code", state }, ""), response());
    await ownerRoutes["/api/oauth/callback"](req({ code: "synthetic-code", state: Buffer.from("https://universaloneacademy.com/api/oauth/callback").toString("base64") }, `${name}=${token}`), response());
    expect(mocks.ownerExchange).not.toHaveBeenCalled();
    mocks.ownerExchange.mockResolvedValue({ accessToken: "synthetic-access" }); mocks.ownerUser.mockResolvedValue({ openId: "synthetic-owner", name: "" }); mocks.createSession.mockResolvedValue("synthetic-session");
    const accepted = response(); await ownerRoutes["/api/oauth/callback"](req({ code: "synthetic-code", state }, `${name}=${token}`), accepted);
    expect(accepted.cookie).toHaveBeenCalledWith("app_session_id", "synthetic-session", expect.objectContaining({ maxAge: 12 * 60 * 60 * 1000 }));
    await ownerRoutes["/api/oauth/callback"](req({ code: "synthetic-code", state }, `${name}=${token}`), response());
    expect(mocks.ownerExchange).toHaveBeenCalledTimes(1);
  });
});
