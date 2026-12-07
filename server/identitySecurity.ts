import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import type { Request } from "express";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { identityOAuthStates, identitySessions, identityThrottles } from "../drizzle/schema";
import { getDb } from "./db";

export const OWNER_SESSION_MS = 12 * 60 * 60 * 1000;
export const OWNER_IDLE_MS = 30 * 60 * 1000;
export const OAUTH_STATE_MS = 10 * 60 * 1000;
export const LEGACY_OWNER_ACCEPT_UNTIL_MS = Date.UTC(2026, 11, 14);
const THROTTLE_WINDOW_MS = 15 * 60 * 1000;
export const DUMMY_PASSWORD_HASH = "$2b$12$sjke1p.tFNfpySREmbcKleyGVXWgaxsacWVTokXK8IlwDN/PAKDVK";
export const loginFailure = () => new TRPCError({ code: "UNAUTHORIZED", message: "Unable to sign in. Check your credentials or try again later." });
export const identityUnavailable = () => new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Authentication is temporarily unavailable. Please try again." });
export function identityDigest(purpose: string, value: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw identityUnavailable();
  return createHmac("sha256", secret).update(`UOIA/identity/v1/${purpose}\0${value}`).digest("hex");
}
export function identityEvent(event: "password_login" | "google_login" | "owner_oauth" | "owner_sync", outcome: "success" | "denied" | "unavailable", actorId?: number) {
  // Fixed allowlist; never pass request objects, exceptions, email, IP, codes or tokens.
  console.info(JSON.stringify({ category: "identity", event, outcome, correlationId: randomUUID(), ...(Number.isSafeInteger(actorId) ? { actorId } : {}) }));
}
async function database() {
  const db = await getDb();
  if (!db) throw identityUnavailable();
  return db;
}
/** IPv6 clients share a /64 bucket; Express alone resolves trusted gateway req.ip. */
export function loginNetwork(req: Pick<Request, "ip" | "socket">) {
  let ip = req.ip || req.socket?.remoteAddress || "unknown";
  if (ip.startsWith("::ffff:") && isIP(ip.slice(7)) === 4) ip = ip.slice(7);
  if (isIP(ip) === 6) {
    // WHATWG URL canonicalizes equivalent IPv6 spellings before /64 grouping.
    const canonical = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
    const [left, right = ""] = canonical.split("::");
    const a = left ? left.split(":") : [];
    const b = right ? right.split(":") : [];
    ip = [...a, ...Array(8 - a.length - b.length).fill("0"), ...b].slice(0, 4).map(x => x.padStart(4, "0")).join(":") + "::/64";
  }
  return ip;
}
/** Reserve attempts BEFORE credential work under shared row locks, preventing worker races.
 * Blocked traffic cannot prolong a lock; the fixed 15-minute window always recovers.
 * Successful passwords clear only their account bucket, never the shared network bucket.
 */
export async function reservePasswordAttempt(email: string, req: Pick<Request, "ip" | "socket">, now = Date.now()) {
  const accountKey = identityDigest("password-account", email.trim().toLowerCase());
  const networkKey = identityDigest("password-network", loginNetwork(req));
  const db = await database();
  const allowed = await db.transaction(async tx => {
    let permitted = true;
    for (const [keyHash, limit] of [[accountKey, 5], [networkKey, 30]] as const) {
      await tx.insert(identityThrottles).values({ keyHash, attempts: 0, windowEndsAtMs: now + THROTTLE_WINDOW_MS, blockedUntilMs: 0 }).onDuplicateKeyUpdate({ set: { keyHash } });
      const [row] = await tx.select().from(identityThrottles).where(eq(identityThrottles.keyHash, keyHash)).limit(1).for("update");
      if (!row) throw identityUnavailable();
      const expired = row.windowEndsAtMs <= now;
      if (!expired && row.blockedUntilMs > now) { permitted = false; continue; }
      const attempts = expired ? 1 : Math.min(row.attempts + 1, 1000);
      const windowEndsAtMs = expired ? now + THROTTLE_WINDOW_MS : row.windowEndsAtMs;
      const blockedUntilMs = attempts >= limit ? Math.min(windowEndsAtMs, now + Math.min(60_000, 1000 * 2 ** Math.min(6, attempts - limit))) : 0;
      await tx.update(identityThrottles).set({ attempts, windowEndsAtMs, blockedUntilMs }).where(eq(identityThrottles.keyHash, keyHash));
    }
    return permitted;
  });
  return { allowed, accountKey };
}
export async function clearPasswordAccountThrottle(accountKey: string) {
  await (await database()).update(identityThrottles).set({ attempts: 0, blockedUntilMs: 0 }).where(eq(identityThrottles.keyHash, accountKey));
}
export async function passwordTimingFloor(startedAt: number) {
  const remaining = 500 - (Date.now() - startedAt);
  if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
}

