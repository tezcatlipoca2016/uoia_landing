/** Browser-bound, single-use Google staff OAuth. No provider/account changes. */
import { Router } from "express";
import { google } from "googleapis";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";
import { adminGoogleAccounts } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { issueStaffSession } from "./staffSessionSecurity";
import { allowedAuthOrigin, consumeOAuthAttempt, createOAuthAttempt, identityDigest, identityEvent, OAUTH_STATE_MS, uniqueIdentityCookie } from "./identitySecurity";
import { mfaEnabled } from "./identityMfa";
import { beginGoogleMfa } from "./identityGoogleMfa";

const router = Router();
const GOOGLE_STATE_COOKIE = "__Host-uoia_google_state";
const LOCAL_STATE_COOKIE = "uoia_google_state_local";
const callbackPath = "/api/admin/auth/google/callback";
const stateKey = () => Buffer.from(identityDigest("google-browser-envelope", "signing"), "hex");
const cookieOptions = (origin: string) => ({ httpOnly: true, secure: origin.startsWith("https:"), sameSite: "lax" as const, path: "/" });
const stateCookie = (origin: string) => origin.startsWith("https:") ? GOOGLE_STATE_COOKIE : LOCAL_STATE_COOKIE;
function getOAuth2Client(origin: string, requestHost?: string) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) throw new Error("OAuth unavailable");
  return new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, `${allowedAuthOrigin(origin, requestHost)}${callbackPath}`);
}

router.get("/api/admin/auth/google", async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    // The frontend passes its exact origin; do not infer the published host from a gateway.
    const origin = allowedAuthOrigin(req.query.origin, req.headers.host);
    if (req.headers["sec-fetch-site"] === "cross-site") throw new Error();
    const oauth = getOAuth2Client(origin, req.headers.host);
    const attempt = await createOAuthAttempt("google-staff");
    const envelope = await new SignJWT({ state: attempt.state, browser: attempt.browser, verifier: attempt.verifier, origin })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" }).setIssuer("UOIA-google-state").setAudience("google-staff").setIssuedAt().setExpirationTime("10m").sign(stateKey());
    res.cookie(stateCookie(origin), envelope, { ...cookieOptions(origin), maxAge: OAUTH_STATE_MS });
    const authUrl = oauth.generateAuthUrl({
      access_type: "online", scope: ["openid", "email", "profile"], state: attempt.state,
      prompt: "select_account", code_challenge: attempt.challenge, code_challenge_method: "S256" as any,
    });
    res.redirect(authUrl);
  } catch {
    identityEvent("google_login", "unavailable");
    res.redirect("/admin/login?error=google_failed");
  }
});

router.get(callbackPath, async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    const cookie = uniqueIdentityCookie(req, GOOGLE_STATE_COOKIE) ?? uniqueIdentityCookie(req, LOCAL_STATE_COOKIE);
    if (!cookie) throw new Error();
    const { payload } = await jwtVerify(cookie, stateKey(), { algorithms: ["HS256"], issuer: "UOIA-google-state", audience: "google-staff", requiredClaims: ["iat", "exp"], maxTokenAge: "10m" });
    const { state, browser, verifier } = payload;
    const origin = allowedAuthOrigin(payload.origin, req.headers.host);
    // Clear the host-only nonce on every callback. Durable consume defeats copied-cookie replay.
    res.clearCookie(stateCookie(origin), cookieOptions(origin));
    if (typeof state !== "string" || typeof browser !== "string" || typeof verifier !== "string" || typeof req.query.state !== "string" || state !== req.query.state || !/^[A-Za-z0-9_-]{43}$/.test(verifier)) throw new Error();
    if (!await consumeOAuthAttempt(state, browser, "google-staff")) throw new Error();
    if (req.query.error || typeof req.query.code !== "string" || !req.query.code || req.query.code.length > 4096) throw new Error();
    const oauth = getOAuth2Client(origin, req.headers.host);
    const { tokens } = await oauth.getToken({ code: req.query.code, codeVerifier: verifier, redirect_uri: `${origin}${callbackPath}` });
    oauth.setCredentials(tokens);
    const { data: user } = await google.oauth2({ version: "v2", auth: oauth }).userinfo.get();
    const email = user.email?.toLowerCase();
    if (!email || !user.id || user.verified_email !== true) throw new Error();
    const db = await getDb();
    if (!db) throw new Error();
    const [account] = await db.select().from(adminGoogleAccounts).where(eq(adminGoogleAccounts.email, email)).limit(1);
    if (!account?.isActive || (account.googleId && account.googleId !== user.id)) throw new Error();
    const name = user.name ?? account.name ?? "Staff";
    await db.update(adminGoogleAccounts).set({ googleId: user.id, name, lastLoginAt: new Date() }).where(eq(adminGoogleAccounts.id, account.id));
    if (await mfaEnabled(email)) {
      await beginGoogleMfa({ ...account, googleId: user.id, name }, req, res);
      res.redirect("/admin/login?mfa=google");
      return;
    }
    const token = await issueStaffSession({ ...account, googleId: user.id, name }, "google");
    res.cookie("staff_token", token, { ...cookieOptions(origin), maxAge: 12 * 60 * 60 * 1000 });
    identityEvent("google_login", "success", account.id);
    res.redirect("/admin");
  } catch {
    identityEvent("google_login", "denied");
    res.redirect("/admin/login?error=google_failed");
  }
});

export function registerAdminGoogleAuth(app: import("express").Express) { app.use(router); }
