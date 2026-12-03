import {
  createHmac,
  createPrivateKey,
  createPublicKey,
  hkdfSync,
  randomUUID,
} from "node:crypto";
import type { Request, Response } from "express";
import { TRPCError } from "@trpc/server";
import { SignJWT, jwtVerify, type JWK } from "jose";
import { academyAccessCodesVersion } from "./academyAccessConfig";

// This permission is deliberately unrelated to authentication, enrollment,
// school records, admin roles, or purchased Stripe entitlements.
export const ACADEMY_ACCESS_COOKIE = "uoia_school_edtech";
export const ACADEMY_SESSION_SECONDS = 8 * 60 * 60;
export const ACADEMY_TICKET_SECONDS = 90;
export const ACADEMY_TICKET_ISSUER = "https://universaloneacademy.com";
export const ACADEMY_TICKET_KID = "uoia-school-v1";
export const ACADEMY_TOOL_IDS = [
  "typebridge",
  "starnetquest",
  "amoxcalli",
] as const;
export type AcademyToolId = (typeof ACADEMY_TOOL_IDS)[number];
const TOOL_BASES: Record<AcademyToolId, string> = {
  typebridge: "https://typebridge.click",
  starnetquest: "https://starnetquest.club",
  amoxcalli: "https://amoxcalli.club",
};

export function academyAccessError(
  code:
    | "BAD_REQUEST"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "PRECONDITION_FAILED"
    | "TOO_MANY_REQUESTS",
  message = "School access request could not be completed."
) {
  // Never attach the request, candidate code, cookie, or a token as a cause.
  return new TRPCError({ code, message });
}

export function academyAccessKey(
  purpose: "session" | "rate" | "launch-ed25519"
) {
  const secret = process.env.JWT_SECRET;
  if (!secret)
    throw academyAccessError(
      "PRECONDITION_FAILED",
      "School access is temporarily unavailable. Please contact your teacher."
    );
  return Buffer.from(
    hkdfSync(
      "sha256",
      Buffer.from(secret),
      Buffer.from("UOIA-school-edtech-v1"),
      Buffer.from(purpose),
      32
    )
  );
}

export function requireAcademyAccessOrigin(req: Request) {
  try {
    const { origin, host } = req.headers;
    if (!origin || !host) throw new Error();
    const url = new URL(origin);
    if (url.origin !== origin) throw new Error();
    // The production ingress rewrites Host/protocol to its internal upstream.
    // Validate the browser-controlled Origin against exact published origins,
    // not against that internal host, and never trust caller-supplied XFH/XFP.
    if (ACADEMY_PUBLISHED_ORIGINS.has(origin)) return;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    const preview = url.hostname.endsWith(".manus.computer");
    if (
      url.host.toLowerCase() !== host.toLowerCase() ||
      url.protocol !== `${req.protocol}:` ||
      (!local && !(preview && url.protocol === "https:")) ||
      (local && !["https:", "http:"].includes(url.protocol))
    )
      throw new Error();
  } catch {
    throw academyAccessError(
      "FORBIDDEN",
      "Same-origin school access request required."
    );
  }
}

const ACADEMY_PUBLISHED_ORIGINS = new Set([
  "https://universaloneacademy.com",
  "https://www.universaloneacademy.com",
  "https://uoia-academy-kyh38nq6.manus.space",
]);

export function academyAccessCookie(req: Request): string | null {
  const matches = (req.headers.cookie ?? "")
    .split(";")
    .map(value => value.trim())
    .filter(value => value.startsWith(`${ACADEMY_ACCESS_COOKIE}=`));
  if (matches.length !== 1) return null;
  const token = matches[0].slice(ACADEMY_ACCESS_COOKIE.length + 1);
  return token.length > 0 && token.length <= 4096 ? token : null;
}

function cookieOptions(req: Request) {
  return {
    httpOnly: true,
    secure:
      req.protocol === "https" ||
      ACADEMY_PUBLISHED_ORIGINS.has(req.headers.origin || ""),
    sameSite: "strict" as const,
    path: "/api",
  };
}
export function setAcademyAccessCookie(
  req: Request,
  res: Response,
  token: string
) {
  res.cookie(ACADEMY_ACCESS_COOKIE, token, {
    ...cookieOptions(req),
    maxAge: ACADEMY_SESSION_SECONDS * 1000,
  });
}
export function clearAcademyAccessCookie(req: Request, res: Response) {
  res.clearCookie(ACADEMY_ACCESS_COOKIE, cookieOptions(req));
}