export const PUBLISHED_AUTH_ORIGINS = new Set(["https://universaloneacademy.com", "https://www.universaloneacademy.com", "https://uoia-academy-kyh38nq6.manus.space"]);
export function allowedAuthOrigin(value: unknown, requestHost?: string) {
  if (typeof value !== "string") throw loginFailure();
  const url = new URL(value);
  if (url.origin !== value) throw loginFailure();
  if (PUBLISHED_AUTH_ORIGINS.has(value)) return value;
  // A different tenant's preview must never become this application's callback.
  // Only the raw request Host is compared; arbitrary forwarded-host values are not trusted.
  const sameHost = !!requestHost && url.host.toLowerCase() === requestHost.toLowerCase();
  if (sameHost && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && ["http:", "https:"].includes(url.protocol)) return value;
  if (sameHost && url.protocol === "https:" && url.hostname.endsWith(".manus.computer")) return value;
  throw loginFailure();
}
export function uniqueIdentityCookie(req: Pick<Request, "headers">, name: string) {
  const values = (req.headers.cookie ?? "").split(";").map(x => x.trim()).filter(x => x.startsWith(`${name}=`));
  return values.length === 1 && values[0].length <= 8192 ? values[0].slice(name.length + 1) : null;
}
export async function createOAuthAttempt(purpose: string, now = Date.now()) {
  const state = randomBytes(32).toString("base64url");
  const browser = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  await (await database()).insert(identityOAuthStates).values({ stateHash: identityDigest("oauth-state", state), browserHash: identityDigest("oauth-browser", browser), purpose, expiresAtMs: now + OAUTH_STATE_MS, consumedAtMs: null });
  return { state, browser, verifier, challenge: createHash("sha256").update(verifier).digest("base64url") };
}
export async function consumeOAuthAttempt(state: string, browser: string, purpose: string, now = Date.now()) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(state) || !/^[A-Za-z0-9_-]{43}$/.test(browser)) return false;
  const key = identityDigest("oauth-state", state);
  return (await database()).transaction(async tx => {
    const [row] = await tx.select().from(identityOAuthStates).where(eq(identityOAuthStates.stateHash, key)).limit(1).for("update");
    if (!row || row.purpose !== purpose || row.browserHash !== identityDigest("oauth-browser", browser) || row.consumedAtMs !== null || row.expiresAtMs <= now) return false;
    await tx.update(identityOAuthStates).set({ consumedAtMs: now }).where(eq(identityOAuthStates.stateHash, key));
    return true;
  });
}

export type IdentitySessionInput = { token: string; purpose: "owner" | "manus-user" | "family"; principal: string; binding: string; expiresAtMs: number; idleMs: number; allowAdoption?: boolean };
/** Adopt already signature-verified tokens without extending their expiry. Durable tombstones
 * survive logout, including for legacy tokens; never delete them before token expiry.
 */
export async function useIdentitySession(input: IdentitySessionInput, now = Date.now()) {
  const db = await database();
  const tokenHash = identityDigest("session-token", input.token);
  const principalHash = identityDigest(`session-principal/${input.purpose}`, input.principal);
  const bindingHash = identityDigest(`session-binding/${input.purpose}`, input.binding);
  return db.transaction(async tx => {
    if (input.allowAdoption) await tx.insert(identitySessions).values({ tokenHash, purpose: input.purpose, principalHash, bindingHash, createdAtMs: now, lastSeenAtMs: now, expiresAtMs: input.expiresAtMs, revokedAtMs: null }).onDuplicateKeyUpdate({ set: { tokenHash } });
    const [row] = await tx.select().from(identitySessions).where(eq(identitySessions.tokenHash, tokenHash)).limit(1).for("update");
    if (!row || row.purpose !== input.purpose || row.principalHash !== principalHash || row.bindingHash !== bindingHash || row.revokedAtMs !== null || row.expiresAtMs <= now || row.lastSeenAtMs + input.idleMs <= now) return false;
    await tx.update(identitySessions).set({ lastSeenAtMs: now }).where(eq(identitySessions.tokenHash, tokenHash));
    return true;
  });
}
export async function revokeIdentitySession(input: IdentitySessionInput, now = Date.now()) {
  const tokenHash = identityDigest("session-token", input.token);
  const row = { tokenHash, purpose: input.purpose, principalHash: identityDigest(`session-principal/${input.purpose}`, input.principal), bindingHash: identityDigest(`session-binding/${input.purpose}`, input.binding), createdAtMs: now, lastSeenAtMs: now, expiresAtMs: input.expiresAtMs, revokedAtMs: now };
  try {
    await (await database()).insert(identitySessions).values(row).onDuplicateKeyUpdate({ set: { revokedAtMs: now } });
  } catch {
    // Logout must not expose raw storage/query details or report success before
    // durable revocation. Callers clear cookies only after this resolves.
    throw identityUnavailable();
  }
}
