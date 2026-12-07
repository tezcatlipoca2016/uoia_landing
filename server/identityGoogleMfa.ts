import type { Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { adminGoogleAccounts } from "../drizzle/schema";
import { getDb } from "./db";
import { issueStaffSession } from "./staffSessionSecurity";
import { getSessionCookieOptions } from "./_core/cookies";
import { consumeOAuthAttempt, createOAuthAttempt, identityDigest, loginFailure, reservePasswordAttempt, uniqueIdentityCookie } from "./identitySecurity";
import { enforceMfa } from "./identityMfa";
const COOKIE = "uoia_google_mfa";
const key = () => Buffer.from(identityDigest("google-mfa-challenge", "signing"), "hex");
type GoogleAccount = typeof adminGoogleAccounts.$inferSelect;
export async function beginGoogleMfa(account: GoogleAccount, req: Request, res: Response) {
  const attempt = await createOAuthAttempt("google-mfa");
  const token = await new SignJWT({ id: account.id, version: account.sessionVersion, googleId: account.googleId, state: attempt.state, browser: attempt.browser })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" }).setIssuer("UOIA-google-mfa").setAudience("google-staff").setIssuedAt().setExpirationTime("5m").sign(key());
  res.cookie(COOKIE, token, { httpOnly: true, secure: getSessionCookieOptions(req).secure || process.env.NODE_ENV === "production", sameSite: "strict", path: "/api", maxAge: 5 * 60 * 1000 });
}
export async function finishGoogleMfa(req: Request, res: Response, proof: string) {
  const token = uniqueIdentityCookie(req, COOKIE);
  if (!token) throw loginFailure();
  let payload;
  try { ({ payload } = await jwtVerify(token, key(), { algorithms: ["HS256"], issuer: "UOIA-google-mfa", audience: "google-staff", requiredClaims: ["iat", "exp"], maxTokenAge: "5m" })); } catch { throw loginFailure(); }
  if (!Number.isSafeInteger(payload.id) || typeof payload.state !== "string" || typeof payload.browser !== "string") throw loginFailure();
  const db = await getDb(); if (!db) throw loginFailure();
  const [account] = await db.select().from(adminGoogleAccounts).where(eq(adminGoogleAccounts.id, payload.id as number)).limit(1);
  if (!account?.isActive || account.sessionVersion !== payload.version || account.googleId !== payload.googleId) throw loginFailure();
  if (!(await reservePasswordAttempt(account.email, req)).allowed) throw loginFailure();
  await enforceMfa(account.email, proof);
  if (!await consumeOAuthAttempt(payload.state, payload.browser, "google-mfa")) throw loginFailure();
  const session = await issueStaffSession(account, "google");
  const secure = getSessionCookieOptions(req).secure || process.env.NODE_ENV === "production";
  res.clearCookie(COOKIE, { httpOnly: true, secure, sameSite: "strict", path: "/api" });
  res.cookie("staff_token", session, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 12 * 60 * 60 * 1000 });
  return { success: true, name: account.name, role: account.role };
}
