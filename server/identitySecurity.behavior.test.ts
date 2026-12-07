import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { Request } from "express";
import { SignJWT } from "jose";
import { identityTestDb } from "./identityTestDb";
const mock = vi.hoisted(() => ({ getDb: vi.fn(), compare: vi.fn(), hash: vi.fn() }));
vi.mock("./db", () => ({ getDb: mock.getDb, updateStaffAccountSecurity: vi.fn(), updateGoogleStaffSecurity: vi.fn() }));
vi.mock("bcryptjs", () => ({ default: { compare: mock.compare, hash: mock.hash } }));
vi.mock("./emailService", () => ({ sendEmail: vi.fn(), buildHtmlEmail: vi.fn() }));
vi.mock("./_core/env", () => ({ ENV: { appId: "synthetic-app", cookieSecret: "synthetic-owner-signing-secret", ownerOpenId: "synthetic-owner", oAuthServerUrl: "https://oauth.example.test" } }));
import { reservePasswordAttempt, clearPasswordAccountThrottle, consumeOAuthAttempt, createOAuthAttempt, identityEvent, identityDigest, loginNetwork, OWNER_SESSION_MS, useIdentitySession, revokeIdentitySession, DUMMY_PASSWORD_HASH } from "./identitySecurity";
import { beginMfaEnrollment, confirmMfaEnrollment, enforceMfa, mfaEnabled, resetMfaEnrollment, totpForStep } from "./identityMfa";
import { requireActiveStaff, issueStaffSession } from "./staffSessionSecurity";
import { signEnrollmentSession, readEnrollmentSession, revokeEnrollmentSession } from "./enrollmentSecurity";
import { sdk } from "./_core/sdk";
import { appRouter } from "./routers";
import { beginGoogleMfa, finishGoogleMfa } from "./identityGoogleMfa";
let store: ReturnType<typeof identityTestDb>;
const request = (cookie = "", ip = "192.0.2.1") => ({ headers: { cookie, origin: "https://universaloneacademy.com", host: "gateway" }, protocol: "https", ip, socket: { remoteAddress: ip } }) as unknown as Request;
const local = (role = "admin") => ({ id: 11, name: "Synthetic Staff", email: "staff@example.test", passwordHash: "synthetic-hash", role, isActive: true, sessionVersion: 0 });
const context = (req = request()) => ({ req, res: { setHeader: vi.fn(), cookie: vi.fn(), clearCookie: vi.fn() }, user: null }) as any;
function decodeBase32(value: string) {
  let bits = 0, acc = 0; const bytes = [];
  for (const char of value) { acc = (acc << 5) | "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(char); bits += 5; if (bits >= 8) { bytes.push((acc >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(bytes);
}
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
  vi.stubEnv("JWT_SECRET", "isolated-identity-test-secret");
  vi.stubEnv("OWNER_OPEN_ID", "synthetic-owner");
  store = identityTestDb(); mock.getDb.mockResolvedValue(store.db); mock.compare.mockReset().mockResolvedValue(false);
  store.data.staff_accounts = [local()]; store.data.admin_google_accounts = [];
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe("durable identity abuse controls", () => {
  it("serializes independent workers sharing a durable account bucket and never stores raw email/IP", async () => {
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) => reservePasswordAttempt("STAFF@example.test", request("", `192.0.2.${i}`))));
    expect(results.filter(x => x.allowed)).toHaveLength(5);
    expect(store.locks).toContain("identity_throttles");
    expect(JSON.stringify(store.data.identity_throttles)).not.toMatch(/example|192\.0\.2/);
    expect(await reservePasswordAttempt("staff@example.test", request("", "192.0.2.88"))).toMatchObject({ allowed: false });
    vi.advanceTimersByTime(15 * 60 * 1000);
    expect(await reservePasswordAttempt("staff@example.test", request())).toMatchObject({ allowed: true });
  });
  it("limits distributed accounts on the same network and success does not clear that bucket", async () => {
    for (let i = 0; i < 30; i++) {
      const attempt = await reservePasswordAttempt(`person${i}@example.test`, request());
      expect(attempt.allowed).toBe(true); await clearPasswordAccountThrottle(attempt.accountKey);
    }
    expect((await reservePasswordAttempt("another@example.test", request())).allowed).toBe(false);
    expect(loginNetwork(request("", "2001:db8::1"))).toBe(loginNetwork(request("", "2001:0db8:0:0::99")));
  });
  it("performs dummy bcrypt with identical generic failures for unknown/inactive/wrong password", async () => {
    const messages: string[] = [];
    for (const state of ["unknown", "inactive", "wrong"]) {
      store.data.staff_accounts = state === "unknown" ? [] : [{ ...local(), isActive: state !== "inactive" }];
      const promise = appRouter.createCaller(context(request("", `192.0.2.${messages.length + 2}`))).staffAuth.login({ email: "staff@example.test", password: "wrong" }).catch((e: any) => e);
      await vi.runAllTimersAsync();
      messages.push((await promise).message);
      expect(mock.compare).toHaveBeenLastCalledWith("wrong", state === "wrong" ? "synthetic-hash" : DUMMY_PASSWORD_HASH);
    }
    expect(new Set(messages).size).toBe(1);
  });
  it("fails closed on unavailable durable storage without leaking provider error details", async () => {
    mock.getDb.mockResolvedValue(null);
    const promise = appRouter.createCaller(context()).staffAuth.login({ email: "unknown@example.test", password: "wrong" }).catch((e: any) => e);
    await vi.runAllTimersAsync(); expect((await promise).message).toMatch(/temporarily unavailable/);
  });
  it("logs only allowlisted event fields", () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    identityEvent("password_login", "success", 11);
    const value = JSON.parse(log.mock.calls[0][0]);
    expect(Object.keys(value).sort()).toEqual(["actorId", "category", "correlationId", "event", "outcome"]);
  });
});