export type AcademyAccessSession = {
  sub: string;
  expiresAtMs: number;
  codesVersion: string;
};
export async function signAcademyAccessSession() {
  const now = Math.floor(Date.now() / 1000);
  const expires = now + ACADEMY_SESSION_SECONDS;
  const token = await new SignJWT({
    scope: "school_edtech",
    access: "included",
    codes_version: academyAccessCodesVersion(),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer("UOIA")
    .setAudience("uoia-school-edtech")
    .setSubject(randomUUID())
    .setIssuedAt(now)
    .setExpirationTime(expires)
    .sign(academyAccessKey("session"));
  return { token, expiresAtMs: expires * 1000 };
}

export async function readAcademyAccessSession(
  req: Request
): Promise<AcademyAccessSession | null> {
  const token = academyAccessCookie(req);
  if (!token) return null;
  try {
    const { payload, protectedHeader } = await jwtVerify(
      token,
      academyAccessKey("session"),
      {
        algorithms: ["HS256"],
        issuer: "UOIA",
        audience: "uoia-school-edtech",
        maxTokenAge: "8h",
        requiredClaims: [
          "sub",
          "iat",
          "exp",
          "scope",
          "access",
          "codes_version",
        ],
      }
    );
    if (
      protectedHeader.typ !== "JWT" ||
      payload.aud !== "uoia-school-edtech" ||
      typeof payload.sub !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        payload.sub
      ) ||
      typeof payload.iat !== "number" ||
      !Number.isSafeInteger(payload.iat) ||
      typeof payload.exp !== "number" ||
      !Number.isSafeInteger(payload.exp) ||
      payload.iat > Math.floor(Date.now() / 1000) ||
      payload.exp <= payload.iat ||
      payload.exp - payload.iat > ACADEMY_SESSION_SECONDS ||
      payload.scope !== "school_edtech" ||
      payload.access !== "included" ||
      payload.codes_version !== academyAccessCodesVersion()
    )
      return null;
    return {
      sub: payload.sub,
      expiresAtMs: payload.exp * 1000,
      codesVersion: payload.codes_version,
    };
  } catch {
    return null;
  }
}

function launchPrivateKey() {
  // RFC 8410 PKCS8 wrapper around a purpose-separated Ed25519 seed. Stable
  // across processes/restarts, but never shared with a target application.
  return createPrivateKey({
    key: Buffer.concat([
      Buffer.from("302e020100300506032b657004220420", "hex"),
      academyAccessKey("launch-ed25519"),
    ]),
    format: "der",
    type: "pkcs8",
  });
}
export function academyAccessPublicJwk(): JWK {
  const publicKey = createPublicKey(launchPrivateKey()).export({
    format: "jwk",
  });
  // Allowlist public fields instead of returning an export of a private key.
  return {
    kty: "OKP",
    crv: "Ed25519",
    x: publicKey.x!,
    alg: "EdDSA",
    use: "sig",
    kid: ACADEMY_TICKET_KID,
  };
}

export async function signAcademyLaunch(
  session: AcademyAccessSession,
  toolId: AcademyToolId
) {
  if (!Object.hasOwn(TOOL_BASES, toolId))
    throw academyAccessError("BAD_REQUEST");
  const now = Math.floor(Date.now() / 1000);
  const sessionExp = Math.floor(session.expiresAtMs / 1000);
  const codesVersion = academyAccessCodesVersion();
  if (sessionExp <= now || session.codesVersion !== codesVersion)
    throw academyAccessError(
      "UNAUTHORIZED",
      "Enter your school access code to continue."
    );
  const expires = Math.min(now + ACADEMY_TICKET_SECONDS, sessionExp);
  const ticket = await new SignJWT({
    scope: "school_edtech",
    access: "included",
    session_exp: sessionExp,
    codes_version: codesVersion,
  })
    .setProtectedHeader({ alg: "EdDSA", typ: "JWT", kid: ACADEMY_TICKET_KID })
    .setIssuer(ACADEMY_TICKET_ISSUER)
    .setAudience(toolId)
    .setSubject(session.sub)
    .setIssuedAt(now)
    .setExpirationTime(expires)
    .setJti(randomUUID())
    .sign(launchPrivateKey());
  // Only a payment exemption: apps must still require individual sign-in for
  // private progress. No candidate code, identity, or redirect parameter travels.
  return {
    launchUrl: `${TOOL_BASES[toolId]}/academy-access#ticket=${encodeURIComponent(ticket)}`,
    expiresAtMs: expires * 1000,
  };
}

const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 20;
const MAX_RATE_ENTRIES = 5000;

/** Process-local defense with bounded memory; only failed code attempts count. */
export function createAcademyAccessFailureLimiter() {
  const windows = new Map<string, { count: number; expires: number }>();
  function identity(req: Request, now: number) {
    windows.forEach((window, key) => {
      if (window.expires <= now) windows.delete(key);
    });
    // req.ip is resolved by Express's trusted proxy policy. Do not parse XFF.
    return createHmac("sha256", academyAccessKey("rate"))
      .update(req.ip || req.socket?.remoteAddress || "unknown")
      .digest("hex");
  }
  function assertAllowed(req: Request, now = Date.now()) {
    const key = identity(req, now);
    const window = windows.get(key);
    if (
      (!window && windows.size >= MAX_RATE_ENTRIES) ||
      (window && window.count >= MAX_FAILURES)
    ) {
      throw academyAccessError(
        "TOO_MANY_REQUESTS",
        "Too many unsuccessful attempts. Please try again later."
      );
    }
    return key;
  }
  return {
    assertAllowed,
    recordFailure(req: Request, now = Date.now()) {
      const key = assertAllowed(req, now);
      const window = windows.get(key);
      if (window) window.count++;
      else windows.set(key, { count: 1, expires: now + FAILURE_WINDOW_MS });
    },
    clear(req: Request, now = Date.now()) {
      windows.delete(identity(req, now));
    },
  };
}
export const academyAccessFailureLimiter = createAcademyAccessFailureLimiter();
