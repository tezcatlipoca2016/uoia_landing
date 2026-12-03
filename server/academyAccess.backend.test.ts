import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import { createHmac, hkdfSync, randomUUID } from "node:crypto";
import {
  decodeJwt,
  decodeProtectedHeader,
  importJWK,
  jwtVerify,
  SignJWT,
} from "jose";
import type { TrpcContext } from "./_core/context";
import { academyAccessRouter } from "./academyAccessRouter";
import { academyAccessCodesVersion } from "./academyAccessConfig";
import {
  ACADEMY_ACCESS_COOKIE,
  ACADEMY_SESSION_SECONDS,
  ACADEMY_TICKET_ISSUER,
  ACADEMY_TOOL_IDS,
  academyAccessCookie,
  academyAccessKey,
  academyAccessPublicJwk,
  clearAcademyAccessCookie,
  createAcademyAccessFailureLimiter,
  readAcademyAccessSession,
  requireAcademyAccessOrigin,
  setAcademyAccessCookie,
  signAcademyAccessSession,
  signAcademyLaunch,
} from "./academyAccessSecurity";

// Intentionally dummy fixtures: never load a project .env or real school codes.
const TEST_SECRET = "dummy-academy-jwt-secret-never-a-production-credential";
const CODES = [
  "dummy-code-one",
  "dummy-code-two",
  "dummy-code-three",
  "dummy-code-four",
  "dummy-code-five",
];
const NOW = new Date("2026-10-01T12:00:00.000Z");
const request = (
  headers: Record<string, string> = {},
  protocol = "https",
  ip = randomUUID()
) =>
  ({
    protocol,
    headers: {
      origin: "https://universaloneacademy.com",
      host: "universaloneacademy.com",
      ...headers,
    },
    ip,
    socket: { remoteAddress: ip },
  }) as Request;
