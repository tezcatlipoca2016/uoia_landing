import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { adminGoogleAccounts, staffAccounts } from "../drizzle/schema";
import { getDb } from "./db";

export type StaffRole = "admin" | "admissions" | "teacher";
export type StaffLoginMethod = "staff" | "google";
type StaffAccount = typeof staffAccounts.$inferSelect;
type GoogleAccount = typeof adminGoogleAccounts.$inferSelect;
type Account = StaffAccount | GoogleAccount;
export type StaffRequest = {
  headers: { cookie?: string; origin?: string; host?: string; "sec-fetch-site"?: string | string[] };
  protocol?: string;
};
type Executor = Pick<NonNullable<Awaited<ReturnType<typeof getDb>>>, "select">;
export type ActiveStaff = {
  id: number;
  staffId: number;
  role: StaffRole;
  name: string;
  email: string;
  loginMethod: StaffLoginMethod;
  actor: string;
  authenticatedAtMs: number;
};
const ISSUER = "UOIA-staff-v1";
const AUDIENCE = "UOIA-staff";
export const STAFF_COOKIE = "staff_session";
export const GOOGLE_STAFF_COOKIE = "staff_token";
// Privileged sessions require a fresh password/Google authentication at least every 12h.
const lifetime = (_method: StaffLoginMethod) => 12 * 3600;
const unauthorized = () => new TRPCError({ code: "UNAUTHORIZED", message: "Staff session is invalid or expired. Please sign in again." });

// Staff tokens cannot be substituted for portal, enrollment, OAuth or other JWTs.
function key(purpose: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Staff authentication is temporarily unavailable." });
  return createHmac("sha256", secret).update(`UOIA/staff-session/v1/${purpose}`).digest();
}
function binding(account: Account, method: StaffLoginMethod) {
  return createHmac("sha256", key("account-binding")).update(JSON.stringify([
    method, account.id, account.email.toLowerCase(), account.role, account.isActive,
    account.sessionVersion,
    method === "staff" ? (account as StaffAccount).passwordHash : (account as GoogleAccount).googleId,
  ])).digest("base64url");
}
function equal(a: string, b: string) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
function cookie(req: StaffRequest, name: string) {
  const matches = (req.headers.cookie ?? "").split(";").map(value => value.trim()).filter(value => value.startsWith(`${name}=`));
  if (matches.length !== 1) return null;
  const token = matches[0].slice(name.length + 1);
  return token.length > 0 && token.length <= 4096 ? token : null;
}

/** Issue only after successful password/Google authentication of this current account. */
export async function issueStaffSession(account: Account, method: StaffLoginMethod) {
  if (!account.isActive || !Number.isSafeInteger(account.sessionVersion) || account.sessionVersion < 0) throw unauthorized();
  return new SignJWT({
    staffId: account.id, email: account.email.toLowerCase(), loginMethod: method,
    sessionVersion: account.sessionVersion, binding: binding(account, method),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(ISSUER).setAudience(AUDIENCE).setSubject(`${method}:${account.id}`)
    .setJti(randomUUID()).setIssuedAt().setExpirationTime(`${lifetime(method)}s`)
    .sign(key(`signing/${method}`));
}

/**
 * Validate the signature AND a current active account on every use, never JWT role claims.
 * No legacy/unbound tokens are accepted; existing accounts can simply sign in again.
 * Pass a transaction for a locking current read when authorizing private enrollment work.
 */
export async function requireActiveStaff(
  req: StaffRequest,
  allowedRoles?: readonly StaffRole[],
  executor?: Executor,
): Promise<ActiveStaff> {
  let forbidden = false;
  for (const method of ["staff", "google"] as const) {
    const token = cookie(req, method === "staff" ? STAFF_COOKIE : GOOGLE_STAFF_COOKIE);
    if (!token) continue;
    let payload;
    try {
      ({ payload } = await jwtVerify(token, key(`signing/${method}`), {
        algorithms: ["HS256"], issuer: ISSUER, audience: AUDIENCE,
        requiredClaims: ["exp", "iat", "sub", "jti"], maxTokenAge: `${lifetime(method)}s`,
      }));
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      continue;
    }
    const now = Math.floor(Date.now() / 1000);
    if (
      !Number.isSafeInteger(payload.staffId) || (payload.staffId as number) <= 0 ||
      payload.sub !== `${method}:${payload.staffId}` || payload.loginMethod !== method ||
      typeof payload.email !== "string" || typeof payload.binding !== "string" ||
      typeof payload.jti !== "string" || !payload.jti ||
      !Number.isSafeInteger(payload.sessionVersion) || (payload.sessionVersion as number) < 0 ||
      typeof payload.iat !== "number" || typeof payload.exp !== "number" ||
      payload.iat > now || payload.exp <= payload.iat || payload.exp - payload.iat > lifetime(method)
    ) continue;
    const db = executor ?? await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Staff authentication is temporarily unavailable." });
    const table = method === "staff" ? staffAccounts : adminGoogleAccounts;
    // Email lookup preserves compatibility with the established staff login adapter.
    const query = db.select().from(table).where(and(eq(table.email, payload.email.toLowerCase()), eq(table.isActive, true))).limit(1);
    const [live] = executor ? await query.for("update") : await query;
    if (
      !live || !live.isActive || live.id !== payload.staffId ||
      live.sessionVersion !== payload.sessionVersion ||
      !["admin", "admissions", "teacher"].includes(live.role) ||
      !equal(payload.binding, binding(live, method))
    ) continue;
    const identity: ActiveStaff = {
      id: live.id, staffId: live.id, role: live.role as StaffRole,
      name: live.name ?? live.email, email: live.email, loginMethod: method,
      actor: `${method === "staff" ? "staff" : "google-admin"}:${live.id}`,
      authenticatedAtMs: payload.iat * 1000,
    };
    if (allowedRoles && !allowedRoles.includes(identity.role)) {
      forbidden = true;
      continue;
    }
    return identity;
  }
  if (forbidden) throw new TRPCError({ code: "FORBIDDEN", message: "Insufficient staff permissions." });
  throw unauthorized();
}

/** Exact published origins work behind the production HTTP gateway; forwarded headers are not trusted. */
export function requireStaffMutationOrigin(req: StaffRequest) {
  try {
    if (req.headers["sec-fetch-site"] === "cross-site") throw new Error();
    const origin = req.headers.origin;
    if (!origin) throw new Error();
    const url = new URL(origin);
    if (url.origin !== origin) throw new Error();
    if (["https://universaloneacademy.com", "https://www.universaloneacademy.com", "https://uoia-academy-kyh38nq6.manus.space"].includes(origin)) return;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.host.toLowerCase() !== req.headers.host?.toLowerCase() ||
      url.protocol !== `${req.protocol}:` ||
      (url.protocol !== "https:" && !(url.protocol === "http:" && local))
    ) throw new Error();
  } catch {
    throw new TRPCError({ code: "FORBIDDEN", message: "Same-origin staff request required." });
  }
}