describe("single-use browser-bound OAuth state", () => {
  it("denies wrong browser, purpose, malformed and expired state before consume", async () => {
    const attempt = await createOAuthAttempt("google-staff");
    expect(await consumeOAuthAttempt(attempt.state, "x".repeat(43), "google-staff")).toBe(false);
    expect(await consumeOAuthAttempt(attempt.state, attempt.browser, "owner")).toBe(false);
    expect(await consumeOAuthAttempt("malformed", attempt.browser, "google-staff")).toBe(false);
    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(await consumeOAuthAttempt(attempt.state, attempt.browser, "google-staff")).toBe(false);
  });
  it("permits exactly one worker and rejects replay even with a copied cookie", async () => {
    const attempt = await createOAuthAttempt("google-staff");
    const results = await Promise.all(Array.from({ length: 4 }, () => consumeOAuthAttempt(attempt.state, attempt.browser, "google-staff")));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(JSON.stringify(store.data.identity_oauth_states)).not.toContain(attempt.browser);
  });
});

describe("owner and family lifecycle parity", () => {
  it("rejects anonymous, cross-app, wrong-purpose and copied owner token after logout", async () => {
    expect(await sdk.verifySession(null)).toBeNull();
    const token = await sdk.createSessionToken("synthetic-owner", { name: "", expiresInMs: OWNER_SESSION_MS * 10 });
    expect(await sdk.verifySession(token)).toMatchObject({ openId: "synthetic-owner", appId: "synthetic-app" });
    const secret = new TextEncoder().encode("synthetic-owner-signing-secret");
    const foreign = await new SignJWT({ openId: "synthetic-owner", appId: "foreign-app", name: "" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1h").sign(secret);
    expect(await sdk.verifySession(foreign)).toBeNull();
    const wrong = await new SignJWT({ openId: "synthetic-owner", appId: "synthetic-app", name: "", purpose: "family" }).setProtectedHeader({ alg: "HS256" }).setIssuer("UOIA-manus-session-v2").setAudience("synthetic-app").setSubject("synthetic-owner").setIssuedAt().setJti("test").setExpirationTime("1h").sign(secret);
    expect(await sdk.verifySession(wrong)).toBeNull();
    await sdk.revokeRequestSession(request(`app_session_id=${token}`));
    expect(await sdk.verifySession(token)).toBeNull();
  });
  it("adopts only pre-existing designated owner legacy token without immediate lockout or expiry extension", async () => {
    const secret = new TextEncoder().encode("synthetic-owner-signing-secret");
    const token = await new SignJWT({ openId: "synthetic-owner", appId: "synthetic-app", name: "" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1y").sign(secret);
    expect(await sdk.verifySession(token)).not.toBeNull();
    vi.advanceTimersByTime(31 * 60 * 1000);
    expect(await sdk.verifySession(token)).toBeNull();
  });
  it("invalidates a copied family token after logout, then permits fresh verification", async () => {
    const token = await signEnrollmentSession(17, "family@example.test");
    const req = request(`enrollment_session=${token}`);
    expect(await readEnrollmentSession(req)).toMatchObject({ applicationId: 17 });
    await revokeEnrollmentSession(req);
    expect(await readEnrollmentSession(req)).toBeNull();
    const fresh = await signEnrollmentSession(17, "family@example.test");
    expect(await readEnrollmentSession(request(`enrollment_session=${fresh}`))).not.toBeNull();
    vi.advanceTimersByTime(31 * 60 * 1000);
    expect(await readEnrollmentSession(request(`enrollment_session=${fresh}`))).toBeNull();
  });
  it("never resurrects session tombstones through adoption", async () => {
    const input = { token: "synthetic", purpose: "family" as const, principal: "17", binding: "mail", expiresAtMs: Date.now() + 3600000, idleMs: 1800000, allowAdoption: true };
    await revokeIdentitySession(input);
    expect(await useIdentitySession(input)).toBe(false);
  });
  it("enforces current family isolation and invalidates copied tokens through the real logout route", async () => {
    store.data.applications = [
      { id: 17, leadId: "SYNTHETIC-17", parentEmail: "family@example.test", isDeleted: false, isArchived: false, status: "accepted" },
      { id: 18, leadId: "SYNTHETIC-18", parentEmail: "other@example.test", isDeleted: false, isArchived: false, status: "accepted" },
    ];
    const token = await signEnrollmentSession(17, "family@example.test");
    const ctx = context(request(`enrollment_session=${token}`));
    const caller = appRouter.createCaller(ctx);
    await expect(caller.portal.lookup({ leadId: "SYNTHETIC-18" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(await caller.portal.lookup({ leadId: "SYNTHETIC-17" })).toMatchObject({ leadId: "SYNTHETIC-17" });
    await caller.enrollment.logout();
    await expect(caller.portal.lookup({})).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const owner = await sdk.createSessionToken("synthetic-owner");
    await appRouter.createCaller(context(request(`app_session_id=${owner}`))).auth.logout();
    expect(await sdk.verifySession(owner)).toBeNull();
  });
});

describe("opt-in MFA with real enrollment and recovery", () => {
  it("matches RFC 6238 six-digit SHA1 vector", () => {
    expect(totpForStep(Buffer.from("12345678901234567890"), 1)).toBe("287082");
  });
  it("does not enable until confirmed, encrypts secrets, revokes existing sessions and blocks proof replay", async () => {
    const account = store.data.staff_accounts[0];
    const oldCookie = `staff_session=${await issueStaffSession(account as any, "staff")}`;
    const setup = await beginMfaEnrollment(account.email);
    expect(await mfaEnabled(account.email)).toBe(false);
    await expect(confirmMfaEnrollment(account.email, "invalid")).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const proof = totpForStep(decodeBase32(setup.secret), Math.floor(Date.now() / 30000));
    const { recoveryCodes } = await confirmMfaEnrollment(account.email, proof);
    expect(recoveryCodes).toHaveLength(10);
    expect(await mfaEnabled(account.email)).toBe(true);
    await expect(requireActiveStaff(request(oldCookie))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(JSON.stringify(store.data.identity_mfa_credentials)).not.toContain(setup.secret);
    expect(JSON.stringify(store.data.identity_mfa_credentials)).not.toContain(recoveryCodes[0]);
    await expect(enforceMfa(account.email)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(enforceMfa(account.email, proof)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await enforceMfa(account.email, recoveryCodes[0]);
    await expect(enforceMfa(account.email, recoveryCodes[0])).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await resetMfaEnrollment(account.email, recoveryCodes[1]);
    expect(await mfaEnabled(account.email)).toBe(false);
  });
  it("rejects concurrent reuse of TOTP and enforces canonical-email fallback parity", async () => {
    const setup = await beginMfaEnrollment(" Staff@Example.test ");
    const secret = decodeBase32(setup.secret);
    await confirmMfaEnrollment("staff@example.test", totpForStep(secret, Math.floor(Date.now() / 30000)));
    vi.advanceTimersByTime(30000);
    const code = totpForStep(secret, Math.floor(Date.now() / 30000));
    const results = await Promise.allSettled([enforceMfa("STAFF@example.test", code), enforceMfa("staff@example.test", code)]);
    expect(results.filter(x => x.status === "fulfilled")).toHaveLength(1);
  });
  it("denies anonymous setup and teacher admission access while preserving broad active admissions access", async () => {
    await expect(appRouter.createCaller(context()).staffAuth.security.begin()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const teacher = { ...local("teacher"), id: 22 };
    store.data.staff_accounts = [teacher];
    const cookie = `staff_session=${await issueStaffSession(teacher as any, "staff")}`;
    await expect(requireActiveStaff(request(cookie), ["admin", "admissions"])).rejects.toMatchObject({ code: "FORBIDDEN" });
    teacher.role = "admissions";
    const admissions = `staff_session=${await issueStaffSession(teacher as any, "staff")}`;
    expect(await requireActiveStaff(request(admissions), ["admin", "admissions"])).toMatchObject({ role: "admissions" });
    teacher.role = "teacher";
    await expect(requireActiveStaff(request(admissions))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("never issues a password session for an enrolled account without a second factor", async () => {
    const setup = await beginMfaEnrollment("staff@example.test");
    await confirmMfaEnrollment("staff@example.test", totpForStep(decodeBase32(setup.secret), Math.floor(Date.now() / 30000)));
    mock.compare.mockResolvedValue(true);
    const ctx = context();
    const result = appRouter.createCaller(ctx).staffAuth.login({ email: "staff@example.test", password: "synthetic-primary" }).catch((error: any) => error);
    await vi.runAllTimersAsync();
    expect(await result).toMatchObject({ code: "UNAUTHORIZED" });
    expect(ctx.res.setHeader.mock.calls.some(([name]: any) => name === "Set-Cookie")).toBe(false);
  });
  it("binds Google MFA to current account version and consumes browser challenge only once", async () => {
    const setup = await beginMfaEnrollment("staff@example.test");
    const { recoveryCodes } = await confirmMfaEnrollment("staff@example.test", totpForStep(decodeBase32(setup.secret), Math.floor(Date.now() / 30000)));
    const account = { id: 11, name: "Google", email: "staff@example.test", role: "admissions", isActive: true, googleId: "synthetic-google", sessionVersion: 0 };
    store.data.admin_google_accounts = [account];
    const res = { cookie: vi.fn(), clearCookie: vi.fn() } as any;
    await beginGoogleMfa(account as any, request(), res);
    const cookie = `${res.cookie.mock.calls[0][0]}=${res.cookie.mock.calls[0][1]}`;
    await expect(finishGoogleMfa(request(cookie), res, "invalid")).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(await finishGoogleMfa(request(cookie), res, recoveryCodes[0])).toMatchObject({ role: "admissions" });
    await expect(finishGoogleMfa(request(cookie), res, recoveryCodes[1])).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await beginGoogleMfa(account as any, request(), res);
    const latest = res.cookie.mock.calls.at(-1);
    account.sessionVersion++;
    await expect(finishGoogleMfa(request(`${latest[0]}=${latest[1]}`), res, recoveryCodes[2])).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