type CookieCall = {
  name: string;
  token?: string;
  options: Record<string, unknown>;
};
function context(req = request()) {
  const cookies: CookieCall[] = [],
    cleared: CookieCall[] = [];
  const headers: Record<string, string> = {};
  const ctx: TrpcContext = {
    req,
    user: null,
    res: {
      cookie: (name: string, token: string, options: Record<string, unknown>) =>
        cookies.push({ name, token, options }),
      clearCookie: (name: string, options: Record<string, unknown>) =>
        cleared.push({ name, options }),
      setHeader: (name: string, value: string) => {
        headers[name] = value;
      },
    } as unknown as Response,
  };
  return {
    ctx,
    cookies,
    cleared,
    headers,
    caller: academyAccessRouter.createCaller(ctx),
  };
}
function attachToken(req: Request, token: string) {
  req.headers.cookie = `${ACADEMY_ACCESS_COOKIE}=${token}`;
}
function ticketFrom(url: string) {
  const parsed = new URL(url);
  return new URLSearchParams(parsed.hash.slice(1)).get("ticket")!;
}
function noSecrets(value: unknown) {
  const serialized = JSON.stringify(value);
  for (const code of CODES) expect(serialized).not.toContain(code);
  expect(serialized).not.toContain(TEST_SECRET);
  expect(serialized).not.toContain("PRIVATE KEY");
}
async function forgedSession(
  overrides: Record<string, unknown> = {},
  key = academyAccessKey("session"),
  alg = "HS256"
) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    iss: "UOIA",
    aud: "uoia-school-edtech",
    sub: randomUUID(),
    iat: now,
    exp: now + ACADEMY_SESSION_SECONDS,
    codes_version: academyAccessCodesVersion(),
    scope: "school_edtech",
    access: "included",
    ...overrides,
  })
    .setProtectedHeader({ alg, typ: "JWT" })
    .sign(key);
}

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", TEST_SECRET);
  vi.stubEnv("UOIA_STUDENT_EDTECH_ACCESS_CODES", JSON.stringify(CODES));
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("school-only scoped session", () => {
  it("starts locked, unlocks all five configured codes, and never changes the anonymous caller", async () => {
    for (const code of CODES) {
      const test = context();
      expect(await test.caller.status()).toEqual({
        configured: true,
        unlocked: false,
        expiresAtMs: null,
      });
      const unlocked = await test.caller.unlock({ code });
      expect(unlocked).toEqual({
        unlocked: true,
        expiresAtMs: NOW.getTime() + ACADEMY_SESSION_SECONDS * 1000,
      });
      expect(test.ctx.user).toBeNull();
      expect(test.cookies).toHaveLength(1);
      expect(test.cookies[0].name).toBe("uoia_school_edtech");
      expect(test.cookies[0].options).toEqual({
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api",
        maxAge: ACADEMY_SESSION_SECONDS * 1000,
      });
      attachToken(test.ctx.req, test.cookies[0].token!);
      expect(await test.caller.status()).toEqual({
        configured: true,
        ...unlocked,
      });
      expect(test.headers["Cache-Control"]).toBe("private, no-store");
      const claims = decodeJwt(test.cookies[0].token!);
      expect(claims).toMatchObject({
        iss: "UOIA",
        aud: "uoia-school-edtech",
        scope: "school_edtech",
        access: "included",
        iat: NOW.getTime() / 1000,
        exp: NOW.getTime() / 1000 + ACADEMY_SESSION_SECONDS,
        codes_version: academyAccessCodesVersion(),
      });
      expect(Object.keys(claims).sort()).toEqual([
        "access",
        "aud",
        "codes_version",
        "exp",
        "iat",
        "iss",
        "scope",
        "sub",
      ]);
      expect(claims.sub).toMatch(/^[0-9a-f-]{36}$/);
      noSecrets(unlocked);
      noSecrets(claims);
    }
  });
  it("issues fresh anonymous session IDs on each successful unlock", async () => {
    const a = await signAcademyAccessSession(),
      b = await signAcademyAccessSession();
    expect(decodeJwt(a.token).sub).not.toBe(decodeJwt(b.token).sub);
  });
  it("sets Secure only for HTTPS and lock clears only the scoped school cookie", async () => {
    const test = context(
      request(
        { origin: "http://localhost:3000", host: "localhost:3000" },
        "http"
      )
    );
    await test.caller.unlock({ code: CODES[0] });
    expect(test.cookies[0].options.secure).toBe(false);
    expect(await test.caller.lock()).toEqual({ unlocked: false });
    expect(test.cleared).toEqual([
      {
        name: ACADEMY_ACCESS_COOKIE,
        options: {
          httpOnly: true,
          secure: false,
          sameSite: "strict",
          path: "/api",
        },
      },
    ]);
    const secure = context();
    clearAcademyAccessCookie(secure.ctx.req, secure.ctx.res);
    expect(secure.cleared[0].options.secure).toBe(true);
  });
  it("expires exactly after eight hours and rejects launch with an expired session", async () => {
    const test = context();
    await test.caller.unlock({ code: CODES[0] });
    attachToken(test.ctx.req, test.cookies[0].token!);
    vi.setSystemTime(NOW.getTime() + ACADEMY_SESSION_SECONDS * 1000 - 1);
    expect((await test.caller.status()).unlocked).toBe(true);
    vi.setSystemTime(NOW.getTime() + ACADEMY_SESSION_SECONDS * 1000);
    expect(await test.caller.status()).toEqual({
      configured: true,
      unlocked: false,
      expiresAtMs: null,
    });
    await expect(
      test.caller.launch({ toolId: "typebridge" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("rejects missing, duplicate, empty, oversized and tampered cookies", async () => {
    expect(await readAcademyAccessSession(request())).toBeNull();
    for (const cookie of [
      `${ACADEMY_ACCESS_COOKIE}=a; ${ACADEMY_ACCESS_COOKIE}=b`,
      `${ACADEMY_ACCESS_COOKIE}=`,
      `${ACADEMY_ACCESS_COOKIE}=${"x".repeat(4097)}`,
    ]) {
      expect(academyAccessCookie(request({ cookie }))).toBeNull();
      expect(await readAcademyAccessSession(request({ cookie }))).toBeNull();
    }
    const { token } = await signAcademyAccessSession();
    const pieces = token.split(".");
    pieces[1] = Buffer.from(
      JSON.stringify({ ...decodeJwt(token), exp: Date.now() / 1000 + 86400 })
    ).toString("base64url");
    const signature = token.split(".");
    signature[2] = `${signature[2][0] === "A" ? "B" : "A"}${signature[2].slice(1)}`;
    for (const bad of ["forged", pieces.join("."), signature.join(".")]) {
      expect(
        await readAcademyAccessSession(
          request({ cookie: `${ACADEMY_ACCESS_COOKIE}=${bad}` })
        )
      ).toBeNull();
    }
    expect(
      await readAcademyAccessSession(
        request({
          cookie: `enrollment_session=${token}; admin_session=${token}`,
        })
      )
    ).toBeNull();
  });
  it.each([
    { aud: "enrollment" },
    { aud: ["uoia-school-edtech", "admin"] },
    { iss: "another-school" },
    { sub: "student@example.test" },
    { scope: "admin" },
    { access: "authenticated" },
    { codes_version: "outdated" },
    { exp: NOW.getTime() / 1000 - 1 },
    { exp: NOW.getTime() / 1000 + ACADEMY_SESSION_SECONDS + 1 },
    { iat: NOW.getTime() / 1000 + 1 },
    { exp: NOW.getTime() / 1000 + 0.5 },
    { iat: undefined },
    { sub: undefined },
  ])("rejects invalid signed session claims %j", async overrides => {
    const token = await forgedSession(overrides);
    expect(
      await readAcademyAccessSession(
        request({ cookie: `${ACADEMY_ACCESS_COOKIE}=${token}` })
      )
    ).toBeNull();
  });
  it("separates session keys from raw JWT_SECRET, enrollment, rate limits and launch signing", async () => {
    const enrollment = Buffer.from(
      hkdfSync(
        "sha256",
        Buffer.from(TEST_SECRET),
        Buffer.from("UOIA-enrollment-v1"),
        Buffer.from("session"),
        32
      )
    );
    const keys = [
      Buffer.from(TEST_SECRET),
      enrollment,
      academyAccessKey("rate"),
      academyAccessKey("launch-ed25519"),
    ];
    for (const key of keys) {
      expect(key.equals(academyAccessKey("session"))).toBe(false);
      const token = await forgedSession({}, key);
      expect(
        await readAcademyAccessSession(
          request({ cookie: `${ACADEMY_ACCESS_COOKIE}=${token}` })
        )
      ).toBeNull();
    }
    const wrongAlg = await forgedSession(
      {},
      academyAccessKey("session"),
      "HS384"
    );
    expect(
      await readAcademyAccessSession(
        request({ cookie: `${ACADEMY_ACCESS_COOKIE}=${wrongAlg}` })
      )
    ).toBeNull();
  });
  it("revokes existing sessions on any code rotation and changes public codesVersion", async () => {
    const test = context();
    await test.caller.unlock({ code: CODES[0] });
    attachToken(test.ctx.req, test.cookies[0].token!);
    const before = await test.caller.publicKey();
    vi.stubEnv(
      "UOIA_STUDENT_EDTECH_ACCESS_CODES",
      JSON.stringify([...CODES.slice(0, 4), "dummy-rotated-fifth-code"])
    );
    expect((await test.caller.status()).unlocked).toBe(false);
    await expect(
      test.caller.launch({ toolId: "amoxcalli" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const after = await test.caller.publicKey();
    expect(after.codesVersion).not.toBe(before.codesVersion);
    expect(after.jwk).toEqual(before.jwk);
  });
  it.each(["", "not json", "[]", JSON.stringify(["only-one-code"])])(
    "fails closed for bad code configuration %j",
    async configuration => {
      vi.stubEnv("UOIA_STUDENT_EDTECH_ACCESS_CODES", configuration);
      const test = context();
      expect(await test.caller.status()).toEqual({
        configured: false,
        unlocked: false,
        expiresAtMs: null,
      });
      await expect(
        test.caller.unlock({ code: CODES[0] })
      ).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
      await expect(test.caller.publicKey()).rejects.toMatchObject({
        code: "PRECONDITION_FAILED",
      });
      await expect(
        test.caller.launch({ toolId: "typebridge" })
      ).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
      expect(test.cookies).toHaveLength(0);
      expect(await test.caller.lock()).toEqual({ unlocked: false });
    }
  );
  it("fails closed without JWT_SECRET, including for previously valid cookies", async () => {
    const test = context();
    await test.caller.unlock({ code: CODES[0] });
    attachToken(test.ctx.req, test.cookies[0].token!);
    vi.stubEnv("JWT_SECRET", "");
    expect(await test.caller.status()).toEqual({
      configured: false,
      unlocked: false,
      expiresAtMs: null,
    });
    await expect(test.caller.unlock({ code: CODES[0] })).rejects.toMatchObject({
      code: "PRECONDITION_FAILED",
    });
    await expect(test.caller.publicKey()).rejects.toMatchObject({
      code: "PRECONDITION_FAILED",
    });
  });
});

describe("strict input, origin, and non-disclosing errors", () => {
  it("uses generic failed-code errors with no echo, cause, cookie, or proof", async () => {
    const test = context();
    for (const code of [
      "unknown-school-code",
      `${CODES[0]} `,
      CODES[0].toUpperCase(),
    ]) {
      const error = await test.caller.unlock({ code }).catch(error => error);
      expect(error).toMatchObject({ code: "UNAUTHORIZED", cause: undefined });
      expect(error.message).not.toContain(code);
      noSecrets(error);
      noSecrets(error.message);
    }
    expect(test.cookies).toHaveLength(0);
    expect(test.headers["Cache-Control"]).toBe("private, no-store");
  });
  it.each([
    { code: "" },
    { code: "x".repeat(129) },
    { code: 12 },
    { code: CODES[0], admin: true },
    {},
  ])(
    "strictly rejects invalid unlock input without setting any cookies",
    async input => {
      const test = context();
      await expect(test.caller.unlock(input as never)).rejects.toMatchObject({
        code: "BAD_REQUEST",
      });
      expect(test.cookies).toHaveLength(0);
      expect(test.headers["Cache-Control"]).toBe("private, no-store");
    }
  );
  it.each([
    { origin: "null" },
    { origin: "" },
    { origin: "https://attacker.example" },
    { origin: "https://universaloneacademy.com.attacker.example" },
    { origin: "https://universaloneacademy.com:444" },
    { origin: "https://universaloneacademy.com/path" },
    { origin: "http://universaloneacademy.com" },
    { origin: "https://attacker.example", host: "attacker.example" },
    { host: "" },
  ])(
    "blocks all state mutations for hostile or missing origins %j",
    async headers => {
      const test = context(request(headers));
      for (const attempt of [
        () => test.caller.unlock({ code: CODES[0] }),
        () => test.caller.lock(),
        () => test.caller.launch({ toolId: "typebridge" }),
      ])
        await expect(attempt()).rejects.toMatchObject({
          code: "FORBIDDEN",
          message: "Same-origin school access request required.",
        });
      expect(test.cookies).toHaveLength(0);
      expect(test.cleared).toHaveLength(0);
      expect(test.headers["Cache-Control"]).toBe("private, no-store");
    }
  );
  it("requires exact preview/loopback origins, never trusting forwarded headers to authorize strangers", () => {
    for (const host of ["localhost:3000", "127.0.0.1:3000", "[::1]:3000"]) {
      expect(() =>
        requireAcademyAccessOrigin(
          request({ origin: `http://${host}`, host }, "http")
        )
      ).not.toThrow();
    }
    expect(() =>
      requireAcademyAccessOrigin(
        request({ origin: "http://universaloneacademy.com" }, "http")
      )
    ).toThrow("Same-origin");
    expect(() =>
      requireAcademyAccessOrigin(
        request(
          {
            origin: "https://stranger.manus.space",
            "x-forwarded-proto": "https",
            "x-forwarded-host": "universaloneacademy.com",
          },
          "http"
        )
      )
    ).toThrow("Same-origin");
    expect(() =>
      requireAcademyAccessOrigin(
        request({
          origin: "https://attacker.test",
          "x-forwarded-host": "attacker.test",
        })
      )
    ).toThrow("Same-origin");
  });
  it("does not require origin for read-only status/publicKey and disables caching", async () => {
    const test = context({ headers: {}, protocol: "https" } as Request);
    expect((await test.caller.status()).unlocked).toBe(false);
    expect(test.headers["Cache-Control"]).toBe("private, no-store");
    await test.caller.publicKey();
    expect(test.headers["Cache-Control"]).toBe("no-store");
  });
});

describe("short-lived cross-tool payment-exemption tickets", () => {
  it.each(ACADEMY_TOOL_IDS)(
    "verifies %s tickets with public JWK and exact scoped claims",
    async toolId => {
      const test = context();
      await test.caller.unlock({ code: CODES[0] });
      attachToken(test.ctx.req, test.cookies[0].token!);
      const publicInfo = await test.caller.publicKey();
      expect(publicInfo).toEqual({
        jwk: expect.objectContaining({
          kty: "OKP",
          crv: "Ed25519",
          alg: "EdDSA",
          kid: "uoia-school-v1",
          use: "sig",
        }),
        codesVersion: academyAccessCodesVersion(),
        issuer: "https://universaloneacademy.com",
        audiences: ["typebridge", "starnetquest", "amoxcalli"],
        ticketLifetimeSeconds: 90,
      });
      const result = await test.caller.launch({ toolId });
      const url = new URL(result.launchUrl);
      expect(url.origin).toBe(
        {
          typebridge: "https://typebridge.click",
          starnetquest: "https://starnetquest.club",
          amoxcalli: "https://amoxcalli.club",
        }[toolId]
      );
      expect(url.pathname).toBe("/academy-access");
      expect(url.search).toBe("");
      expect([...new URLSearchParams(url.hash.slice(1)).keys()]).toEqual([
        "ticket",
      ]);
      const ticket = ticketFrom(result.launchUrl),
        key = await importJWK(publicInfo.jwk, "EdDSA");
      const { payload, protectedHeader } = await jwtVerify(ticket, key, {
        issuer: "https://universaloneacademy.com",
        audience: toolId,
        algorithms: ["EdDSA"],
      });
      expect(protectedHeader).toEqual({
        alg: "EdDSA",
        typ: "JWT",
        kid: "uoia-school-v1",
      });
      expect(payload).toMatchObject({
        scope: "school_edtech",
        access: "included",
        aud: toolId,
        iss: ACADEMY_TICKET_ISSUER,
        codes_version: publicInfo.codesVersion,
        iat: NOW.getTime() / 1000,
        exp: NOW.getTime() / 1000 + 90,
        session_exp: NOW.getTime() / 1000 + ACADEMY_SESSION_SECONDS,
        sub: decodeJwt(test.cookies[0].token!).sub,
      });
      expect(Object.keys(payload).sort()).toEqual([
        "access",
        "aud",
        "codes_version",
        "exp",
        "iat",
        "iss",
        "jti",
        "scope",
        "session_exp",
        "sub",
      ]);
      expect(payload.jti).toMatch(/^[0-9a-f-]{36}$/);
      expect(result.expiresAtMs).toBe((payload.exp as number) * 1000);
      const again = ticketFrom(
        (await test.caller.launch({ toolId })).launchUrl
      );
      expect(decodeJwt(again).jti).not.toBe(payload.jti);
      noSecrets(result);
      noSecrets(payload);
      noSecrets(publicInfo);
      expect(test.headers["Cache-Control"]).toBe("private, no-store");
    }
  );
  it("publishes only stable public verification material and never private fields", async () => {
    const first = context();
    const info = await first.caller.publicKey();
    expect(Object.keys(info.jwk).sort()).toEqual([
      "alg",
      "crv",
      "kid",
      "kty",
      "use",
      "x",
    ]);
    for (const field of ["d", "k", "p", "q", "dp", "dq", "qi", "oth"])
      expect(info.jwk).not.toHaveProperty(field);
    expect(info.jwk).toEqual(academyAccessPublicJwk());
    expect((await context().caller.publicKey()).jwk).toEqual(info.jwk);
    vi.stubEnv("JWT_SECRET", "another-dummy-academy-server-secret");
    expect(academyAccessPublicJwk().x).not.toBe(info.jwk.x);
    expect(first.headers["Cache-Control"]).toBe("no-store");
    expect(first.cookies).toHaveLength(0);
  });
  it("rejects wrong audience/issuer/key, tampering, expired tickets, and ticket/session confusion", async () => {
    const test = context();
    await test.caller.unlock({ code: CODES[0] });
    attachToken(test.ctx.req, test.cookies[0].token!);
    const key = await importJWK((await test.caller.publicKey()).jwk, "EdDSA");
    const ticket = ticketFrom(
      (await test.caller.launch({ toolId: "typebridge" })).launchUrl
    );
    await expect(
      jwtVerify(ticket, key, { audience: "amoxcalli" })
    ).rejects.toThrow();
    await expect(jwtVerify(ticket, key, { issuer: "UOIA" })).rejects.toThrow();
    const tampered = ticket.split(".");
    tampered[1] = Buffer.from(
      JSON.stringify({ ...decodeJwt(ticket), aud: "amoxcalli" })
    ).toString("base64url");
    await expect(jwtVerify(tampered.join("."), key)).rejects.toThrow();
    attachToken(test.ctx.req, ticket);
    expect((await test.caller.status()).unlocked).toBe(false);
    await expect(
      jwtVerify(test.cookies[0].token!, key, { algorithms: ["EdDSA"] })
    ).rejects.toThrow();
    vi.stubEnv("JWT_SECRET", "a-different-dummy-launch-signing-key");
    await expect(
      jwtVerify(ticket, await importJWK(academyAccessPublicJwk(), "EdDSA"))
    ).rejects.toThrow();
    vi.setSystemTime(NOW.getTime() + 90_000);
    await expect(jwtVerify(ticket, key)).rejects.toThrow();
  });
  it("bounds ticket expiry to the remaining school session and rejects stale session objects", async () => {
    const test = context();
    await test.caller.unlock({ code: CODES[0] });
    attachToken(test.ctx.req, test.cookies[0].token!);
    const session = (await readAcademyAccessSession(test.ctx.req))!;
    vi.setSystemTime(session.expiresAtMs - 10_000);
    const launch = await test.caller.launch({ toolId: "starnetquest" });
    expect(launch.expiresAtMs).toBe(session.expiresAtMs);
    const ticket = decodeJwt(ticketFrom(launch.launchUrl));
    expect(ticket.exp! - ticket.iat!).toBe(10);
    vi.setSystemTime(session.expiresAtMs);
    await expect(
      signAcademyLaunch(session, "typebridge")
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    vi.setSystemTime(NOW);
    vi.stubEnv(
      "UOIA_STUDENT_EDTECH_ACCESS_CODES",
      JSON.stringify([...CODES.slice(0, 4), "rotated-dummy-school-code"])
    );
    await expect(
      signAcademyLaunch(session, "typebridge")
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it.each([
    { toolId: "https://attacker.test" },
    { toolId: "//attacker.test" },
    { toolId: "typebridge/../../evil" },
    { toolId: "__proto__" },
    { toolId: "typebridge", redirect: "https://attacker.test" },
    { toolId: "typebridge", returnTo: "https://attacker.test" },
    {},
  ])(
    "strictly rejects non-allowlisted targets and open-redirect parameters %j",
    async input => {
      const test = context();
      await expect(test.caller.launch(input as never)).rejects.toMatchObject({
        code: "BAD_REQUEST",
      });
    }
  );
  it("requires a valid school session rather than any authenticated-user state", async () => {
    const test = context();
    test.ctx.user = { id: 42, role: "admin" } as TrpcContext["user"];
    await expect(
      test.caller.launch({ toolId: "typebridge" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(test.cookies).toHaveLength(0);
  });
});

describe("bounded failure-only rate limiting", () => {
  it("allows 20 failures then blocks, ignoring attacker-supplied forwarding headers", async () => {
    const test = context();
    for (let n = 0; n < 20; n++) {
      test.ctx.req.headers["x-forwarded-for"] = `attacker-controlled-${n}`;
      await expect(
        test.caller.unlock({ code: "bad-dummy-code" })
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
    await expect(
      test.caller.unlock({ code: "bad-dummy-code" })
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    await expect(test.caller.unlock({ code: CODES[0] })).rejects.toMatchObject({
      code: "TOO_MANY_REQUESTS",
    });
    expect(test.cookies).toHaveLength(0);
    vi.setSystemTime(NOW.getTime() + 15 * 60 * 1000);
    await expect(test.caller.unlock({ code: CODES[0] })).resolves.toMatchObject(
      { unlocked: true }
    );
  });
  it("does not throttle a classroom of successful students behind one shared IP", async () => {
    const ip = randomUUID();
    for (let n = 0; n < 50; n++) {
      const student = context(request({}, "https", ip));
      await expect(
        student.caller.unlock({ code: CODES[n % CODES.length] })
      ).resolves.toMatchObject({ unlocked: true });
    }
  });
  it("clears prior failures on success and isolates distinct trusted IPs", async () => {
    const shared = context();
    for (let n = 0; n < 19; n++)
      await expect(
        shared.caller.unlock({ code: "wrong-dummy-code" })
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await shared.caller.unlock({ code: CODES[0] });
    for (let n = 0; n < 20; n++)
      await expect(
        shared.caller.unlock({ code: "wrong-dummy-code" })
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(
      shared.caller.unlock({ code: CODES[0] })
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    await expect(
      context().caller.unlock({ code: CODES[0] })
    ).resolves.toMatchObject({ unlocked: true });
  });
  it("uses remoteAddress if trusted req.ip is absent and hashes identities with a separate HMAC key", () => {
    const limiter = createAcademyAccessFailureLimiter();
    const first = request();
    delete (first as Partial<Request>).ip;
    const second = request();
    delete (second as Partial<Request>).ip;
    second.socket = first.socket;
    const identity = limiter.assertAllowed(first);
    expect(identity).toBe(
      createHmac("sha256", academyAccessKey("rate"))
        .update(first.socket.remoteAddress!)
        .digest("hex")
    );
    expect(identity).not.toContain(first.socket.remoteAddress!);
    for (let n = 0; n < 20; n++) limiter.recordFailure(first);
    expect(() => limiter.assertAllowed(second)).toThrow(
      "Too many unsuccessful attempts"
    );
  });
  it("caps the map at 5000 entries, fails closed at capacity, and prunes expired entries", () => {
    const limiter = createAcademyAccessFailureLimiter();
    const first = request({}, "https", "dummy-trusted-ip-0");
    for (let n = 0; n < 5000; n++)
      limiter.recordFailure(request({}, "https", `dummy-trusted-ip-${n}`));
    const fresh = request({}, "https", "dummy-new-ip");
    expect(() => limiter.assertAllowed(fresh)).toThrow(
      "Too many unsuccessful attempts"
    );
    expect(() => limiter.recordFailure(fresh)).toThrow(
      "Too many unsuccessful attempts"
    );
    expect(() => limiter.assertAllowed(first)).not.toThrow();
    limiter.clear(first);
    expect(() => limiter.recordFailure(fresh)).not.toThrow();
    vi.setSystemTime(NOW.getTime() + 15 * 60 * 1000);
    expect(() => limiter.recordFailure(request())).not.toThrow();
  });
  it("successful checks do not allocate limiter entries", () => {
    const limiter = createAcademyAccessFailureLimiter();
    for (let n = 0; n < 5100; n++)
      limiter.assertAllowed(request({}, "https", `successful-classroom-${n}`));
    expect(() => limiter.recordFailure(request())).not.toThrow();
  });
});
