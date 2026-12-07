import { beforeEach, describe, expect, it, vi } from "vitest";
import { enrollmentTestDb } from "./enrollmentTestDb";
const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./_core/env", () => ({ ENV: {
  appId: "synthetic-logout-app", cookieSecret: "synthetic-logout-signing-secret",
  ownerOpenId: "synthetic-logout-owner", oAuthServerUrl: "https://oauth.example.test",
} }));
import { appRouter } from "./routers";
import { sdk } from "./_core/sdk";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;
let store: ReturnType<typeof enrollmentTestDb>;
beforeEach(() => {
  vi.clearAllMocks();
  process.env.JWT_SECRET = "synthetic-logout-ledger-secret";
  store = enrollmentTestDb();
  mocks.getDb.mockResolvedValue(store.db);
});

function createAuthContext(cookie = ""): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.test",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: { origin: "https://school.test", host: "school.test", cookie },
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({
      maxAge: -1,
      secure: true,
      sameSite: "none",
      httpOnly: true,
      path: "/",
    });
    expect(mocks.getDb).not.toHaveBeenCalled();
  });

  it.each([undefined, "null", "https://attacker.test"])("rejects missing or cross-origin logout before ledger or cookie mutation: %s", async origin => {
    const { ctx, clearedCookies } = createAuthContext();
    ctx.req.headers.origin = origin;
    await expect(appRouter.createCaller(ctx).auth.logout()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(mocks.getDb).not.toHaveBeenCalled();
    expect(clearedCookies).toHaveLength(0);
  });

  it.each(["synthetic-logout-owner", "synthetic-ordinary-user"])("revokes the actual ledger before clearing cookies and denies copied-token replay: %s", async openId => {
    const token = await sdk.createSessionToken(openId);
    expect(await sdk.verifySession(token)).toMatchObject({ openId });
    const { ctx, clearedCookies } = createAuthContext(`${COOKIE_NAME}=${token}`);
    const clearCookie = ctx.res.clearCookie;
    ctx.res.clearCookie = ((...args: Parameters<typeof clearCookie>) => {
      expect(store.data.identity_sessions[0].revokedAtMs).toEqual(expect.any(Number));
      return clearCookie(...args);
    }) as typeof clearCookie;
    const caller = appRouter.createCaller(ctx);
    expect(await caller.auth.logout()).toEqual({ success: true });
    expect(await sdk.verifySession(token)).toBeNull();
    expect(await caller.auth.logout()).toEqual({ success: true });
    expect(store.data.identity_sessions).toHaveLength(1);
    expect(clearedCookies).toHaveLength(2);
  });

  it.each(["connection", "upsert"])("returns a generic failure and does not claim logout when durable revocation fails: %s", async failure => {
    const token = await sdk.createSessionToken("synthetic-logout-owner");
    const { ctx, clearedCookies } = createAuthContext(`${COOKIE_NAME}=${token}`);
    const error = new Error("SQL identity token contains private@example.test");
    if (failure === "connection") mocks.getDb.mockRejectedValue(error);
    else mocks.getDb.mockResolvedValue({
      insert: () => ({ values: () => ({ onDuplicateKeyUpdate: () => Promise.reject(error) }) }),
    });
    await expect(appRouter.createCaller(ctx).auth.logout()).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR", message: "Authentication is temporarily unavailable. Please try again.",
    });
    expect(clearedCookies).toHaveLength(0);
    mocks.getDb.mockResolvedValue(store.db);
    expect(await sdk.verifySession(token)).not.toBeNull();
  });
});
